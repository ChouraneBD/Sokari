package com.sokari.glucose.service;

import com.sokari.SokariBackendApplication;
import com.sokari.glucose.controller.dto.CreateMeasurementRequest;
import com.sokari.glucose.controller.dto.MeasurementResponse;
import com.sokari.glucose.entity.MeasurementSource;
import com.sokari.glucose.repository.GlucoseMeasurementRepository;
import com.sokari.glucose.service.exception.InvalidMeasurementException;
import com.sokari.glucose.service.exception.MeasurementNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = SokariBackendApplication.class)
@ActiveProfiles("test")
@Transactional
class GlucoseMeasurementServiceTest {

    @Autowired
    private GlucoseMeasurementService service;

    @Autowired
    private GlucoseMeasurementRepository repository;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
    }

    @Test
    void createMeasurement_missingSource_defaultsToMANUAL() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));

        MeasurementResponse response = service.createMeasurement(request);

        assertEquals(MeasurementSource.MANUAL, response.getSource());
    }

    @Test
    void createMeasurement_blankNote_becomesNull() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setNote("   ");

        MeasurementResponse response = service.createMeasurement(request);

        assertNull(response.getNote());
    }

    @Test
    void createMeasurement_noteTrimming() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setNote("  before breakfast  ");

        MeasurementResponse response = service.createMeasurement(request);

        assertEquals("before breakfast", response.getNote());
    }

    @Test
    void createMeasurement_storedWithOneDecimalPlace() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);

        MeasurementResponse response = service.createMeasurement(request);

        assertEquals(1, response.getValueMgDl().scale());
        assertEquals(new BigDecimal("118.0"), response.getValueMgDl());
    }

    @Test
    void createMeasurement_missingTimestamp_usesCurrentTime() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);

        Instant before = Instant.now();
        MeasurementResponse response = service.createMeasurement(request);
        Instant after = Instant.now();

        assertNotNull(response.getMeasuredAt());
        assertTrue(response.getMeasuredAt().isAfter(before.minusSeconds(1)));
        assertTrue(response.getMeasuredAt().isBefore(after.plusSeconds(1)));
    }

    @Test
    void createMeasurement_timestampOneHourInFuture_throwsException() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setMeasuredAt(Instant.now().plusSeconds(3600));

        InvalidMeasurementException exception = assertThrows(InvalidMeasurementException.class,
                () -> service.createMeasurement(request));

        assertEquals("measuredAt", exception.getField());
        assertEquals("measuredAt cannot be more than 2 minutes in the future", exception.getMessage());
    }

    @Test
    void createMeasurement_valueBelow20_throwsException() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("15.0"));
        request.setSource(MeasurementSource.MANUAL);

        InvalidMeasurementException exception = assertThrows(InvalidMeasurementException.class,
                () -> service.createMeasurement(request));

        assertEquals("valueMgDl", exception.getField());
        assertEquals("valueMgDl must be at least 20.0", exception.getMessage());
    }

    @Test
    void createMeasurement_valueAbove600_throwsException() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("650.0"));
        request.setSource(MeasurementSource.MANUAL);

        InvalidMeasurementException exception = assertThrows(InvalidMeasurementException.class,
                () -> service.createMeasurement(request));

        assertEquals("valueMgDl", exception.getField());
        assertEquals("valueMgDl must be at most 600.0", exception.getMessage());
    }

    @Test
    void createMeasurement_valueTooManyDecimals_throwsException() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.25"));
        request.setSource(MeasurementSource.MANUAL);

        InvalidMeasurementException exception = assertThrows(InvalidMeasurementException.class,
                () -> service.createMeasurement(request));

        assertEquals("valueMgDl", exception.getField());
        assertEquals("valueMgDl must have at most one decimal place", exception.getMessage());
    }

    @Test
    void createMeasurement_measurementIsSaved() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);

        service.createMeasurement(request);

        assertEquals(1, repository.count());
    }

    @Test
    void getAllMeasurements_returnsSortedDesc() {
        CreateMeasurementRequest r1 = new CreateMeasurementRequest();
        r1.setValueMgDl(new BigDecimal("100.0"));
        r1.setSource(MeasurementSource.MANUAL);
        r1.setMeasuredAt(Instant.parse("2026-12-13T21:27:00Z"));

        CreateMeasurementRequest r2 = new CreateMeasurementRequest();
        r2.setValueMgDl(new BigDecimal("110.0"));
        r2.setSource(MeasurementSource.SIMULATOR);
        r2.setMeasuredAt(Instant.parse("2026-12-13T21:30:00Z"));

        service.createMeasurement(r1);
        service.createMeasurement(r2);

        var measurements = service.getAllMeasurements();

        assertEquals(2, measurements.size());
        assertEquals(new BigDecimal("110.0"), measurements.get(0).getValueMgDl());
        assertEquals(new BigDecimal("100.0"), measurements.get(1).getValueMgDl());
    }

    @Test
    void getLatestMeasurement_returnsNewest() {
        CreateMeasurementRequest r1 = new CreateMeasurementRequest();
        r1.setValueMgDl(new BigDecimal("100.0"));
        r1.setSource(MeasurementSource.MANUAL);
        r1.setMeasuredAt(Instant.parse("2026-12-13T21:27:00Z"));

        CreateMeasurementRequest r2 = new CreateMeasurementRequest();
        r2.setValueMgDl(new BigDecimal("110.0"));
        r2.setSource(MeasurementSource.SIMULATOR);
        r2.setMeasuredAt(Instant.parse("2026-12-13T21:30:00Z"));

        service.createMeasurement(r1);
        service.createMeasurement(r2);

        MeasurementResponse latest = service.getLatestMeasurement();

        assertEquals(new BigDecimal("110.0"), latest.getValueMgDl());
    }

    @Test
    void getLatestMeasurement_empty_throwsException() {
        MeasurementNotFoundException exception = assertThrows(MeasurementNotFoundException.class,
                () -> service.getLatestMeasurement());

        assertEquals("No measurements recorded", exception.getMessage());
    }

    @Test
    void createMeasurement_validTimestampWithMilliseconds() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setMeasuredAt(Instant.parse("2026-12-13T21:27:00.123Z"));

        MeasurementResponse response = service.createMeasurement(request);

        assertEquals(Instant.parse("2026-12-13T21:27:00.123Z"), response.getMeasuredAt());
    }

    @Test
    void createMeasurement_timestampTwoMinutesInFuture_allowed() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setMeasuredAt(Instant.now().plusSeconds(110)); // 1 min 50 sec in future

        MeasurementResponse response = service.createMeasurement(request);

        assertNotNull(response.getMeasuredAt());
    }

    @Test
    void createMeasurement_noteExceeds280Chars_throwsException() {
        CreateMeasurementRequest request = new CreateMeasurementRequest();
        request.setValueMgDl(new BigDecimal("118.0"));
        request.setSource(MeasurementSource.MANUAL);
        request.setNote("a".repeat(281));

        InvalidMeasurementException exception = assertThrows(InvalidMeasurementException.class,
                () -> service.createMeasurement(request));

        assertEquals("note", exception.getField());
    }
}