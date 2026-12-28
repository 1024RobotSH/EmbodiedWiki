---
id: teleoperation
title: 遥操作
english: Teleoperation
abbreviation: ''
category: mechanics
type: technology
difficulty: beginner
summary: 人在远处实时操控机器人同步复现动作，既能替人干危险活，也是采数据的主力方式。
keywords:
  - 遥操作
  - Teleoperation
  - 主从臂
  - 力反馈
  - ALOHA
related:
  - end-effector
  - joint
  - kinematics
  - imitation-learning
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware'
    url: 'https://arxiv.org/abs/2304.13705'
    publisher: RSS
    year: 2023
  - title: 'Mobile ALOHA: Learning Bimanual Mobile Manipulation with Low-Cost Whole-Body Teleoperation'
    url: 'https://arxiv.org/abs/2401.02117'
    publisher: CoRL
    year: 2024
---
## 一句话认识

遥操作（Teleoperation）是人在远处操作手柄或主臂，机器人实时**像照镜子一样同步复现**同样的动作。

## 通俗解释

遥操作是一种「**主从**」配合：人这边握着小型主臂、戴数据手套或推手柄，机器人那边的从臂实时跟随。核电站检修、深海作业、达芬奇手术机器人，靠的都是它——让人远离危险，手却伸进现场。

系统读取人侧的关节角或末端位姿，经运动学换算成机器人侧的目标，高频执行。两边结构越相似，换算越简单、延迟越低；加上**力反馈回路**，操作者甚至能摸到屏幕那头物体的软硬。

如今它最重要的新用途是**采集数据**：机器人学习需要成千上万条人类示范，主从臂套件让普通操作员就能持续产出带图像和动作的记录，是当下具身智能模型训练数据的主要来源。

## 生活中的例子

游戏手柄是大家都熟的远程操控：按键，屏幕里的角色跟着动。ALOHA 把它升级成实体版——人握着两个小把手叠衣服、倒水，两条真机械臂全程同步跟随；熟练工录一条三十秒的示范只需几遍，采够五十条就能训出让机器人独立完成任务的策略，这就是「人手教、机器学」的标准流程。

## 进阶

### 核心原理

映射有两种：同型臂用关节空间直映 $\Delta q_s = \Delta q_m$，延迟最低；不同结构则做任务空间重定向，把人手或主臂的末端位姿 $x_m$ 经目标变换 $T$ 交给从臂逆运动学求解：

$$
q_s = \mathrm{IK}\big(T\, x_m\big)
$$

- **性能指标**：末端跟踪误差、系统延迟 $L$、控制频率（ALOHA 类平台约 10–50 Hz）；
- **力反馈稳定性**：双向遥控须满足无源性——回传给操作员的能量不超过其输入能量，否则出现振荡「烫手」。

> **易错点：** 遥操作不等于模仿学习。遥操作只是「人在环」执行与采数手段；训好的策略是自主运行的，且示范数据分布与机器人独立执行时的分布有偏差（复合误差），需要算法弥补。

### 机器人中的应用

经典场景是高危与亚毫米级作业：核设施排障、手术机器人、月面巡视。研究界用它造数据：ALOHA 双臂主从平台约两万美元采集了八百余条示范，支撑开罐头、插电池等精细任务；Mobile ALOHA 加移动底盘实现整车遥操作；灵巧手配手套、VR 加全身重定向，正成为人形机器人全身数据采集的主力。

### 容易混淆的概念

- **遥操作 vs 示教回放**：示教回放记录若干路点后离线重放、无法应变；遥操作全程人在环、实时响应突发。
- **遥操作 vs 自主策略**：自主模式下算法自己看传感、做决定；遥操作里「大脑」是人，机器人只负责跟随。

### 自测题

1. 为什么主从同结构的臂特别适合采集示范数据？

参考答案：关节直映使延迟低、换算简单，示范动作平滑且与机器人自身运动能力分布接近，后续行为克隆学起来更容易。

2. 加入力反馈后操作员获得什么能力？

参考答案：不用盯着看就能「感到」接触力，可即时调整握力与按压幅度，减少捏碎易碎品、推飞物体这类接触类失败。

## 延伸阅读

- end-effector
- joint
- kinematics
- imitation-learning
