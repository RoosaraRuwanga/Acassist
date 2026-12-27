package com.acassist.controller;

import com.acassist.model.Dtos.BlockStatusUpdate;
import com.acassist.model.Dtos.BlockView;
import com.acassist.model.Dtos.ScheduleResult;
import com.acassist.service.CurrentUser;
import com.acassist.service.ScheduleService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/schedule")
public class ScheduleController {

    private final ScheduleService scheduleService;
    private final CurrentUser currentUser;

    public ScheduleController(ScheduleService scheduleService, CurrentUser currentUser) {
        this.scheduleService = scheduleService;
        this.currentUser = currentUser;
    }

    @PostMapping("/generate")
    public ScheduleResult generate(HttpServletRequest request) {
        return scheduleService.generate(currentUser.id(request));
    }

    @GetMapping("/current")
    public ScheduleResult current(HttpServletRequest request) {
        return scheduleService.current(currentUser.id(request));
    }

    @PostMapping("/reschedule")
    public ScheduleResult reschedule(HttpServletRequest request) {
        return scheduleService.generate(currentUser.id(request));
    }

    @PatchMapping("/blocks/{id}")
    public BlockView mark(@PathVariable Long id, @RequestBody BlockStatusUpdate body, HttpServletRequest request) {
        return scheduleService.mark(currentUser.id(request), id, body.status());
    }
}
