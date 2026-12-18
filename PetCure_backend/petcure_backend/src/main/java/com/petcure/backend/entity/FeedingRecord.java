package com.petcure.backend.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.text.DecimalFormat;
import java.time.LocalDateTime;

@Setter
@Getter
@TableName("feeding_record")
public class FeedingRecord {

    @TableId(value = "id",type = IdType.AUTO)
    private Long id;

    private Long pet_id;

    private LocalDateTime fed_at;

    private String food_name;

    private String food_category;

    private BigDecimal quantity;

    private String unit;

    private Integer intake_status;

    private String remark;


    @TableField(
            insertStrategy = FieldStrategy.NEVER,
            updateStrategy = FieldStrategy.NEVER
    )
    private LocalDateTime created_at;


    @TableField(
            insertStrategy = FieldStrategy.NEVER,
            updateStrategy = FieldStrategy.NEVER
    )
    private LocalDateTime updated_at;
}
