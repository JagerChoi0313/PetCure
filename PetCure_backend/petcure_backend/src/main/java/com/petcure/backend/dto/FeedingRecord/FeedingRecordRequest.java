package com.petcure.backend.dto.FeedingRecord;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class FeedingRecordRequest {

    @NotNull(message = "喂食时间不能为空")
    @PastOrPresent(message = "喂食时间不能晚于当前时间")
    private LocalDateTime fedAt;

    @NotBlank(message = "食物名称不能为空")
    @Size(max = 100,message = "喂养食物名称不超过100个字符")
    private String foodName;

    @NotBlank(message = "食物种类不能为空")
    @Pattern(
            regexp = "^(MAIN_FOOD|SNACK|WET_FOOD|OTHER)$",
            message = "食物分类不合法"
    )
    private String foodCategory;

    @NotNull(message = "投喂数量不能为空")
    @Digits(integer = 8,fraction = 2)
    @Positive()
    private BigDecimal quantity;

    @NotNull(message = "计量单位不能为空")
    @Pattern(
            regexp = "^(g|ml|portion|piece)$",
            message = "计量单位不合法"

    )
    private String unit;

    @Min(value = 0,message = "摄入状态只能为0，1，2，3")
    @Max(value = 3,message = "摄入状态只能为0，1，2，3")
    private Integer intakeStatus;

    @Size(max = 1000,message = "备注不可超过1000个字符")
    private String remark;

}
