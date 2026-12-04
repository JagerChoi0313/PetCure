package com.petcure.backend.duo.pet;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.ZoneId;

@Getter
@Setter
public class PetProfileRequest {


    @NotBlank(message = "宠物名字不能为空")
    @Size(max=50,message = "宠物名字不能超过50个字符")
    private String name;

    @NotBlank(message = "宠物物种不能为空")
    @Size(max = 50,message = "种类不能超过50个字符")
    private String species;

    @NotBlank(message = "宠物品种不能为空")
    @Size(max = 100,message = "品种不能超过100个字符")
    private String breed;

    @Min(value = 0,message = "性别只能为0，1，2")
    @Max(value = 2,message = "性别只能为0，1，2")
    private Integer sex;

    private LocalDate birthday;


    @Min(value=0)
    @Max(value = 1)
    private Integer birthdayEstimated;

    @Size(max = 100,message = "宠物颜色不能超过100个字符")
    private String color;


    @Min(value = 0)
    @Max(value = 2)
    private Integer neuteredStatus;

    private LocalDate arrivalDate;

    @Size(max = 1000,message = "宠物备注不能超过1000个字符")
    private String remark;

    public void setName(String name){
        this.name = normalize(name);
    }


    @AssertTrue(message = "生日不能晚于今天")
    public boolean isBirthdayValid(){
        if (birthday==null){
            return true;
        }

        LocalDate today = LocalDate.now(
            ZoneId.of("Asia/Shanghai")
        );

        return !birthday.isAfter(today);
    }

    //处理生日和估算生日之间的关系
    @AssertTrue(message = "标记为估算生日时，必须填写宠物生日")
    public boolean isEstimatedBirthdayValid(){
        if (Integer.valueOf(1).equals(birthdayEstimated)){
            return birthday != null;
        }
        //标记为1时必须填生日；标记为0或省略时，生日可以留空。

        return true;
    }

    private static String normalize(String value){
        if (value == null || value.isBlank()){
            return null;
        }

        return value.strip();
    }
}
