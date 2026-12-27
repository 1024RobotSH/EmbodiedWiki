---
id: pwm
title: 脉宽调制
english: Pulse Width Modulation
abbreviation: PWM
category: embedded
type: technology
difficulty: beginner
summary: 通过调节方波脉冲的占空比来控制平均输出能量，是电机和电源控制中最常用的数字调制方式。
keywords:
  - 脉宽调制
  - PWM
  - 占空比
related:
  - mcu
  - motor-drive
  - foc
status: published
updatedAt: '2026-12-27'
sources:
  - title: analogWrite() Language Reference
    url: 'https://docs.arduino.cc/language-reference/en/functions/analog-io/analogWrite/'
    publisher: Arduino
---
## 一句话认识

脉宽调制（Pulse Width Modulation，PWM）是通过改变方波脉冲的**占空比**来控制平均输出能量的数字调制方式。

## 通俗解释

开关以极快速度反复通断，如果「开」的时间占比大，平均输出就高；占比小，平均输出就低。数字电路只有开和关两种状态，PWM 用时间比例巧妙地实现了**连续可调的模拟效果**。

## 生活中的例子

调光台灯常用 PWM：肉眼看不到快速闪烁，只感觉到亮度随占空比变化；风扇调速也是同样原理。

## 核心原理

其基本关系可表示为：

$$
平均输出 ≈ 占空比 × 满幅输出，  占空比 = t_on / T
$$

- **t_on**：一个周期内高电平持续时间
- **T**：PWM 周期（T = 1 / 频率）

> **设计要点：** PWM 频率需足够高以避免可见闪烁或电机啸叫，但过高会增大开关损耗。

## 机器人中的应用

微控制器通过 PWM 向**电机驱动器**发送指令，调节电机平均电压与转速；同时 PWM 也用于舵机角度控制（靠特定脉宽编码目标角度）和 LED 状态指示。

## 容易混淆的概念

- **ADC**：把连续的模拟信号转成数字值，方向与 PWM 相反。
- **DAC**：直接输出连续电压，而 PWM 靠平均效果等效输出。

## 延伸阅读

- mcu
- motor-drive
- foc
