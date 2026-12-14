package com.sokari.glucose.service.exception;

public class MeasurementNotFoundException extends RuntimeException {

    public MeasurementNotFoundException(String message) {
        super(message);
    }
}