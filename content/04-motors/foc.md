---
id: foc
title: 磁场定向控制
english: Field-Oriented Control
abbreviation: FOC
category: motors
type: algorithm
difficulty: intermediate
summary: 将电机电流分解为励磁与转矩两个分量分别控制，实现交流电机平滑高效驱动的控制方法。
keywords:
  - FOC
  - 磁场定向控制
  - 转矩控制
related:
  - bldc
  - encoder
  - pid
status: published
updatedAt: '2026-12-27'
sources:
  - title: Sensorless Field Oriented Control (FOC) of a PMSM (AN1292)
    url: 'https://ww1.microchip.com/downloads/en/Appnotes/01292A.pdf'
    publisher: Microchip Technology
---
## 一句话认识

磁场定向控制（Field-Oriented Control，FOC）把电机电流分解为**励磁分量与转矩分量**分别控制，实现平滑高效的交流电机驱动。

## 通俗解释

传统控制只粗放地给电机加电压，而 FOC 借助坐标变换，把快速变化的三相电流「拉直」成两个便于控制的直流量：一个管磁场强弱，一个管输出力矩，像控制直流电机一样精确。

## 生活中的例子

电动自行车起步顺滑、低速不抖动、效率高，背后通常离不开 FOC；与之相对，简单方波驱动在低速时容易有顿挫感。

## 核心原理

> **前提：** FOC 依赖准确的转子位置反馈（如编码器）与足够快的电流采样，否则坐标变换会失准。

## 机器人中的应用

无刷直流电机（BLDC）与永磁同步电机在机器人关节中广泛采用 FOC，配合**编码器**与 **PID** 电流环，可获得低速大转矩、低噪声与高效率的关节驱动。

## 容易混淆的概念

- **PWM 方波驱动**：实现简单、成本低，但转矩脉动与噪声较大。
- **FOC**：控制精细、效率高，但需要位置反馈与更高算力。

## 延伸阅读

- bldc
- encoder
- pid
