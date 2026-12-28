---
id: in-hand-manipulation
title: 手内操作
english: In-Hand Manipulation
abbreviation: ''
category: mechanics
type: algorithm
difficulty: advanced
summary: 物体不出手掌，仅靠手指换位、推滚来调整其位置和姿态，是灵巧操作的天花板。
keywords:
  - 手内操作
  - In-Hand Manipulation
  - 接触切换
  - 指步态
  - 域随机化
related:
  - dexterous-hand
  - tactile-sensor
  - force-control
  - dof
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'Learning Dexterous In-Hand Manipulation'
    url: 'http://arxiv.org/abs/1808.00177'
    publisher: arXiv / IJRR
    year: 2018
  - title: 'Trends and challenges in robot manipulation'
    url: 'https://www.science.org/doi/10.1126/science.aat8414'
    publisher: Science
    year: 2019
---
## 一句话认识

手内操作（In-Hand Manipulation）指物体始终**不出手掌**，只靠手指不断换位、推与滚来调整它的姿态和位置。

## 通俗解释

夹爪搬运物体是「挪位置」，灵巧手还能在掌心里「再加工」：转笔、翻钥匙、把长条物从横拿调成竖拿，全程不松手。

它的做法像手指在物体表面「走路」：两根手指先稳住，第三根伸出去推、滚、滑动物体，到位后重新合拢夹稳，循环往复——学界称为**指步态**（Finger Gaiting）。每一步都依赖指尖触觉和腕部相机实时判断物体有没有按预期移动。

难点在于接触动力学高度非线性，**稍微打滑计划就作废**。OpenAI 用海量仿真加域随机化（Domain Randomization）训练 Shadow Hand 把方块转到指定姿态，证明纯强化学习路线可行。这项能力是「会抓」与「会用工具」的分水岭。

## 生活中的例子

人在两指间转动钥匙、找到齿口再插锁时，手掌从没握死：拇指轻推、食指让位再接住，钥匙一点点转身。手内操作就是让机器人复刻这套「转笔」绝活。实用场景也在逼近生活：机器人递剪刀前在手心调成刀柄朝向对方，或握着螺丝刀边拧边微调姿态。

## 进阶

### 核心原理

把物体状态 $x$（位姿加速度）、手指关节速度 $u$ 和当前接触模式集合 $\sigma$ 写成切换系统：

$$
\dot{x} = A(x, \sigma)\, u, \qquad \sigma \in \{c_1, \dots, c_s\}
$$

- **纯滚动接触**提供约束 $v_c^o = v_c^f$（接触点处物体与指尖速度一致），滑移则打破它、可被用来「搓」动物体；
- **接触可行性**要求每个接触力落在摩擦锥 $\mathcal{F}_i$ 内且不穿透；
- 规划问题因此是「接触序列 + 连续运动」的联合搜索；学习式方法直接训练策略 $\pi$ 从物体位姿与触觉输出手指动作，并用域随机化弥合仿真到实物的差距。

> **易错点：** 手内操作与抓取规划目标相反——抓取追求最大化稳定裕度「抓死不动」，手内操作必须主动打破稳定，利用可控滑移移动物体；策略过于保守根本完不成任务。

### 机器人中的应用

OpenAI 的方块姿态调整与魔方实验采用数千并行仿真训练、直接迁移到实机；近年人形机器人整机演示中的手心换物、工具重定向，多由模仿学习从遥操作数据端到端训练；接触密集段的力位混合控制负责保证手指既推动物体又不把它挤飞。

### 容易混淆的概念

- **手内操作 vs 操作（Manipulation）**：Manipulation 是泛指改变物体状态的大类（含抓—搬—放）；In-Hand 特指物体不离开手掌的子类。
- **手内操作 vs 重新抓取（Regrasp）**：Regrasp 会松开再抓、期间靠整臂调整；手内操作在两次抓取之间、掌心之内完成位姿调整。

### 自测题

1. 为什么手内操作几乎必须依赖触觉或力感知？

参考答案：物体是否按预期滚动取决于接触点的微滑状态，视觉被手掌遮挡且频率不足；触觉提供接触力与滑移信息，才能闭环修正手指动作。

2. 域随机化在这类任务里解决什么问题？

参考答案：弥合仿真与实机的参数差距——随机化摩擦系数、质量、传感噪声等，迫使策略学得鲁棒，避免过拟合仿真环境而过拟合失败于真实物体。

## 延伸阅读

- dexterous-hand
- tactile-sensor
- force-control
- dof
