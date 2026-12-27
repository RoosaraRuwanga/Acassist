package com.acassist.service;

import com.acassist.model.AvailabilityDay;
import com.acassist.model.Dtos.AvailabilityDayView;
import com.acassist.model.Dtos.AvailabilityView;
import com.acassist.repository.AvailabilityRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AvailabilityService {

    private static final List<String> DAYS = List.of("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun");

    private final AvailabilityRepository repo;
    private final int maxHoursPerDay;

    public AvailabilityService(AvailabilityRepository repo,
                               @Value("${planner.max-hours-per-day:4}") int maxHoursPerDay) {
        this.repo = repo;
        this.maxHoursPerDay = maxHoursPerDay;
    }

    public AvailabilityView view(long ownerId) {
        return new AvailabilityView(days(ownerId), maxHoursPerDay, 30);
    }

    /** Stored hours, with defaults for days the student has not set. */
    public List<AvailabilityDayView> days(long ownerId) {
        Map<String, AvailabilityDay> stored = repo.findByOwnerId(ownerId).stream()
                .collect(Collectors.toMap(a -> a.weekday, a -> a, (a, b) -> a));
        List<AvailabilityDayView> result = new ArrayList<>();
        for (String d : DAYS) {
            AvailabilityDay a = stored.get(d);
            result.add(a != null ? new AvailabilityDayView(d, a.fromTime, a.toTime, a.rest) : defaultFor(d));
        }
        return result;
    }

    @Transactional
    public AvailabilityView save(long ownerId, List<AvailabilityDayView> days) {
        if (days == null) {
            throw new LMSExceptions.BadRequestException("No availability supplied.");
        }
        repo.deleteByOwnerId(ownerId);
        for (AvailabilityDayView d : days) {
            if (!DAYS.contains(d.day())) {
                continue;
            }
            AvailabilityDay a = new AvailabilityDay();
            a.ownerId = ownerId;
            a.weekday = d.day();
            a.fromTime = d.from() == null ? "" : d.from();
            a.toTime = d.to() == null ? "" : d.to();
            a.rest = d.rest();
            repo.save(a);
        }
        return view(ownerId);
    }

    private AvailabilityDayView defaultFor(String day) {
        return switch (day) {
            case "Sat" -> new AvailabilityDayView(day, "10:00", "16:00", false);
            case "Sun" -> new AvailabilityDayView(day, "", "", true);
            default -> new AvailabilityDayView(day, "18:00", "22:00", false);
        };
    }
}
