/*
 Navicat Premium Dump SQL

 Source Server         : MySQL Local
 Source Server Type    : MySQL
 Source Server Version : 80045 (8.0.45)
 Source Host           : localhost:3306
 Source Schema         : britney

 Target Server Type    : MySQL
 Target Server Version : 80045 (8.0.45)
 File Encoding         : 65001

 Date: 18/12/2026 21:16:29
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for feeding_record
-- ----------------------------
DROP TABLE IF EXISTS `feeding_record`;
CREATE TABLE `feeding_record`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '饮食记录ID',
  `pet_id` bigint UNSIGNED NOT NULL COMMENT '所属宠物ID',
  `fed_at` datetime NOT NULL COMMENT '实际喂食时间',
  `food_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '食物名称',
  `food_category` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '食物分类编码',
  `quantity` decimal(10, 2) NOT NULL COMMENT '投喂数量',
  `unit` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '计量单位：g、ml、portion、piece',
  `intake_status` tinyint UNSIGNED NOT NULL DEFAULT 0 COMMENT '进食情况：0未知，1全部吃完，2部分吃完，3未吃',
  `remark` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_feeding_pet_time`(`pet_id` ASC, `fed_at` ASC, `id` ASC) USING BTREE,
  CONSTRAINT `fk_feeding_pet` FOREIGN KEY (`pet_id`) REFERENCES `pet` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_feeding_category` CHECK (`food_category` in (_utf8mb4'MAIN_FOOD',_utf8mb4'SNACK',_utf8mb4'WET_FOOD',_utf8mb4'OTHER')),
  CONSTRAINT `chk_feeding_food_name` CHECK (char_length(trim(`food_name`)) > 0),
  CONSTRAINT `chk_feeding_intake_status` CHECK (`intake_status` in (0,1,2,3)),
  CONSTRAINT `chk_feeding_quantity` CHECK (`quantity` > 0),
  CONSTRAINT `chk_feeding_unit` CHECK (`unit` in (_utf8mb4'g',_utf8mb4'ml',_utf8mb4'portion',_utf8mb4'piece'))
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '宠物饮食记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for file
-- ----------------------------
DROP TABLE IF EXISTS `file`;
CREATE TABLE `file`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文件ID',
  `user_id` bigint UNSIGNED NOT NULL COMMENT '上传者用户ID',
  `original_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '上传时的原文件名',
  `storage_key` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '后端生成的文件存储标识',
  `mime_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '后端确认的文件内容类型',
  `size_bytes` bigint UNSIGNED NOT NULL COMMENT '文件大小，单位字节',
  `status` tinyint UNSIGNED NOT NULL DEFAULT 0 COMMENT '0临时，1已关联，2待清理',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间，使用UTC',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间，使用UTC',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_file_storage_key`(`storage_key` ASC) USING BTREE,
  INDEX `idx_file_user_status_created`(`user_id` ASC, `status` ASC, `created_at` ASC, `id` ASC) USING BTREE,
  INDEX `idx_file_status_updated`(`status` ASC, `updated_at` ASC, `id` ASC) USING BTREE,
  CONSTRAINT `fk_file_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_file_size` CHECK (`size_bytes` > 0),
  CONSTRAINT `chk_file_status` CHECK (`status` in (0,1,2))
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '文件元数据' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for jwt_revocation
-- ----------------------------
DROP TABLE IF EXISTS `jwt_revocation`;
CREATE TABLE `jwt_revocation`  (
  `issuer` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'JWT的签发者iss',
  `jti` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'JWT的唯一编号 jti',
  `expires_at` datetime NOT NULL COMMENT 'JWT原始到期时间，使用UTC',
  `revoked_at` datetime NOT NULL COMMENT '撤销时间，使用UTC',
  PRIMARY KEY (`issuer`, `jti`) USING BTREE,
  INDEX `idx_jwt_revocation_expires_at`(`expires_at` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for pet
-- ----------------------------
DROP TABLE IF EXISTS `pet`;
CREATE TABLE `pet`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '宠物ID',
  `user_id` bigint UNSIGNED NOT NULL COMMENT '所属用户ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '宠物名字',
  `species` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '物种，如猫、狗',
  `breed` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '品种',
  `sex` tinyint UNSIGNED NOT NULL DEFAULT 0 COMMENT '性别：0未知，1雄，2雌',
  `birthday` date NULL DEFAULT NULL COMMENT '出生日期',
  `birthday_estimated` tinyint UNSIGNED NOT NULL DEFAULT 0 COMMENT '生日是否为估算:0否，1是',
  `avatar_url` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '头像地址和存储标识',
  `color` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '毛色或外观颜色',
  `neutered_status` tinyint UNSIGNED NOT NULL DEFAULT 0 COMMENT '绝育状态:0未知,1未绝育,2已绝育',
  `arrival_date` date NULL DEFAULT NULL COMMENT '到家日期',
  `remark` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '备注',
  `status` tinyint UNSIGNED NOT NULL DEFAULT 1 COMMENT '档案状态:0已归档，1正常',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_pet_user_status`(`user_id` ASC, `status` ASC) USING BTREE,
  CONSTRAINT `fk_pet_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_pet_birthday_estimated` CHECK ((`birthday_estimated` in (0,1)) and ((`birthday_estimated` = 0) or (`birthday` is not null))),
  CONSTRAINT `chk_pet_name` CHECK (char_length(trim(`name`)) > 0),
  CONSTRAINT `chk_pet_neutered_status` CHECK (`neutered_status` in (0,1,2)),
  CONSTRAINT `chk_pet_sex` CHECK (`sex` in (0,1,2)),
  CONSTRAINT `chk_pet_species` CHECK (char_length(trim(`species`)) > 0),
  CONSTRAINT `chk_pet_status` CHECK (`status` in (0,1))
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '宠物档案表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '登录账号',
  `password_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码哈希',
  `nickname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '昵称',
  `avatar_url` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '头像地址或存储标识',
  `gender` tinyint UNSIGNED NOT NULL DEFAULT 0 COMMENT '性别：0未填写，1男，2女',
  `birthday` date NULL DEFAULT NULL COMMENT '出生日期，年龄通过生日计算',
  `occupation` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '职业',
  `city` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '所在城市',
  `bio` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '个人简介',
  `phone` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '手机号，包含国家号区',
  `email` varchar(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '邮箱',
  `last_login_at` datetime NULL DEFAULT NULL COMMENT '最后登录时间',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新的时间',
  `token_version` bigint NOT NULL DEFAULT 0 COMMENT '登录凭此版本号，修改密码时递增',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_sys_user_username`(`username` ASC) USING BTREE,
  UNIQUE INDEX `uk_sys_user_phone`(`phone` ASC) USING BTREE,
  UNIQUE INDEX `uk_sys_user_email`(`email` ASC) USING BTREE,
  CONSTRAINT `chk_sys_user_contact_required` CHECK ((`phone` is not null) or (`email` is not null)),
  CONSTRAINT `chk_sys_user_email_not_blank` CHECK ((`email` is null) or (char_length(trim(`email`)) > 0)),
  CONSTRAINT `chk_sys_user_phone_not_blank` CHECK ((`phone` is null) or (char_length(trim(`phone`)) > 0)),
  CONSTRAINT `chk_sys_user_username` CHECK (char_length(trim(`username`)) > 0)
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户表' ROW_FORMAT = Dynamic;

SET FOREIGN_KEY_CHECKS = 1;
