package com.acassist.service;

import com.acassist.model.BusyDay;
import com.acassist.model.Course;
import com.acassist.model.Dtos.AvailabilityDayView;
import com.acassist.model.Dtos.BlockView;
import com.acassist.model.Dtos.ScheduleResult;
import com.acassist.model.StudyBlock;
import com.acassist.model.Task;
import com.acassist.repository.BusyDayRepository;
import com.acassist.repository.CourseRepository;
import com.acassist.repository.StudyBlockRepository;
import com.acassist.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Prototype scheduler: earliest-deadline-first (ties broken by grade weight).
 * Work is placed in the student's availability windows, in chunks of at most two hours,
 * with a daily cap. Done blocks are kept; planned blocks are rebuilt on every run.
 * The same method serves "generate" and "reschedule".
 */
@Service
public class ScheduleService {

    private static final int SLOT = 30;
    private static final int MAX_CHUNK = 120;
    private static final double DEFAULT_HOURS = 3.0;

    private final TaskRepository tasks;
    private final CourseRepository courses;
    private final StudyBlockRepository blocks;
    private final AvailabilityService availability;
    private final BusyDayRepository busyDays;
    private final int maxHoursPerDay;

    public ScheduleService(TaskRepository tasks, CourseRepository courses, StudyBlockRepository blocks,
                           AvailabilityService availability, BusyDayRepository busyDays,
                           @Value("${planner.max-hours-per-day:4}") int maxHoursPerDay) {
        this.tasks = tasks;
        this.courses = courses;
        this.blocks = blocks;
        this.availability = availability;
        this.busyDays = busyDays;
        this.maxHoursPerDay = maxHoursPerDay;
    }

    @Transactional
    public ScheduleResult generate(long ownerId) {
        List<StudyBlock> all = blocks.findByOwnerIdOrderByBlockDateAscStartTimeAsc(ownerId);
        List<StudyBlock> oldPlanned = all.stream().filter(b -> "Planned".equals(b.status)).toList();
        Set<String> oldKeys = oldPlanned.stream().map(this::key).collect(Collectors.toSet());
        int version = all.stream().mapToInt(b -> b.scheduleVersion).max().orElse(0) + 1;

        Map<Long, Integer> doneMinutes = new HashMap<>();
        for (StudyBlock b : all) {
            if ("Done".equals(b.status)) {
                doneMinutes.merge(b.taskId, minutes(b), Integer::sum);
            }
        }
        blocks.deleteAll(oldPlanned);

        Map<Long, String> courseNames = new HashMap<>();
        for (Course c : courses.findByOwnerId(ownerId)) {
            courseNames.put(c.id, c.name);
        }
        Map<String, AvailabilityDayView> windows = availability.days(ownerId).stream()
                .collect(Collectors.toMap(AvailabilityDayView::day, d -> d));

        List<BusyDay> busy = busyDays.findByOwnerId(ownerId);
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();
        Map<LocalDate, int[]> dayState = new HashMap<>();
        List<StudyBlock> created = new ArrayList<>();
        List<Long> unscheduled = new ArrayList<>();

        List<Task> todo = tasks.findByOwnerId(ownerId).stream()
                .filter(t -> !"Done".equals(t.status) && t.deadline != null)
                .sorted(Comparator.comparing((Task t) -> t.deadline)
                        .thenComparingInt(t -> t.weight == null ? 0 : -t.weight))
                .toList();

        for (Task t : todo) {
            int remaining = neededMinutes(t) - doneMinutes.getOrDefault(t.id, 0);
            remaining = ((Math.max(remaining, 0) + SLOT - 1) / SLOT) * SLOT;

            for (LocalDate d = today; remaining > 0 && !d.isAfter(t.deadline); d = d.plusDays(1)) {
                int[] st = dayState.computeIfAbsent(d, day -> initDay(day, today, now, windows, busy));
                if (st[1] < 0) {
                    continue; // no study window on this day
                }
                int chunk = Math.min(Math.min(remaining, MAX_CHUNK), Math.min(st[2], st[1] - st[0]));
                chunk = (chunk / SLOT) * SLOT;
                if (chunk < SLOT) {
                    continue;
                }
                StudyBlock b = new StudyBlock();
                b.ownerId = ownerId;
                b.taskId = t.id;
                b.blockDate = d;
                b.startTime = hhmm(st[0]);
                b.endTime = hhmm(st[0] + chunk);
                String course = courseNames.get(t.courseId);
                b.title = (course == null || course.isBlank()) ? t.title : course + ": " + t.title;
                b.status = "Planned";
                b.scheduleVersion = version;
                created.add(b);
                st[0] += chunk;
                st[2] -= chunk;
                remaining -= chunk;
            }
            if (remaining > 0) {
                unscheduled.add(t.id);
            }
        }

        blocks.saveAll(created);
        Set<String> newKeys = created.stream().map(this::key).collect(Collectors.toSet());
        int moved = (int) oldKeys.stream().filter(k -> !newKeys.contains(k)).count();
        return new ScheduleResult(version, unscheduled.isEmpty(), moved, views(ownerId), unscheduled);
    }

