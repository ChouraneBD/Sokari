package com.sokari.glucose.controller.dto;

import java.util.LinkedHashMap;
import java.util.Map;

public class ApiError {

    private String message;
    private Map<String, String> fieldErrors = new LinkedHashMap<>();

    public ApiError() {}

    public ApiError(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }

    public void setFieldErrors(Map<String, String> fieldErrors) {
        this.fieldErrors = fieldErrors;
    }

    public void addFieldError(String field, String message) {
        this.fieldErrors.put(field, message);
    }
}