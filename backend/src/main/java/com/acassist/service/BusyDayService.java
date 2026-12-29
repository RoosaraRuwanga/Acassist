package com.acassist.service;

import com.acassist.model.BusyChangeResult;
import com.acassist.model.BusyDay;
import com.acassist.model.BusyRequest;
import com.acassist.model.BusyView;
import com.acassist.model.Dtos.ScheduleResult;
import com.acassist.repository.BusyDayRepository;
import com.acassist.repository.StudyBlockRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.Comparator;
import java.util.List;

@Service
public class BusyDayService {

    private final BusyDayRepository busyDays;
    private final StudyBlockRepository blocks;
    private final ScheduleService scheduleService;

    public BusyDayService(BusyDayRepository busyDays, StudyBlockRepository blocks, ScheduleService scheduleService) {
        this.busyDays = busyDays;
        this.blocks = blocks;
        this.scheduleService = scheduleService;
    }

    public List<BusyView> list(long ownerId) {
        return busyDays.findByOwnerId(ownerId).stream()
                .sorted(Comparator.comparing((BusyDay b) -> b.busyDate))
                .map(this::view)
                .toList();
    }

    // Saves the busy entry, then reschedules
    @Transactional
    public BusyChangeResult create(long ownerId, BusyRequest r) {
        if (r == null || r.date() == null) {
            throw new LMSExceptions.BadRequestException("Choose a date.");
        }
        String from = "";
        String to = "";
        if (!r.allDay()) {
            try {
                LocalTime start = LocalTime.parse(r.from());
                LocalTime end = LocalTime.parse(r.to());
                if (!end.isAfter(start)) {
                    throw new LMSExceptions.BadRequestException("The end time must be after the start time.");
                }
                from = start.toString();
                to = end.toString();
            } catch (DateTimeParseException | NullPointerException e) {
                throw new LMSExceptions.BadRequestException("Enter valid start and end times.");
            }
        }
        BusyDay b = new BusyDay();
        b.ownerId = ownerId;
        b.busyDate = r.date();
        b.allDay = r.allDay();
        b.fromTime = from;
        b.toTime = to;
        b.reason = (r.reason() == null || r.reason().isBlank()) ? "Busy" : r.reason().trim();
        b.note = r.note() == null ? "" : r.note().trim();
        b.repeatWeekly = r.repeatWeekly();
        BusyView saved = view(busyDays.save(b));
        return rebuildIfScheduled(ownerId, saved);
    }

    // Removes the busy entry, then reschedules
    @Transactional
    public BusyChangeResult delete(long ownerId, Long id) {
        BusyDay b = busyDays.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new LMSExceptions.BadRequestException("Busy entry not found."));
        busyDays.delete(b);
        return rebuildIfScheduled(ownerId, null);
    }

    private BusyChangeResult rebuildIfScheduled(long ownerId, BusyView busy) {
        boolean hasSchedule = !blocks.findByOwnerIdOrderByBlockDateAscStartTimeAsc(ownerId).isEmpty();
        if (!hasSchedule) {
            return new BusyChangeResult(busy, false, 0, true, List.of());
        }
        ScheduleResult schedule = scheduleService.generate(ownerId);
        return new BusyChangeResult(busy, true, schedule.blocksMoved(), schedule.feasible(), schedule.unscheduled());
    }

    private BusyView view(BusyDay b) {
        return new BusyView(b.id, b.busyDate, b.allDay, b.fromTime, b.toTime, b.reason, b.note, b.repeatWeekly);
    }
}
