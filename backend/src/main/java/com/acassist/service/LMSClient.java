package com.acassist.service;

import java.time.Instant;
import java.util.List;

// base LMS client for taking LMS data, both real and mock
// should be overriden!
public interface LMSClient {
    // account login
    LMSSession login(String username, String password);
    // reminder if you forget (because i know you will) that whatevers in <> is the data type of the List
    List<LMSCourse> getCourses(LMSSession session);
    // get all assignments for coruses
    List<LmsAssignment> getAssignments(LMSSession session, List<Long> courseIds);
    // session data
    record LMSSession(String token, long userId, String fullName) {}
    // course data
    record LMSCourse(long id, String shortName, String fullName) {}
    // assignment data
    record LMSAssignment(long id, long courseId, String name, String description, Instant dueDate) {}
}
