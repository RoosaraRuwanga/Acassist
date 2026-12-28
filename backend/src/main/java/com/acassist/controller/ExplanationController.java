package com.acassist.controller;

import com.acassist.model.ExplanationView;
import com.acassist.service.CurrentUser;
import com.acassist.service.ExplanationService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/schedule/blocks")
public class ExplanationController {

    private final ExplanationService explanationService;
    private final CurrentUser currentUser;

    public ExplanationController(ExplanationService explanationService, CurrentUser currentUser) {
        this.explanationService = explanationService;
        this.currentUser = currentUser;
    }

    @GetMapping("/{id}/explanation")
    public ExplanationView explain(@PathVariable Long id, HttpServletRequest request) {
        return explanationService.explain(currentUser.id(request), id);
    }
}
