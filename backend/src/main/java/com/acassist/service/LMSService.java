package com.acassist.service;

import com.acassist.model.Course;
import com.acassist.model.Dtos.CourseView;
import com.acassist.model.Dtos.ImportResult;
import com.acassist.model.Dtos.ModuleAnalysis;
import com.acassist.model.Task;
import com.acassist.repository.CourseRepository;
import com.acassist.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** LMS import (modules and assignments become courses and tasks) and the module analysis. */
@Service
public class LMSService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Colombo");
    private static final double DEFAULT_HOURS = 3.0;

    private final LMSClient lmsClient;
    private final CourseRepository courses;
    private final TaskRepository tasks;

    public LMSService(LMSClient lmsClient, CourseRepository courses, TaskRepository tasks) {
        this.lmsClient = lmsClient;
        this.courses = courses;
        this.tasks = tasks;
    }

    @Transactional
    public ImportResult importAll(LMSClient.LMSSession session) {
        long ownerId = session.userId();
        List<LMSClient.LMSCourse> lmsCourses = lmsClient.getCourses(session);

        Map<Long, Course> byLmsId = new HashMap<>();
        for (LMSClient.LMSCourse c : lmsCourses) {
            Course course = courses.findByOwnerIdAndLmsCourseId(ownerId, c.id()).orElseGet(Course::new);
            course.ownerId = ownerId;
            course.lmsCourseId = c.id();
            course.code = c.shortName();
            course.name = c.fullName();
            byLmsId.put(c.id(), courses.save(course));
        }

        int created = 0;
        int updated = 0;
        int skipped = 0;
        if (!lmsCourses.isEmpty()) {
            List<Long> ids = lmsCourses.stream().map(LMSClient.LMSCourse::id).toList();
            for (LMSClient.LMSAssignment a : lmsClient.getAssignments(session, ids)) {
                Course course = byLmsId.get(a.courseId());
                if (a.dueDate() == null || course == null) {
                    skipped++;
                    continue;
                }
                Task task = tasks.findByOwnerIdAndLmsAssignmentId(ownerId, a.id()).orElse(null);
                boolean isNew = task == null;
                if (isNew) {
                    task = new Task();
                    task.ownerId = ownerId;
                    task.lmsAssignmentId = a.id();
                    task.hours = DEFAULT_HOURS;
                    task.status = "Scheduled";
                    task.source = "LMS";
                }
                task.courseId = course.id;
                task.title = a.name();
                task.description = clean(a.description());
                task.deadline = a.dueDate().atZone(ZONE).toLocalDate();
                tasks.save(task);
                if (isNew) {
                    created++;
                } else {
                    updated++;
                }
            }
        }
        return new ImportResult(lmsCourses.size(), created, updated, skipped);
    }

    public List<CourseView> listCourses(long ownerId) {
        return courses.findByOwnerId(ownerId).stream()
                .map(c -> new CourseView(c.id, c.name, c.code))
                .toList();
    }

    /** Per module: upcoming tasks, next deadline, estimated hours, and weeks with two or more deadlines. */
    public List<ModuleAnalysis> analyse(long ownerId) {
        LocalDate today = LocalDate.now();
        List<Task> all = tasks.findByOwnerId(ownerId);
        List<ModuleAnalysis> result = new ArrayList<>();

        for (Course c : courses.findByOwnerId(ownerId)) {
            List<Task> upcoming = all.stream()
                    .filter(t -> c.id.equals(t.courseId)
                            && !"Done".equals(t.status)
                            && t.deadline != null
                            && !t.deadline.isBefore(today))
                    .toList();

            LocalDate next = upcoming.stream().map(t -> t.deadline).min(Comparator.naturalOrder()).orElse(null);
            double hours = upcoming.stream().mapToDouble(t -> t.hours == null ? 0 : t.hours).sum();

            Map<LocalDate, Long> perWeek = upcoming.stream().collect(Collectors.groupingBy(
                    t -> t.deadline.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)),
                    Collectors.counting()));
            List<LocalDate> heavyWeeks = perWeek.entrySet().stream()
                    .filter(e -> e.getValue() >= 2)
                    .map(Map.Entry::getKey)
                    .sorted()
                    .toList();

            result.add(new ModuleAnalysis(c.id, c.name, upcoming.size(), next, hours, heavyWeeks));
        }
        return result;
    }

    private static String clean(String html) {
        if (html == null) {
            return "";
        }
        String text = html.replaceAll("<[^>]*>", " ").replace("&nbsp;", " ").replaceAll("\\s+", " ").trim();
        return text.length() > 4000 ? text.substring(0, 4000) : text;
    }
}
