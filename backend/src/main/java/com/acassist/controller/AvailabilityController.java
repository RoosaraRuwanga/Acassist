package com.acassist.controller;

import com.acassist.model.Dtos.AvailabilityView;
import com.acassist.service.AvailabilityService;
import com.acassist.service.CurrentUser;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/availability")
public class AvailabilityController {

    private final AvailabilityService availabilityService;
    private final CurrentUser currentUser;

    public AvailabilityController(AvailabilityService availabilityService, CurrentUser currentUser) {
        this.availabilityService = availabilityService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public AvailabilityView get(HttpServletRequest request) {
        return availabilityService.view(currentUser.id(request));
    }

    @PutMapping
    public AvailabilityView save(@RequestBody AvailabilityView body, HttpServletRequest request) {
        return availabilityService.save(currentUser.id(request), body.days());
    }
}
