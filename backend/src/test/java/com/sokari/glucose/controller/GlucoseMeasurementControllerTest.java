package com.sokari.glucose.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.sokari.SokariBackendApplication;
import com.sokari.glucose.controller.dto.CreateMeasurementRequest;
import com.sokari.glucose.controller.dto.MeasurementResponse;
import com.sokari.glucose.entity.MeasurementSource;
import com.sokari.glucose.repository.GlucoseMeasurementRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.time.Instant;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = SokariBackendApplication.class)
@ActiveProfiles("test")
@Transactional
class GlucoseMeasurementControllerTest {

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private GlucoseMeasurementRepository repository;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext).build();
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
    }

    @Test
    void createMeasurement_returns201_andContainsId() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.valueMgDl").value(118.0))
                .andExpect(jsonPath("$.source").value("MANUAL"))
                .andExpect(jsonPath("$.measuredAt").exists())
                .andExpect(jsonPath("$.note").doesNotExist());
    }

    @Test
    void createMeasurement_withAllFields_returns201() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("115.4"));
        request.setMeasuredAt(Instant.parse("2026-12-13T21:27:00Z"));
        request.setSource(MeasurementSource.SIMULATOR);
        request.setNote("Simulated reading. Not a real patient measurement.");

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.valueMgDl").value(115.4))
                .andExpect(jsonPath("$.measuredAt").value("2026-12-13T21:27:00Z"))
                .andExpect(jsonPath("$.source").value("SIMULATOR"))
                .andExpect(jsonPath("$.note").value("Simulated reading. Not a real patient measurement."));
    }

    @Test
    void createMeasurement_valueBelow20_returns400() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("15.0"));
        request.setSource(MeasurementSource.MANUAL);

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.valueMgDl").value("valueMgDl must be at least 20.0"));
    }

    @Test
    void createMeasurement_valueAbove600_returns400() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("650.0"));
        request.setSource(MeasurementSource.MANUAL);

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.valueMgDl").value("valueMgDl must be at most 600.0"));
    }

    @Test
    void createMeasurement_valueTooManyDecimals_returns400() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.25"));
        request.setSource(MeasurementSource.MANUAL);

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.valueMgDl").value("valueMgDl must have at most one decimal place"));
    }

    @Test
    void createMeasurement_invalidSource_returns400() throws Exception {
        String json = """
            {
                "valueMgDl": 118.0,
                "source": "INVALID"
            }
            """;

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Request body is invalid"));
    }

    @Test
    void createMeasurement_noteTooLong_returns400() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setNote("a".repeat(281));

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.note").value("note must not exceed 280 characters"));
    }

    @Test
    void createMeasurement_measuredAtTooFarInFuture_returns400() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setMeasuredAt(Instant.now().plusSeconds(3 * 60)); // 3 minutes in future

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.measuredAt").value("measuredAt cannot be more than 2 minutes in the future"));
    }

    @Test
    void getAllMeasurements_returnsSortedDesc() throws Exception {
        // Create two measurements
        CreateMeasurementRequest r1 = new CreateMeasurementRequest();
        r1.setValueMgDl(new BigDecimal("100.0"));
        r1.setSource(MeasurementSource.MANUAL);
        r1.setMeasuredAt(Instant.parse("2026-12-13T21:27:00Z"));

        CreateMeasurementRequest r2 = new CreateMeasurementRequest();
        r2.setValueMgDl(new BigDecimal("110.0"));
        r2.setSource(MeasurementSource.SIMULATOR);
        r2.setMeasuredAt(Instant.parse("2026-12-13T21:30:00Z"));

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(r1)));
        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(r2)));

        mockMvc.perform(get("/api/measurements"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].valueMgDl").value(110.0))
                .andExpect(jsonPath("$[1].valueMgDl").value(100.0));
    }

    @Test
    void getAllMeasurements_empty_returnsEmptyArray() throws Exception {
        mockMvc.perform(get("/api/measurements"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void getLatestMeasurement_returnsNewest() throws Exception {
        CreateMeasurementRequest r1 = new CreateMeasurementRequest();
        r1.setValueMgDl(new BigDecimal("100.0"));
        r1.setSource(MeasurementSource.MANUAL);
        r1.setMeasuredAt(Instant.parse("2026-12-13T21:27:00Z"));

        CreateMeasurementRequest r2 = new CreateMeasurementRequest();
        r2.setValueMgDl(new BigDecimal("110.0"));
        r2.setSource(MeasurementSource.SIMULATOR);
        r2.setMeasuredAt(Instant.parse("2026-12-13T21:30:00Z"));

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(r1)));
        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(r2)));

        mockMvc.perform(get("/api/measurements/latest"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valueMgDl").value(110.0));
    }

    @Test
    void getLatestMeasurement_empty_returns404() throws Exception {
        mockMvc.perform(get("/api/measurements/latest"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("No measurements recorded"))
                .andExpect(jsonPath("$.fieldErrors").exists());
    }

    @Test
    void createMeasurement_invalidJson_returns400() throws Exception {
        String invalidJson = "{ invalid json }";

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Request body is invalid"));
    }

    @Test
    void createMeasurement_missingValueMgDl_returns400() throws Exception {
        String json = """
            {
                "source": "MANUAL"
            }
            """;

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.valueMgDl").exists());
    }

    @Test
    void createMeasurement_noteTrimming() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setNote("  before breakfast  ");

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.note").value("before breakfast"));
    }

    @Test
    void createMeasurement_blankNote_becomesNull() throws Exception {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setNote("   ");

        mockMvc.perform(post("/api/measurements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.note").doesNotExist());
    }
}