package com.petcure.backend.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petcure.backend.dto.FeedingRecord.FeedingRecordRequest;
import com.petcure.backend.dto.FeedingRecord.FeedingRecordResponse;
import com.petcure.backend.entity.FeedingRecord;
import com.petcure.backend.entity.Pet;
import com.petcure.backend.exception.BusinessException;
import com.petcure.backend.mapper.FeedingRecordMapper;
import com.petcure.backend.mapper.PetMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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


    private FeedingRecordResponse toResponse(FeedingRecord feedingRecord){
        return new FeedingRecordResponse(
                feedingRecord.getId(),
                feedingRecord.getPet_id(),
                feedingRecord.getFed_at(),
                feedingRecord.getFood_name(),
                feedingRecord.getFood_category(),
                feedingRecord.getQuantity(),
                feedingRecord.getUnit(),
                feedingRecord.getIntake_status(),
                feedingRecord.getRemark(),
                feedingRecord.getCreated_at(),
                feedingRecord.getUpdated_at()
        );

    }

    @Transactional
    public FeedingRecordResponse createFeedingRecord(
            Long userId,
            Long petId,
            FeedingRecordRequest request
    ){
        Pet pet = requireOwnedActivePet(userId,petId);

        FeedingRecord feedingRecord = new FeedingRecord();

        feedingRecord.setPet_id(pet.getId());
        feedingRecord.setFed_at(request.getFedAt());
        feedingRecord.setFood_name(request.getFoodName());
        feedingRecord.setFood_category(request.getFoodCategory());
        feedingRecord.setQuantity(request.getQuantity());
        feedingRecord.setUnit(request.getUnit());
        feedingRecord.setRemark(request.getRemark());

        int insertedRows = feedingRecordMapper.insert(feedingRecord);

        if (insertedRows != 1){
            throw new BusinessException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "FEEDING_RECORD_CREATE_FAILED",
                    "新增饮食记录失败"
            );
        }

        //重新查询刚刚插入的数据
        FeedingRecord savedRecord = feedingRecordMapper.selectById(feedingRecord.getId());

        return toResponse(savedRecord);

    }
}
