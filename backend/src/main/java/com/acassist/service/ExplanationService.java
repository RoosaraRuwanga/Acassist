package com.acassist.service;

import com.acassist.model.ExplanationView;
import com.acassist.model.StudyBlock;
import com.acassist.model.Task;
import com.acassist.repository.StudyBlockRepository;
import com.acassist.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

/**
 * Explains why a study block sits where it does. The text is built from the same rules and data
 * the scheduler uses, so every statement can be checked. No AI model is involved.
 */
@Service
public class ExplanationService {

    /** Keep in sync with ScheduleService.MAX_CHUNK (minutes of one task per day). */
    private static final int MAX_CHUNK_MINUTES = 120;

    private final StudyBlockRepository blocks;
    private final TaskRepository tasks;
    private final AvailabilityService availability;
    private final int maxHoursPerDay;

    public ExplanationService(StudyBlockRepository blocks, TaskRepository tasks,
                              AvailabilityService availability,
                              @Value("${planner.max-hours-per-day:4}") int maxHoursPerDay) {
        this.blocks = blocks;
        this.tasks = tasks;
        this.availability = availability;
        this.maxHoursPerDay = maxHoursPerDay;
    }

    public ExplanationView explain(long ownerId, Long blockId) {
        StudyBlock b = blocks.findByIdAndOwnerId(blockId, ownerId)
                .orElseThrow(() -> new LMSExceptions.BadRequestException("Study block not found."));
        Task t = tasks.findByIdAndOwnerId(b.taskId, ownerId)
                .orElseThrow(() -> new LMSExceptions.BadRequestException("Task not found."));
        List<StudyBlock> all = blocks.findByOwnerIdOrderByBlockDateAscStartTimeAsc(ownerId);
        List<String> reasons = new ArrayList<>();

        // 1. Deadline
        if (t.deadline != null) {
            long daysBefore = ChronoUnit.DAYS.between(b.blockDate, t.deadline);
            String when = daysBefore <= 0
                    ? "This block is on the deadline day."
                    : "This block is " + daysBefore + " day" + (daysBefore == 1 ? "" : "s") + " before the deadline.";
            reasons.add("Deadline: \"" + t.title + "\" is due on " + t.deadline + ". " + when);
        }

        // 2. Priority order
        List<Task> open = tasks.findByOwnerId(ownerId).stream()
                .filter(x -> !"Done".equals(x.status) && x.deadline != null)
                .sorted(Comparator.comparing((Task x) -> x.deadline)
                        .thenComparingInt(x -> x.weight == null ? 0 : -x.weight))
                .toList();
        int rank = -1;
        for (int i = 0; i < open.size(); i++) {
            if (open.get(i).id.equals(t.id)) {
                rank = i + 1;
            }
        }
        if (rank > 0) {
            String tie = t.weight != null
                    ? ", and its grade weight of " + t.weight + "% decides between tasks that are due on the same day."
                    : ".";
            reasons.add("Priority: tasks are planned earliest, deadline first. This is task " + rank
                    + " of " + open.size() + " by deadline" + tie);
        }

        // 3. Availability
        String dayName = b.blockDate.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
        availability.days(ownerId).stream()
                .filter(d -> d.day().equals(dayName) && !d.rest())
                .findFirst()
                .ifPresent(d -> reasons.add("Availability: " + dayName + " is a study day in your availability, from "
                        + d.from() + " to " + d.to() + ". Blocks are only placed inside this window."));

        // 4. Position within the day
        List<StudyBlock> earlier = all.stream()
                .filter(x -> x.blockDate.equals(b.blockDate) && !x.id.equals(b.id)
                        && x.startTime.compareTo(b.startTime) < 0)
                .toList();
        if (earlier.isEmpty()) {
            reasons.add("Time of day: this is the first block of the day, so it starts at the first free time in your "
                    + "window (for today, after the current time).");
        } else {
            String names = earlier.stream().map(x -> x.title).distinct().collect(Collectors.joining(", "));
            reasons.add("Time of day: it comes after " + names + " earlier that day. Blocks are placed one after another.");
        }

        // 5. Limits
        int plannedThatDay = all.stream()
                .filter(x -> x.blockDate.equals(b.blockDate) && "Planned".equals(x.status))
                .mapToInt(this::minutes).sum();
        reasons.add("Limits: one task gets at most " + (MAX_CHUNK_MINUTES / 60)
                + " hours per day, so work is spread over several days instead of one long session. "
                + "Planned study on this day: " + format(plannedThatDay) + " of a " + maxHoursPerDay + "-hour daily maximum.");

        // 6. Progress
        double neededHours = t.hours == null ? 3.0 : t.hours;
        int doneMinutes = all.stream()
                .filter(x -> t.id.equals(x.taskId) && "Done".equals(x.status)).mapToInt(this::minutes).sum();
        List<StudyBlock> plannedBlocks = all.stream()
                .filter(x -> t.id.equals(x.taskId) && "Planned".equals(x.status)).toList();
        int plannedMinutes = plannedBlocks.stream().mapToInt(this::minutes).sum();
        String progress = "Progress: the task needs " + trim(neededHours) + " hours. Done: " + format(doneMinutes)
                + ". Planned: " + format(plannedMinutes) + " in " + plannedBlocks.size() + " block"
                + (plannedBlocks.size() == 1 ? "" : "s") + ".";
        if (doneMinutes + plannedMinutes < Math.round(neededHours * 60)) {
            progress += " Not all hours fit before the deadline, so some time is unscheduled.";
        }
        reasons.add(progress);

        // 7. Status
        switch (b.status) {
            case "Missed" -> reasons.add("Status: this block was marked missed. Missed time does not count as done, "
                    + "so Reschedule places it again before the deadline.");
            case "Done" -> reasons.add("Status: this block is done and stays fixed when you reschedule.");
            default -> reasons.add("Status: planned in schedule version " + b.scheduleVersion
                    + ". It may move if you reschedule after changes.");
        }

        String summary = "Placed on " + b.blockDate + " from " + b.startTime + " to " + b.endTime
                + ". The scheduler works through open tasks by deadline and uses the earliest free time "
                + "inside your availability, before the deadline.";
        return new ExplanationView(b.id, summary, reasons);
    }

    private int minutes(StudyBlock b) {
        return toMinute(b.endTime) - toMinute(b.startTime);
    }

    private int toMinute(String hhmm) {
        LocalTime t = LocalTime.parse(hhmm);
        return t.getHour() * 60 + t.getMinute();
    }

    private String format(int minutes) {
        int h = minutes / 60;
        int m = minutes % 60;
        if (h == 0) {
            return m + " min";
        }
        return m == 0 ? h + " h" : h + " h " + m + " min";
    }

    private String trim(double d) {
        return d == Math.floor(d) ? String.valueOf((int) d) : String.valueOf(d);
    }
}