    public ScheduleResult current(long ownerId) {
        List<BlockView> views = views(ownerId);
        int version = blocks.findByOwnerIdOrderByBlockDateAscStartTimeAsc(ownerId).stream()
                .mapToInt(b -> b.scheduleVersion).max().orElse(0);
        return new ScheduleResult(version, true, 0, views, List.of());
    }

    @Transactional
    public BlockView mark(long ownerId, Long blockId, String status) {
        if (!List.of("Planned", "Done", "Missed").contains(status)) {
            throw new LMSExceptions.BadRequestException("Status must be Planned, Done or Missed.");
        }
        StudyBlock b = blocks.findByIdAndOwnerId(blockId, ownerId)
                .orElseThrow(() -> new LMSExceptions.BadRequestException("Study block not found."));
        b.status = status;
        blocks.save(b);

        Task t = tasks.findById(b.taskId).orElse(null);
        if (t != null && t.ownerId.equals(ownerId)) {
            int done = blocks.findByOwnerIdOrderByBlockDateAscStartTimeAsc(ownerId).stream()
                    .filter(x -> t.id.equals(x.taskId) && "Done".equals(x.status))
                    .mapToInt(this::minutes).sum();
            if (done >= neededMinutes(t)) {
                t.status = "Done";
            } else if ("Done".equals(t.status)) {
                t.status = "Scheduled";
            }
            tasks.save(t);
        }
        return view(b);
    }

    // ---- helpers ----

    /** Returns {cursor minute, window end minute (-1 if none), remaining daily minutes}. */
    private int[] initDay(LocalDate day, LocalDate today, LocalTime now,
                          Map<String, AvailabilityDayView> windows, List<BusyDay> busy) {
        String name = day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
        AvailabilityDayView w = windows.get(name);
        if (w == null || w.rest() || w.from() == null || w.from().isBlank() || w.to() == null || w.to().isBlank()) {
            return new int[]{0, -1, 0};
        }
        try {
            LocalTime from = LocalTime.parse(w.from());
            LocalTime to = LocalTime.parse(w.to());
            int start = from.getHour() * 60 + from.getMinute();
            int end = to.getHour() * 60 + to.getMinute();
            if (end <= start) {
                return new int[]{0, -1, 0};
            }
            // Busy periods cut the window. If a busy period splits it, the longer free part is used.
            for (BusyDay b : busy) {
                if (!appliesOn(b, day)) {
                    continue;
                }
                int busyStart = b.allDay ? 0 : toMinute(b.fromTime);
                int busyEnd = b.allDay ? 24 * 60 : toMinute(b.toTime);
                if (busyEnd <= start || busyStart >= end) {
                    continue;
                }
                int before = Math.max(0, busyStart - start);
                int after = Math.max(0, end - busyEnd);
                if (before > 0 && before >= after) {
                    end = busyStart;
                } else if (after > 0) {
                    start = busyEnd;
                } else {
                    return new int[]{0, -1, 0};
                }
            }
            if (end <= start) {
                return new int[]{0, -1, 0};
            }

            int cursor = start;
            if (day.equals(today)) {
                int nowMinute = now.getHour() * 60 + now.getMinute();
                cursor = Math.max(start, ((nowMinute + SLOT - 1) / SLOT) * SLOT);
            }
            return new int[]{cursor, end, maxHoursPerDay * 60};
        } catch (RuntimeException e) {
            return new int[]{0, -1, 0};
        }
    }

    private boolean appliesOn(BusyDay b, LocalDate day) {
        return b.busyDate.equals(day)
                || (b.repeatWeekly && !day.isBefore(b.busyDate)
                && day.getDayOfWeek() == b.busyDate.getDayOfWeek());
    }

    private int neededMinutes(Task t) {
        return (int) Math.round((t.hours == null ? DEFAULT_HOURS : t.hours) * 60);
    }

    private int minutes(StudyBlock b) {
        return toMinute(b.endTime) - toMinute(b.startTime);
    }

    private int toMinute(String hhmm) {
        LocalTime t = LocalTime.parse(hhmm);
        return t.getHour() * 60 + t.getMinute();
    }

    private String hhmm(int minute) {
        return String.format("%02d:%02d", minute / 60, minute % 60);
    }

    private String key(StudyBlock b) {
        return b.taskId + "|" + b.blockDate + "|" + b.startTime;
    }

    private List<BlockView> views(long ownerId) {
        return blocks.findByOwnerIdOrderByBlockDateAscStartTimeAsc(ownerId).stream().map(this::view).toList();
    }

    private BlockView view(StudyBlock b) {
        return new BlockView(b.id, b.taskId, b.blockDate, b.startTime, b.endTime, b.title, b.status);
    }
}
