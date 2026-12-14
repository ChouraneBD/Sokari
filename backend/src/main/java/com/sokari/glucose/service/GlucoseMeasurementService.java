package com.sokari.glucose.service;

import com.sokari.glucose.controller.dto.CreateMeasurementRequest;
import com.sokari.glucose.controller.dto.MeasurementResponse;
import com.sokari.glucose.entity.GlucoseMeasurement;
import com.sokari.glucose.entity.MeasurementSource;
import com.sokari.glucose.repository.GlucoseMeasurementRepository;
import com.sokari.glucose.service.exception.InvalidMeasurementException;
import com.sokari.glucose.service.exception.MeasurementNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class GlucoseMeasurementService {

    private static final int MAX_FUTURE_MINUTES = 2;
    private static final BigDecimal MIN_VALUE = new BigDecimal("20.0");
    private static final BigDecimal MAX_VALUE = new BigDecimal("600.0");
    private static final int MAX_NOTE_LENGTH = 280;

    private final GlucoseMeasurementRepository repository;

    public GlucoseMeasurementService(GlucoseMeasurementRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public MeasurementResponse createMeasurement(CreateMeasurementRequest request) {
        validateValue(request.getValueMgDl());
        validateNote(request.getNote());

        Instant measuredAt = request.getMeasuredAt();
        if (measuredAt == null) {
            measuredAt = Instant.now();
        } else {
            validateMeasuredAt(measuredAt);
        }

        MeasurementSource source = request.getSource();
        if (source == null) {
            source = MeasurementSource.MANUAL;
        }

        String note = normalizeNote(request.getNote());

        BigDecimal value = request.getValueMgDl().setScale(1, RoundingMode.HALF_UP);

        GlucoseMeasurement measurement = new GlucoseMeasurement(value, measuredAt, source, note);
        GlucoseMeasurement saved = repository.save(measurement);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<MeasurementResponse> getAllMeasurements() {
        return repository.findAllByOrderByMeasuredAtDescIdDesc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MeasurementResponse getLatestMeasurement() {
        GlucoseMeasurement measurement = repository.findFirstByOrderByMeasuredAtDescIdDesc();
        if (measurement == null) {
            throw new MeasurementNotFoundException("No measurements recorded");
        }
        return toResponse(measurement);
    }

    private void validateValue(BigDecimal value) {
        if (value == null) {
            throw new InvalidMeasurementException("valueMgDl", "valueMgDl is required");
        }
        if (value.compareTo(MIN_VALUE) < 0) {
            throw new InvalidMeasurementException("valueMgDl", "valueMgDl must be at least 20.0");
        }
        if (value.compareTo(MAX_VALUE) > 0) {
            throw new InvalidMeasurementException("valueMgDl", "valueMgDl must be at most 600.0");
        }
        if (value.scale() > 1) {
            throw new InvalidMeasurementException("valueMgDl", "valueMgDl must have at most one decimal place");
        }
    }

    private void validateMeasuredAt(Instant measuredAt) {
        Instant now = Instant.now();
        Instant maxAllowed = now.plusSeconds(MAX_FUTURE_MINUTES * 60L);
        if (measuredAt.isAfter(maxAllowed)) {
            throw new InvalidMeasurementException("measuredAt", "measuredAt cannot be more than 2 minutes in the future");
        }
    }

    private void validateNote(String note) {
        if (note != null) {
            String trimmed = note.trim();
            if (trimmed.length() > MAX_NOTE_LENGTH) {
                throw new InvalidMeasurementException("note", "note must not exceed 280 characters");
            }
        }
    }

    private String normalizeNote(String note) {
        if (note == null) {
            return null;
        }
        String trimmed = note.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private MeasurementResponse toResponse(GlucoseMeasurement measurement) {
        return new MeasurementResponse(
                measurement.getId(),
                measurement.getValueMgDl(),
                measurement.getMeasuredAt(),
                measurement.getSource(),
                measurement.getNote()
        );
    }
}