package com.acassist.service;

import com.acassist.model.Course;
import com.acassist.model.Dtos.TaskRequest;
import com.acassist.model.Dtos.TaskUpdate;
import com.acassist.model.Dtos.TaskView;
import com.acassist.model.StudyBlock;
import com.acassist.model.Task;
import com.acassist.repository.CourseRepository;
import com.acassist.repository.StudyBlockRepository;
import com.acassist.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TaskService {

    private static final List<String> STATUSES = List.of("Scheduled", "Done", "Missed");

    private final TaskRepository tasks;
    private final CourseRepository courses;
    private final StudyBlockRepository blocks;

    public TaskService(TaskRepository tasks, CourseRepository courses, StudyBlockRepository blocks) {
        this.tasks = tasks;
        this.courses = courses;
        this.blocks = blocks;
    }

    public List<TaskView> list(long ownerId) {
        Map<Long, String> names = courseNames(ownerId);
        return tasks.findByOwnerId(ownerId).stream()
                .sorted(Comparator.comparing((Task t) -> t.deadline,
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .map(t -> view(t, names))
                .toList();
    }

    @Transactional
    public TaskView create(long ownerId, TaskRequest r) {
        if (r == null || r.title() == null || r.title().isBlank() || r.deadline() == null) {
            throw new LMSExceptions.BadRequestException("A task needs a title and a deadline.");
        }
        String courseName = (r.course() == null || r.course().isBlank()) ? "General" : r.course().trim();
        Course course = courses.findByOwnerIdAndName(ownerId, courseName).orElseGet(() -> {
            Course c = new Course();
            c.ownerId = ownerId;
            c.name = courseName;
            c.code = courseName;
            return courses.save(c);
        });

        Task t = new Task();
        t.ownerId = ownerId;
        t.courseId = course.id;
        t.title = r.title().trim();
        t.deadline = r.deadline();
        t.weight = r.weight();
        t.hours = r.hours() == null ? 3.0 : r.hours();
        t.status = "Scheduled";
        t.source = "MANUAL";
        t.description = "";
        return view(tasks.save(t), courseNames(ownerId));
    }

    @Transactional
    public TaskView update(long ownerId, Long id, TaskUpdate u) {
        Task t = tasks.findByIdAndOwnerId(id, ownerId).orElseThrow(() -> new LMSExceptions.BadRequestException("Task not found."));
        if (u.deadline() != null) {
            t.deadline = u.deadline();
        }
        if (u.weight() != null) {
            t.weight = u.weight();
        }
        if (u.hours() != null) {
            t.hours = u.hours();
        }
        if (u.status() != null) {
            if (!STATUSES.contains(u.status())) {
                throw new LMSExceptions.BadRequestException("Status must be Scheduled, Done or Missed.");
            }
            t.status = u.status();
        }
        return view(tasks.save(t), courseNames(ownerId));
    }

    @Transactional
    public void delete(long ownerId, Long taskId) {
        Task task = tasks.findByIdAndOwnerId(taskId, ownerId)
                .orElseThrow(() -> new LMSExceptions.BadRequestException("Task not found."));
        List<StudyBlock> related = blocks.findByOwnerIdOrderByBlockDateAscStartTimeAsc(ownerId).stream()
                .filter(b -> taskId.equals(b.taskId))
                .toList();
        blocks.deleteAll(related);
        tasks.delete(task);
    }

    private Map<Long, String> courseNames(long ownerId) {
        Map<Long, String> names = new HashMap<>();
        for (Course c : courses.findByOwnerId(ownerId)) {
            names.put(c.id, c.name);
        }
        return names;
    }

    private TaskView view(Task t, Map<Long, String> names) {
        return new TaskView(t.id, t.title, names.getOrDefault(t.courseId, ""), t.deadline,
                t.weight, t.hours, t.status, t.source);
    }
}
