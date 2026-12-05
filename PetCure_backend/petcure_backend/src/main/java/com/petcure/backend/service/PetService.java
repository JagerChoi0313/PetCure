package com.petcure.backend.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.petcure.backend.duo.pet.PetProfileRequest;
import com.petcure.backend.duo.pet.PetDetailResponse;
import com.petcure.backend.duo.pet.PetResponse;
import com.petcure.backend.entity.Pet;
import com.petcure.backend.exception.BusinessException;
import com.petcure.backend.mapper.PetMapper;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.metadata.HsqlTableMetaDataProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
public class PetService {
    private final PetMapper petMapper;

    public PetService(
            PetMapper petMapper
    ) {
        this.petMapper = petMapper;
    }

    //获取宠物信息
    public List<PetResponse> getCurrentPetInfo(Long userId) {    //因为一个用户会拥有多个宠物.所以这里是一个集合，要用List


        if (userId == null) {
            throw new BusinessException(
                    HttpStatus.UNAUTHORIZED,
                    "UNAUTHORIZED",
                    "用户不存在请重新登录"
            );
        }
        //查出List<Pet>，返回类型是List<PetResponse>
        //这个userId之后由Controller层从登录凭证中获取

        LambdaQueryWrapper<Pet> query = new LambdaQueryWrapper<>();
        query.eq(Pet::getUser_id, userId)
                .eq(Pet::getStatus, 1)
                .orderByDesc(Pet::getCreated_at)
                .orderByDesc(Pet::getId);

        List<Pet> pets = petMapper.selectList(query);

        List<PetResponse> result = new ArrayList<>();


        //把查到的每只pet都转化为Response
        //遍历pets，每次取出一只Pet，用它的getter创建一个PetResponse，加入结果列表
        //for 循环，其实就是把 UserService 里“取出实体字段、组装成响应对象”的过程，对每一只查到的宠物做一次
        for (Pet pet : pets) {
            PetResponse response = new PetResponse(
                    pet.getId(),
                    pet.getName(),
                    pet.getSpecies(),
                    pet.getBreed(),
                    pet.getSex(),
                    pet.getBirthday(),
                    pet.getBirthday_estimated(),
                    pet.getAvatar_url(),
                    pet.getColor(),
                    pet.getNeutered_status()
            );
            result.add(response);
        }

        return result;
    }





    //列表和新增共用一套字段映射
    private PetResponse toResponse(Pet pet){
        return new PetResponse(
                pet.getId(),
                pet.getName(),
                pet.getSpecies(),
                pet.getBreed(),
                pet.getSex(),
                pet.getBirthday(),
                pet.getBirthday_estimated(),
                pet.getAvatar_url(),
                pet.getColor(),
                pet.getNeutered_status()
        );
    }

    private void requireUserId(Long userId){
        if (userId == null || userId <= 0){
            throw new BusinessException(
                    HttpStatus.UNAUTHORIZED,
                    "UNAUTHORIZED",
                    "登录状态无效，请重新登录"
            );
        }
    }

    //新建宠物档案
    @Transactional
    public PetResponse createPet(
            Long userId,
            PetProfileRequest request
    ){
        requireUserId(userId);

        //主人来自登录身份。档案创建时为正常状态，宠物ID由数据库生成
        Pet pet = new Pet();
        pet.setUser_id(userId);
        pet.setStatus(1);

        //把用户提交的资料填进这只新宠物
        pet.setName(request.getName());
        pet.setSpecies(request.getSpecies());
        pet.setBreed(request.getBreed());
        pet.setBirthday(request.getBirthday());
        pet.setColor(request.getColor());
        pet.setArrival_date(request.getArrivalDate());
        pet.setRemark(request.getRemark());

        //请求省略这些字段，沿用pet表约定的默认值0
        pet.setSex(Objects.requireNonNullElse(request.getSex(),0));
        pet.setBirthday_estimated(Objects.requireNonNullElse(request.getBirthdayEstimated(),0));
        pet.setNeutered_status(Objects.requireNonNullElse(request.getNeuteredStatus(),0));

        //插入成功后，用MyBatis-Plus将数据生成的主键回填到pet.id
        int insertedRows = petMapper.insert(pet);
        if (insertedRows != 1 || pet.getId() == null){
            throw new BusinessException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "PET_CREATE_FAILED",
                    "创建宠物档案失败"
            );
        }

        return toResponse(pet);

    }

    public PetDetailResponse getPetDetail(Long userId,Long petId){

        requireUserId(userId);

       LambdaQueryWrapper<Pet> query = new LambdaQueryWrapper<>();
       query.eq(Pet::getId,petId)
               .eq(Pet::getUser_id,userId)
                .eq(Pet::getStatus, 1);

       Pet pet = petMapper.selectOne(query);
       if (pet == null){
           throw new BusinessException(
                   HttpStatus.NOT_FOUND,
                   "PET_NOT_FOUND",
                   "未找到该宠物档案"
           );
       }


        return new PetDetailResponse(
                pet.getId(),
                pet.getName(),
                pet.getSpecies(),
                pet.getBreed(),
                pet.getSex(),
                pet.getBirthday(),
                pet.getBirthday_estimated(),
                pet.getAvatar_url(),
                pet.getColor(),
                pet.getNeutered_status(),
                pet.getRemark(),
                pet.getArrival_date()       
        );


    }


    @Transactional
    public PetDetailResponse updatePet(Long userId,Long petId,PetProfileRequest request){
                requireUserId(userId);

            LambdaUpdateWrapper<Pet> update = new LambdaUpdateWrapper<>();

                          update.eq(Pet::getId,petId)
                                  .eq(Pet::getUser_id,userId)
                                  .eq(Pet::getStatus,1)
                                .set(Pet::getName,request.getName())
                                .set(Pet::getSpecies,request.getSpecies())
                                .set(Pet::getBreed,request.getBreed())
                                .set(Pet::getSex,request.getSex())
                                .set(Pet::getBirthday,request.getBirthday())
                                .set(Pet::getBirthday_estimated,request.getBirthdayEstimated())
                                .set(Pet::getColor,request.getColor())
                                .set(Pet::getNeutered_status,request.getNeuteredStatus())
                                .set(Pet::getArrival_date,request.getArrivalDate())
                                .set(Pet::getRemark,request.getRemark());

            petMapper.update(null,update);

              return getPetDetail(userId,petId);

    }

    @Transactional
    public void archivePet(Long userId,Long petId){
        requireUserId(userId);

        LambdaUpdateWrapper<Pet> update = new LambdaUpdateWrapper<>();
        update.eq(Pet::getId,petId)
                .eq(Pet::getUser_id,userId)
                .eq(Pet::getStatus,1)
                .set(Pet::getStatus,0);

        int updatedRows = petMapper.update(null,update);

        if (updatedRows==0){
            throw new BusinessException(
                    HttpStatus.NOT_FOUND,
                    "PET_NOT_FOUND",
                    "未找到可归档的宠物档案"
            );
        }
    }
}
