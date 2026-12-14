package com.sokari.glucose.repository;

import com.sokari.glucose.entity.GlucoseMeasurement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GlucoseMeasurementRepository extends JpaRepository<GlucoseMeasurement, Long> {

    List<GlucoseMeasurement> findAllByOrderByMeasuredAtDescIdDesc();

    GlucoseMeasurement findFirstByOrderByMeasuredAtDescIdDesc();
}