---
id: ros2
title: ROS 2
english: Robot Operating System 2
abbreviation: ROS 2
category: robot-development
type: framework
difficulty: beginner
summary: 机器人软件开发的开源中间件框架，提供节点通信、设备抽象、功能包生态和大量工具链。
keywords:
  - ROS2
  - ROS
  - 机器人操作系统
  - 节点
  - 话题
related:
  - tf
  - urdf
  - rviz
status: published
updatedAt: '2026-12-27'
sources:
  - title: ROS 2 Documentation
    url: 'https://docs.ros.org/en/humble/'
    publisher: Open Robotics
    year: 2022
  - title: Different ROS 2 middleware vendors
    url: 'https://docs.ros.org/en/humble/Concepts/Intermediate/About-Different-Middleware-Vendors.html'
    publisher: Open Robotics
    year: 2022
---
## 一句话认识

ROS 2（Robot Operating System 2）是机器人软件开发的**开源中间件框架**，提供节点通信、设备抽象、功能包生态和工具链。

## 通俗解释

机器人上同时跑着相机驱动、定位、规划、控制等多个程序，ROS 2 提供一套「通信总线」和统一消息格式，让它们像积木一样解耦组合、彼此对话。

## 生活中的例子

类似于一家公司的内部协作系统：每个部门（节点）各司其职，通过标准表单（话题/服务）交换信息，不必知道对方内部怎么实现。

## 核心原理

> **与 ROS 1 的区别：** ROS 2 基于 DDS 通信，支持实时性、多机器人与无中央 Master 的分布式部署。

## 机器人中的应用

ROS 2 是连接感知、**SLAM**、**MoveIt 2** 与底层电机控制的软件骨架；配合 **URDF** 描述机器人结构、**TF2** 管理坐标变换、**RViz** 可视化调试。

## 容易混淆的概念

- **ROS 1**：依赖中央 Master，实时性与分布式能力较弱。
- **MoveIt 2**：基于 ROS 2 的运动规划框架，专注机械臂操作。

## 延伸阅读

- tf
- urdf
- rviz
