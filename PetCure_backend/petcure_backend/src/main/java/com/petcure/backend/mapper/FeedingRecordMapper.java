package com.petcure.backend.mapper;


import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petcure.backend.entity.FeedingRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface FeedingRecordMapper extends BaseMapper<FeedingRecord> {

    @Select(
            """
            SELECT * 
            FROM `feeding_record`
            WHERE id = #{feedingId}
                AND pet_id = #{petId}        
            FOR UPDATE
                    
            """)
    FeedingRecord selectByIdAndPetIdForUpdate(
            @Param("feedingId")Long feedingId,
            @Param("petId")Long petId   
    );

}
