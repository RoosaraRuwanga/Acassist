package com.acassist.controller;

import com.acassist.model.Dtos.GuideRequest;
import com.acassist.model.Dtos.TaskRequest;
import com.acassist.model.Dtos.TaskUpdate;
import com.acassist.model.Dtos.TaskView;
import com.acassist.service.CurrentUser;
import com.acassist.service.GuideService;
import com.acassist.service.TaskService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;
    private final GuideService guideService;
    private final CurrentUser currentUser;

    public TaskController(TaskService taskService, GuideService guideService, CurrentUser currentUser) {
        this.taskService = taskService;
        this.guideService = guideService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<TaskView> list(HttpServletRequest request) {
        return taskService.list(currentUser.id(request));
    }

    @PostMapping
    public TaskView create(@RequestBody TaskRequest body, HttpServletRequest request) {
        return taskService.create(currentUser.id(request), body);
    }

    @PatchMapping("/{id}")
    public TaskView update(@PathVariable Long id, @RequestBody TaskUpdate body, HttpServletRequest request) {
        return taskService.update(currentUser.id(request), id, body);
    }

    @PostMapping(value = "/{id}/guide", produces = MediaType.APPLICATION_JSON_VALUE)
    public String createGuide(@PathVariable Long id, @RequestBody(required = false) GuideRequest body,
                              HttpServletRequest request) {
        String note = body == null ? null : body.note();
        return guideService.generate(currentUser.id(request), id, note);
    }

    @GetMapping(value = "/{id}/guide", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getGuide(@PathVariable Long id, HttpServletRequest request) {
        return guideService.find(currentUser.id(request), id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
