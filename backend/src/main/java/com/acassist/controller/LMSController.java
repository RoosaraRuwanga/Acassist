package com.acassist.controller;

import com.acassist.model.Dtos.CourseView;
import com.acassist.model.Dtos.ImportResult;
import com.acassist.model.Dtos.ModuleAnalysis;
import com.acassist.service.AuthService;
import com.acassist.service.CurrentUser;
import com.acassist.service.LMSService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class LMSController {

    private final LMSService lmsService;
    private final AuthService authService;
    private final CurrentUser currentUser;

    public LMSController(LMSService lmsService, AuthService authService, CurrentUser currentUser) {
        this.lmsService = lmsService;
        this.authService = authService;
        this.currentUser = currentUser;
    }

    @PostMapping("/lms/import")
    public ImportResult importFromLms(HttpServletRequest request) {
        // If your AuthService method has a different name (for example requireLMSSession), rename it here.
        return lmsService.importAll(authService.requireLmsSession(request));
    }

    @GetMapping("/courses")
    public List<CourseView> courses(HttpServletRequest request) {
        return lmsService.listCourses(currentUser.id(request));
    }

    @GetMapping("/modules/analysis")
    public List<ModuleAnalysis> analysis(HttpServletRequest request) {
        return lmsService.analyse(currentUser.id(request));
    }
}
