package com.petcure.backend.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petcure.backend.dto.FeedingRecord.FeedingRecordResponse;
import com.petcure.backend.dto.pet.PetResponse;
import com.petcure.backend.entity.Pet;
import com.petcure.backend.exception.BusinessException;
import com.petcure.backend.mapper.FeedingRecordMapper;
import com.petcure.backend.mapper.PetMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FeedingRecordService {
    private final FeedingRecordMapper feedingRecordMapper;
    private final PetMapper petMapper;

    public FeedingRecordService(
            FeedingRecordMapper feedingRecordMapper,
            PetMapper  petMapper
    ){
        this.feedingRecordMapper = feedingRecordMapper;
        this.petMapper = petMapper;
    }

    private Pet requireOwnedActivePet(Long userId,Long petId){

        if (userId == null){
            throw new BusinessException(
                    HttpStatus.UNAUTHORIZED,
                    "UNAUTHORIZED",
                    "用户不存在，请重新登录"
            );
        }

        LambdaQueryWrapper<Pet> query = new LambdaQueryWrapper<>();
        query.eq(Pet::getUser_id,userId)
                .eq(Pet::getId,petId)
                .eq(Pet::getStatus,1);

        Pet pet = petMapper.selectOne(query);

        if (pet == null){
            throw new BusinessException(
                    HttpStatus.NOT_FOUND,
                    "PET_NOT_FOUND",
                    "宠物档案不存在或已归档"
            );
        }

        return pet;
    }

}
