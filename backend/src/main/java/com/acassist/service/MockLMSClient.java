package com.acassist.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import com.acassist.service.LMSExceptions.LMSException;

import java.time.Instant;
// Chronounit is an enum (think integers with names) to have date and time stuff in units
import java.time.temporal.ChronoUnit;
import java.util.List;

// mock LMS for development enabled by lms.mock=true in application.properties
// login info (both user and pass: demo
@Service
@ConditionalOnProperty(name = "lms.mock", havingValue = "true") // you learn something new everyday :O this is cool
public class MockLMSClient implements LMSClient {

    @Override
    public LMSSession login(String username, String password) {
        if (!"demo".equals(username) || !"demo".equals(password)) {
            throw new LMSException("LMS login failed: invalid login");
        }
        return new LMSSession("mock-token", 1L, "Demo Student");
    }

    @Override
    public List<LMSCourse> getCourses(LMSSession session) {
        return List.of(
                new LMSCourse(101, "DB", "Database Systems"),
                new LMSCourse(102, "STAT", "Statistics for Computing"),
                new LMSCourse(103, "WEB", "Web Development"));
    }

    @Override
    public List<LMSAssignment> getAssignments(LMSSession session, List<Long> courseIds) {
        Instant now = Instant.now();
        List<LMSAssignment> all = List.of(
                new LMSAssignment(1, 101, "ER diagram", "Design an ER diagram for the given scenario.", now.plus(5, ChronoUnit.DAYS)),
                new LMSAssignment(2, 101, "SQL lab sheet", "Complete the SQL exercises.", now.plus(9, ChronoUnit.DAYS)),
                new LMSAssignment(3, 102, "Problem set 2", "Hypothesis testing exercises.", now.plus(7, ChronoUnit.DAYS)),
                new LMSAssignment(4, 103, "Report draft", "Draft the project report.", now.plus(12, ChronoUnit.DAYS)));
        return all.stream().filter(a -> courseIds.contains(a.courseId())).toList();
    }
}