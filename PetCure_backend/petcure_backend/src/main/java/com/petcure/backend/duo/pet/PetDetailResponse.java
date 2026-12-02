package com.petcure.backend.duo.pet;
//点开某只宠物后的详情

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class PetDetailResponse {
    private final Long id;//返回宠物id

    private final String name;//返回宠物名字

    private final String species;//返回宠物种类

    private final String breed;//返回宠物品种

    private final Integer sex;//返回宠物性别

    private final LocalDate birthday;//返回宠物生日

    private final Integer birthdayEstimated;//返回估算生日

    private final String avatarUrl;//返回宠物头像

    private final String color;//返回宠物颜色

    private final Integer neuteredStatus;//返回宠物绝育状态

    private final String remark;//返回宠物介绍

    private final LocalDate arrivalDate;//返回宠物到家日期
}
