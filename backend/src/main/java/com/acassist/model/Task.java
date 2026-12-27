package com.acassist.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;

import java.time.LocalDate;

@Entity
public class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public Long ownerId;
    public Long courseId;
    public Long lmsAssignmentId;
    public String title;
    @Column(length = 4000)
    public String description;
    public LocalDate deadline;
    public Integer weight;
    public Double hours;
    // values: Scheduled, Done or Missed
    public String status;
    // LMS or MANUAL addition
    public String source;
    // ai guide stuff
    @Lob
    public String guideJson;
}
