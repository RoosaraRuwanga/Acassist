package com.acassist.model;

import java.util.List;

/** Returned after a busy day is added or removed. Says whether the schedule was rebuilt automatically. */
public record BusyChangeResult(BusyView busy, boolean rescheduled, int blocksMoved,
                               boolean feasible, List<Long> unscheduled) {}
