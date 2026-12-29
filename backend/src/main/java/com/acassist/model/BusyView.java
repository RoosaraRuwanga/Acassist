package com.acassist.model;

import java.time.LocalDate;

public record BusyView(Long id, LocalDate date, boolean allDay, String from, String to,
                       String reason, String note, boolean repeatWeekly) {}
