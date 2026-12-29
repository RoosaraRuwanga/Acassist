package com.acassist.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

import java.time.LocalDate;

@Entity
public class BusyDay {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public Long ownerId;
    public LocalDate busyDate;
    public boolean allDay;
    // HH:mm, empty when allDay
    public String fromTime;
    // HH:mm
    public String toTime;
    public String reason;
    @Column(length = 500)
    public String note;
    public boolean repeatWeekly;
}
