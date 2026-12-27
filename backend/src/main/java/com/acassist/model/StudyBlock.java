package com.acassist.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

import java.time.LocalDate;

@Entity
public class StudyBlock {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public Long ownerId;
    public Long taskId;
    public LocalDate blockDate;
    // HH:mm
    public String startTime;
    // HH:mm
    public String endTime;
    public String title;
    // values: Planned, Done or Missed
    public String status;
    public int scheduleVersion;
}
