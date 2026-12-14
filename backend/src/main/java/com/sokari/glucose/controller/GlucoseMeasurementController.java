package com.sokari.glucose.controller;

import com.sokari.glucose.controller.dto.CreateMeasurementRequest;
import com.sokari.glucose.controller.dto.MeasurementResponse;
import com.sokari.glucose.service.GlucoseMeasurementService;
import com.sokari.glucose.service.exception.InvalidMeasurementException;
import com.sokari.glucose.service.exception.MeasurementNotFoundException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/measurements")
public class GlucoseMeasurementController {

    private final GlucoseMeasurementService service;

    public GlucoseMeasurementController(GlucoseMeasurementService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<MeasurementResponse> createMeasurement(@Valid @RequestBody CreateMeasurementRequest request) {
        MeasurementResponse response = service.createMeasurement(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<MeasurementResponse>> getAllMeasurements() {
        List<MeasurementResponse> measurements = service.getAllMeasurements();
        return ResponseEntity.ok(measurements);
    }

    @GetMapping("/latest")
    public ResponseEntity<MeasurementResponse> getLatestMeasurement() {
        MeasurementResponse response = service.getLatestMeasurement();
        return ResponseEntity.ok(response);
    }

    @ExceptionHandler(InvalidMeasurementException.class)
    public ResponseEntity<com.sokari.glucose.controller.dto.ApiError> handleInvalidMeasurement(InvalidMeasurementException e) {
        com.sokari.glucose.controller.dto.ApiError error = new com.sokari.glucose.controller.dto.ApiError(e.getMessage());
        error.addFieldError(e.getField(), e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(MeasurementNotFoundException.class)
    public ResponseEntity<com.sokari.glucose.controller.dto.ApiError> handleMeasurementNotFound(MeasurementNotFoundException e) {
        com.sokari.glucose.controller.dto.ApiError error = new com.sokari.glucose.controller.dto.ApiError(e.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }
}