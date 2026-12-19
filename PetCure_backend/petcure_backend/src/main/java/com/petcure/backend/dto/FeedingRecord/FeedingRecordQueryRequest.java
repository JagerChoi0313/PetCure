package com.petcure.backend.dto.FeedingRecord;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;   
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Getter
@Setter
public class FeedingRecordQueryRequest {

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate startDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate endDate;

    @Pattern(
            regexp = "MAIN_FOOD|SNACK|WET_FOOD|OTHER",
            message = "食物分类不合法"
    )
    private String foodCategory;

    @Size(max = 100,message = "食物名字不能超过100个字符")
    private String foodName;

    @Min(value = 1,message = "页码不能少于1页")
    private Integer pageNum = 1;    //页码默认值为1

    @Min(value = 1,message = "最少返回1条")
    @Max(value = 100,message = "最多返回100条")
    private Integer pageSize = 10;  //返回页码默认值为10
}
