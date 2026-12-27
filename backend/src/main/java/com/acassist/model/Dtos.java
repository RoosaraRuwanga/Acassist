package com.acassist.model;

import java.time.LocalDate;
import java.util.List;

// Request and response objects. not entirely sure how this works but it works
public final class Dtos {
    private Dtos() {}
    public record TaskView(Long id, String title, String course, LocalDate deadline,
                           Integer weight, Double hours, String status, String source) {}
    public record TaskRequest(String title, String course, LocalDate deadline, Integer weight, Double hours) {}
    public record TaskUpdate(LocalDate deadline, Integer weight, Double hours, String status) {}
    public record CourseView(Long id, String name, String code) {}
    public record ImportResult(int courses, int tasksCreated, int tasksUpdated, int skipped) {}
    public record ModuleAnalysis(Long courseId, String name, int upcomingTasks, LocalDate nextDeadline,
                                 double totalEstimatedHours, List<LocalDate> heavyWeeks) {}
    public record AvailabilityDayView(String day, String from, String to, boolean rest) {}
    public record AvailabilityView(List<AvailabilityDayView> days, int maxHoursPerDay, int slotMinutes) {}
    public record BlockView(Long id, Long taskId, LocalDate date, String start, String end,
                            String title, String status) {}
    public record ScheduleResult(int version, boolean feasible, int blocksMoved,
                                 List<BlockView> blocks, List<Long> unscheduled) {}
    public record BlockStatusUpdate(String status) {}
    public record GuideRequest(String note) {}
}
