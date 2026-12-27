package com.acassist.service;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

/** Gives controllers the id of the logged-in student (the LMS user id). */
@Component
public class CurrentUser {

    private final AuthService authService;

    public CurrentUser(AuthService authService) {
        this.authService = authService;
    }

    public long id(HttpServletRequest request) {
        return authService.currentUser(request).orElseThrow(LMSExceptions.NotLoggedInException::new).userId();
    }
}
