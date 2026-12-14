package com.sokari.glucose.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "glucose_measurements", indexes = {
    @Index(name = "idx_glucose_measured_at", columnList = "measured_at")
})
public class GlucoseMeasurement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "value_mg_dl", nullable = false, precision = 4, scale = 1)
    private BigDecimal valueMgDl;

    @Column(name = "measured_at", nullable = false)
    private Instant measuredAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "source", nullable = false, length = 20)
    private MeasurementSource source;

    @Column(name = "note", length = 280)
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }

    public GlucoseMeasurement() {}

    public GlucoseMeasurement(BigDecimal valueMgDl, Instant measuredAt, MeasurementSource source, String note) {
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

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}