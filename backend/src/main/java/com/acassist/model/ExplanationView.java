package com.acassist.model;

import java.util.List;

public record ExplanationView(Long blockId, String summary, List<String> reasons) {}
