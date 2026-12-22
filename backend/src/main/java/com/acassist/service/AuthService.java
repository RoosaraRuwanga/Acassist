package com.acassist.service;

import com.acassist.model.UserInfo;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Service;
import com.acassist.service.LMSExceptions.BadRequestException;
import com.acassist.service.LMSExceptions.NotLoggedInException;

import java.util.Optional;


// handles LMS login and sessions
@Service
public class AuthService {

    private static final String SESSION_KEY = "lmsSession";

    private final LMSClient lmsClient;

    public AuthService(LMSClient lmsClient) {
        this.lmsClient = lmsClient;
    }

    public UserInfo login(String username, String password, HttpServletRequest request) {
        if (username == null || username.isBlank() || password == null || password.isEmpty()) {
            throw new BadRequestException("Enter your LMS username and password.");
        }

        LMSClient.LMSSession lmsSession = lmsClient.login(username.trim(), password);

        // Start a fresh session after login (prevents session fixation).
        HttpSession old = request.getSession(false);
        if (old != null) {
            old.invalidate();
        }
        request.getSession(true).setAttribute(SESSION_KEY, lmsSession);

        return new UserInfo(lmsSession.userId(), lmsSession.fullName());
    }

    public Optional<UserInfo> currentUser(HttpServletRequest request) {
        return findSession(request).map(s -> new UserInfo(s.userId(), s.fullName()));
    }

    // get the logged-in user's LMS session
    public LMSClient.LMSSession requireLmsSession(HttpServletRequest request) {
        return findSession(request).orElseThrow(NotLoggedInException::new);
    }

    private Optional<LMSClient.LMSSession> findSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return Optional.empty();
        }
        Object value = session.getAttribute(SESSION_KEY);
        return value instanceof LMSClient.LMSSession s ? Optional.of(s) : Optional.empty();
    }
    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
}