package com.petcure.backend.controller;

import com.petcure.backend.common.ApiResponse;
import com.petcure.backend.duo.pet.PetProfileRequest;
import com.petcure.backend.duo.pet.PetDetailResponse;
import com.petcure.backend.duo.pet.PetResponse;
import com.petcure.backend.service.PetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pets")
public class PetController {
    private final PetService petService;

    public PetController(PetService petService){
        this.petService = petService;
    }

    @GetMapping
    public ApiResponse<List<PetResponse>>mypets(
            @AuthenticationPrincipal Jwt jwt
            ){
        Long userId = Long.valueOf(jwt.getSubject());   //取当前用户ID，让Spring把已认证的JWT传给这个方法。项目把用户ID放在JWT的subject里，`jwt.getSubject()` 取到字符串，再用 Long.valueOf(...) 转成 Service 需要的 Long。

        //查这个用户的宠物。调用已经写好的getCurrentPetInfo(userId)。按主人筛选、排除归档、排序、转成PetResponse
        List<PetResponse> pets = petService.getCurrentPetInfo(userId);

        return ApiResponse.success(pets);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PetResponse>createPet(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PetProfileRequest request
            ){
        Long userId = Long.valueOf(jwt.getSubject());
        return ApiResponse.success(petService.createPet(userId,request));

    }

    @GetMapping("/{petId}")
    public ApiResponse<PetDetailResponse>getPetDetail(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable("petId")Long petId
    ){
        Long userId = Long.valueOf(jwt.getSubject());
        PetDetailResponse detail = petService.getPetDetail(userId,petId);

        return ApiResponse.success(detail);
    }

    @PutMapping("/{petId}")
    public ApiResponse<PetDetailResponse> updatePet(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable("petId")Long petId,
            @Valid @RequestBody PetProfileRequest request
    ){
            Long userId = Long.valueOf(jwt.getSubject());
            PetDetailResponse detail = petService.updatePet(userId,petId,request);
            return ApiResponse.success(detail);

    }

    @DeleteMapping("{petId}")
    public ApiResponse<Void> archivePet(
            @AuthenticationPrincipal Jwt jwt,       //这里不需要@RequestBody。归档只需要知道“谁在操作”和“归档哪只宠物”。前者从JWT读取，后者从URL读取
            @PathVariable("petId") Long petId       //不用接收detail。petService.archivePet返回Void。它执行成功后，Controller直接调用项目里已有的无参ApiResponse.success()向前端返回200OK，'data'为null
    ){
            Long userId = Long.valueOf(jwt.getSubject());
            petService.archivePet(userId,petId);
            return ApiResponse.success();
    }
}
