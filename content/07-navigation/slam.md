---
id: slam
title: 同步定位与建图
english: Simultaneous Localization and Mapping
abbreviation: SLAM
category: navigation
type: algorithm
difficulty: intermediate
summary: 机器人在未知环境中一边估计自身位置、一边构建环境地图的能力，是自主移动的基石技术。
keywords:
  - SLAM
  - 同步定位与建图
  - 建图
  - 定位
related:
  - odometry
  - lidar
  - imu
status: published
updatedAt: '2026-12-27'
sources:
  - title: 'Simultaneous localization and mapping: Part I'
    url: 'https://doi.org/10.1109/MRA.2006.1638022'
    publisher: IEEE Robotics & Automation Magazine
    year: 2006
---
## 一句话认识

同步定位与建图（Simultaneous Localization and Mapping，SLAM）是机器人在未知环境中**一边估计自身位置、一边构建地图**的能力。

## 通俗解释

走进一个完全陌生的房间，你靠眼睛和脚步边走边记路，同时不断修正「我现在在哪」——SLAM 要让机器人自动完成这件事，且没有预先给出的地图与 GPS。

## 生活中的例子

扫地机器人在陌生家里第一次清扫时，边走边建立房间地图并记住自己走过的位置，就是消费级 SLAM 的应用。

## 核心原理

> **核心难点：** 定位需要地图，建图又依赖准确位姿，两者相互耦合；因此常通过回环检测与后端优化消除累积误差。

## 机器人中的应用

激光 SLAM（结合 **LiDAR** 与 **IMU**）广泛用于仓储 AMR 与配送机器人；视觉 SLAM 则依赖 RGB-D 或双目相机，构建稀疏或稠密地图供**路径搜索**使用。

## 容易混淆的概念

- **里程计**：仅靠运动测量推算相对位移，误差会随时间累积。
- **地图构建**：把环境组织成可供定位与规划使用的地图表示。

## 延伸阅读

- odometry
- lidar
- imu
