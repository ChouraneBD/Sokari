package com.sokari.glucose.controller.dto;

import com.sokari.glucose.entity.MeasurementSource;
import java.math.BigDecimal;
import java.time.Instant;

public class MeasurementResponse {

    private Long id;
    private BigDecimal valueMgDl;
    private Instant measuredAt;
    private MeasurementSource source;
    private String note;

    public MeasurementResponse() {}

    public MeasurementResponse(Long id, BigDecimal valueMgDl, Instant measuredAt, MeasurementSource source, String note) {
        this.id = id;
        this.valueMgDl = valueMgDl;
        this.measuredAt = measuredAt;
        this.source = source;
        this.note = note;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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