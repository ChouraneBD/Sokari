package com.sokari.glucose.controller.dto;

import com.sokari.glucose.entity.MeasurementSource;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public class CreateMeasurementRequest {

    @NotNull(message = "valueMgDl is required")
    @DecimalMin(value = "20.0", message = "valueMgDl must be at least 20.0")
    @DecimalMax(value = "600.0", message = "valueMgDl must be at most 600.0")
    @Digits(integer = 3, fraction = 1, message = "valueMgDl must have at most one decimal place")
    private BigDecimal valueMgDl;

    private Instant measuredAt;

    private MeasurementSource source;

    @Size(max = 280, message = "note must not exceed 280 characters")
    private String note;

    public CreateMeasurementRequest() {}

    public BigDecimal getValueMgDl() {
        return valueMgDl;
    }

    public void setValueMgDl(BigDecimal valueMgDl) {
        this.valueMgDl = valueMgDl;
    }

    public Instant getMeasuredAt() {
        return measuredAt;
    }

    public void setMeasuredAt(Instant measuredAt) {
        this.measuredAt = measuredAt;
    }

    public MeasurementSource getSource() {
        return source;
    }

    public void setSource(MeasurementSource source) {
        this.source = source;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}