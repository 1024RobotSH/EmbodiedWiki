---
id: object-detection
title: 目标检测
english: Object Detection
abbreviation: ''
category: perception
type: algorithm
difficulty: beginner
summary: 在图像或点云中定位并识别出感兴趣目标的技术，输出类别和边界框，是机器人视觉感知的核心环节。
keywords:
  - 目标检测
  - Object Detection
  - 边界框
related:
  - image-recognition
  - pose-estimation
  - depth-camera
status: published
updatedAt: '2026-12-27'
sources:
  - title: 'You Only Look Once: Unified, Real-Time Object Detection'
    url: 'https://arxiv.org/abs/1506.02640'
    publisher: arXiv
    year: 2016
---
## 一句话认识

目标检测（Object Detection）是在图像或点云中**定位并识别感兴趣目标**的技术，输出类别和边界框。

## 通俗解释

图像识别只回答「图里有什么」，目标检测还要回答「它在哪儿」——用矩形框标出每个物体的位置并给出类别与置信度，是机器人视觉感知的关键环节。

## 生活中的例子

手机相册按「人」「猫」「汽车」自动分类并框出主体，就是目标检测的典型应用。

## 核心原理

> **注意：** 检测框只给出二维位置范围；机器人要抓取，还需结合深度相机或位姿估计获取三维信息。

## 机器人中的应用

移动机器人用目标检测识别行人、障碍与可抓取物体；机械臂先检测目标再结合**深度相机**与**位姿估计**确定三维抓取点。

## 容易混淆的概念

- **图像识别**：只判断图像整体类别，不给出目标位置。
- **图像分割**：精确到像素级轮廓，比边界框更细。

## 延伸阅读

- image-recognition
- pose-estimation
- depth-camera
