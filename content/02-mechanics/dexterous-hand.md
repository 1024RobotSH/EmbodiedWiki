---
id: dexterous-hand
title: 灵巧手
english: Dexterous Hand
abbreviation: ''
category: mechanics
type: hardware
difficulty: intermediate
summary: 拥有多个主动关节的仿人机器人手，能抓、能捏，还能在掌心里调整物体。
keywords:
  - 灵巧手
  - Dexterous Hand
  - 欠驱动
  - 腱驱动
  - 多指手
related:
  - end-effector
  - dof
  - in-hand-manipulation
  - tactile-sensor
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'Shadow Dexterous Hand Series'
    url: 'https://www.shadowrobot.com/dexterous-hand-series/'
    publisher: Shadow Robot Company
    year: 2024
  - title: 'LEAP Hand: Low-Cost, Efficient, and Anthropomorphic Hand for Robot Learning'
    url: 'https://arxiv.org/abs/2309.06440'
    publisher: RSS
    year: 2023
---
## 一句话认识

灵巧手（Dexterous Hand）是拥有十几到二十几个**主动关节**、能像人手一样捏取和转动物体的机器人之手。

## 通俗解释

工业夹爪只会开合，而灵巧手通常有三到五根手指、十几个自由度：拇指能与其余手指对捏，也能**整掌包住物体**，抓鸡蛋和握锤子用的是同一只手。

驱动方案分两派：腱驱动把电机放在前臂，用绳索像肌腱一样拉手，手掌轻巧接近人手的结构，但建模和维修困难；直驱把小电机塞进关节，简单皮实、控制直接，代价是指节粗重。两派都会配关节位置编码器和指尖触觉，逐指闭环。

人生活的世界和工具都是按人手设计的——门把手、剪刀、钥匙孔都需要手指级的动作。过去一只 Shadow Hand 售价堪比汽车；LEAP 等开源直驱手**把成本压到几百美元**，灵巧手正从实验室奢侈品变成具身智能研究的标配硬件。

## 生活中的例子

食品夹能夹起包子，却剥不了包子皮——夹爪和灵巧手的差距就在这里。人转笔、翻钥匙时手掌从不松开，全靠**指尖不断换位**；灵巧手追求的就是这种「不放手接着调」的能力。OpenAI 曾用 Shadow Hand 单手练转魔方，如今更多低成本手被用来戴手套遥操作、给人形机器人采集示范数据。

## 进阶

### 核心原理

手指各关节角组成 $q \in \mathbb{R}^n$（n 常为 12–24），指尖位姿是它的函数 $x_i = f_i(q_i)$；关节力矩 $\tau$ 与指尖力 $f$ 通过雅可比转置相联系：

$$
\tau = J^{\top}(q)\, f
$$

- **人手基线**：人手约 24 个关节（不含腕）；Shadow Hand 标准版 24 关节、20 个驱动自由度、上百个内置传感器；
- **欠驱动**：电机数少于自由度数，用联动机构让一个电机带动多个关节，靠结构柔顺自动包络物体——省事但难以独立控制；
- **可操作性**：$w = \sqrt{\det(JJ^{\top})}$ 衡量手指在当前姿态发力的灵活程度，趋近 0 表示进入奇异、指关节「僵住」。

> **易错点：** 自由度多不等于灵巧。若传动反驱性差、控制带宽低、没有触觉反馈，多余关节反而成为负担；好不好用取决于「机构—传感—控制」整条链路。

### 机器人中的应用

Shadow Hand 长期是多指操作研究与强化学习基准的默认硬件；LEAP、Allegro 等直驱手因皮实便宜，被大量用于遥操作采数和模仿学习；人形机器人上，灵巧手直接决定「最后一米」的任务泛化能力——能否用人类的工具、开人类的门。

### 容易混淆的概念

- **灵巧手 vs 平行夹爪**：夹爪 1 个自由度、快而可靠、价格低，产线仍是主力；灵巧手多关节独立可控，换取操作能力，牺牲速度与成本。
- **腱驱动 vs 直驱**：前者仿人手、轻但难建模维修；后者结构直接、可靠但手指粗重、活动范围受限。

### 自测题

1. 欠驱动设计在什么和什么之间做折中？

参考答案：在「少电机、轻量化、结构简单」与「每个关节独立可控」之间折中：靠联动机构自动贴合物体外形，但无法精确控制各关节力分配。

2. 为什么缺触觉的灵巧手在精细任务中容易失手？

参考答案：接触与滑移状态不可观测，抓取力只能开环估计，捏碎软物或握不住滑物都无法及时修正；力闭环和手内操作都以触觉信息为前提。

## 延伸阅读

- end-effector
- dof
- in-hand-manipulation
- tactile-sensor
