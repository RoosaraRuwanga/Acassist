package com.acassist.controller;

import com.acassist.model.BusyChangeResult;
import com.acassist.model.BusyRequest;
import com.acassist.model.BusyView;
import com.acassist.service.BusyDayService;
import com.acassist.service.CurrentUser;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/availability/busy")
public class BusyDayController {

    private final BusyDayService busyDayService;
    private final CurrentUser currentUser;

    public BusyDayController(BusyDayService busyDayService, CurrentUser currentUser) {
        this.busyDayService = busyDayService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<BusyView> list(HttpServletRequest request) {
        return busyDayService.list(currentUser.id(request));
    }

    /** Adds a busy entry and rebuilds the schedule if one exists. */
    @PostMapping
    public BusyChangeResult create(@RequestBody BusyRequest body, HttpServletRequest request) {
        return busyDayService.create(currentUser.id(request), body);
    }

    /** Removes a busy entry and rebuilds the schedule if one exists. */
    @DeleteMapping("/{id}")
    public BusyChangeResult delete(@PathVariable Long id, HttpServletRequest request) {
        return busyDayService.delete(currentUser.id(request), id);
    }
}
