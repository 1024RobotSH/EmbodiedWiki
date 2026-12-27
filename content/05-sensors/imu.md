---
id: imu
title: 惯性测量单元
english: Inertial Measurement Unit
abbreviation: IMU
category: sensors
type: hardware
difficulty: beginner
summary: 集成加速度计和陀螺仪（常含磁力计）的传感器模块，用于测量物体的加速度、角速度与姿态变化。
keywords:
  - IMU
  - 惯性测量单元
  - 加速度计
  - 陀螺仪
related:
  - slam
  - odometry
  - mcu
status: published
updatedAt: '2026-12-27'
sources:
  - title: Inertial Navigation Primer
    url: 'https://www.vectornav.com/resources/inertial-navigation-primer/'
    publisher: VectorNav
  - title: sensor_msgs/msg/Imu
    url: 'https://docs.ros.org/en/humble/p/sensor_msgs/msg/Imu.html'
    publisher: Open Robotics
    year: 2022
---
## 一句话认识

惯性测量单元（Inertial Measurement Unit，IMU）是集成**加速度计、陀螺仪**（常含磁力计）的传感器模块，用于测量加速度、角速度与姿态变化。

## 通俗解释

加速度计感知「被推了一下」和重力方向，陀螺仪感知「转得多快」，两者结合就能持续推算机器人当前的倾角与朝向，不依赖外部信号，响应极快。

## 生活中的例子

手机自动横竖屏切换、计步，靠的就是内置 IMU；balance 车能保持直立，也需要 IMU 实时感知倾斜。

## 核心原理

> **局限：** IMU 的原始积分会随时间累积漂移，因此常与里程计、视觉或 GNSS 做传感器融合。

## 机器人中的应用

IMU 用于机器人**姿态估计、运动状态感知和传感器融合**：在 **SLAM** 中为激光雷达或视觉里程计提供高频运动先验，在双足与四足机器人中支撑平衡控制。

## 容易混淆的概念

- **加速度计**：测线加速度与重力方向，静态时可读出倾角。
- **陀螺仪**：测角速度，动态响应好，但积分会累积漂移。

## 延伸阅读

- slam
- odometry
- mcu
