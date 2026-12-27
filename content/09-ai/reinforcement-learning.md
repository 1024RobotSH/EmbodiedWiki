---
id: reinforcement-learning
title: 强化学习
english: Reinforcement Learning
abbreviation: RL
category: ai
type: basic-concept
difficulty: beginner
summary: 智能体通过与环境交互、根据奖励反馈不断试错来学习最优行为策略的机器学习范式。
keywords:
  - 强化学习
  - RL
  - 奖励
  - 试错
related:
  - sim2real
  - imitation-learning
  - machine-learning
status: published
updatedAt: '2026-12-27'
sources:
  - title: 'Reinforcement Learning: A Survey'
    url: 'https://doi.org/10.1613/jair.301'
    publisher: Journal of Artificial Intelligence Research
    year: 1996
---
## 一句话认识

强化学习（Reinforcement Learning，RL）是智能体通过**与环境交互、依据奖励反馈试错**来学习最优行为策略的方法。

## 通俗解释

不像 supervised 学习有标准答案，强化学习只告诉智能体「做得好给奖励、做砸了给惩罚」，它必须自己探索什么动作在长远看更划算。

## 生活中的例子

训练小狗做动作：完成动作给零食，做错不给，逐步形成稳定行为——这是强化学习「奖励驱动」的直观类比，但算法依靠的是策略与价值函数的数学更新。

## 核心原理

> **现实挑战：** 样本效率低、真实机器人试错成本高，因此常在仿真中训练再结合 **Sim2Real** 迁移。

## 机器人中的应用

用于四足机器人步态学习、机械臂抓取策略、无人机特技飞行等；配合**域随机化**提升策略对现实差异的鲁棒性。

## 容易混淆的概念

- **模仿学习**：从示范数据中直接学策略，不依赖奖励设计。
- **监督学习**：学习输入到标注输出的映射，不涉及长期回报。

## 延伸阅读

- sim2real
- imitation-learning
- machine-learning
