---
id: dof
title: 自由度
english: Degree of Freedom
abbreviation: DOF
category: mechanics
type: basic-concept
difficulty: beginner
summary: 描述一个刚体或机构能够独立运动的方向数量，是刻画机器人运动能力的基本指标。
keywords:
  - 自由度
  - DOF
  - 独立运动
related:
  - joint
  - link
  - kinematics
status: published
updatedAt: '2026-12-27'
sources:
  - title: 'Modern Robotics: Mechanics, Planning, and Control'
    url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics'
    publisher: Cambridge University Press
    year: 2017
---
## 一句话认识

自由度（Degree of Freedom，DOF）是描述一个系统能够**独立运动的方向或参数数量**的指标。

## 通俗解释

平面上的一个小方块可以左右、上下移动，还能原地转动，一共 3 个自由度；空间中的刚体则有 6 个自由度——三个平移加三个旋转。自由度越多，机器人越灵活，但控制与建模也越复杂。

## 生活中的例子

人的手臂从肩到手有多个关节，能把手伸到空间中几乎任意位置并调整朝向，本质上是**多个关节共同提供多个自由度**。

## 核心原理

> **注意：** 自由度数量不等于关节数量；当关节之间存在几何约束或冗余时，两者可能不同。

## 机器人中的应用

六轴机械臂的「6 轴」正是指 **6 个自由度**，足以让末端达到空间任意位姿；七轴机械臂多出的一个自由度称为冗余自由度，可用于避障和绕开奇异位形。

## 容易混淆的概念

- **关节**：连接连杆并提供相对运动的部件，是自由度的物理来源。
- **冗余自由度**：超过完成任务所需的最小自由度，用于提升灵活性与避障能力。

## 延伸阅读

- joint
- link
- kinematics
