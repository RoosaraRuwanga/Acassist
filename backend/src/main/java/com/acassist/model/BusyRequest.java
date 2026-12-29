package com.acassist.model;

import java.time.LocalDate;

public record BusyRequest(LocalDate date, boolean allDay, String from, String to,
                          String reason, String note, boolean repeatWeekly) {}
