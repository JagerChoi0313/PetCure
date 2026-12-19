package com.petcure.backend.dto.FeedingRecord;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class FeedingRecordResponse {
    private final Long id;

    private final Long petId;

    private final LocalDateTime fedAt;

    private final String foodName;

    private final String foodCategory;

    private final BigDecimal quantity;

    private final String unit;

    private final Integer intakeStatus;

    private final String remark;

    private final LocalDateTime createdAt;

    private final LocalDateTime updatedAt;

}
