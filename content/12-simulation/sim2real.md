---
id: sim2real
title: 仿真到现实迁移
english: Sim-to-Real Transfer
abbreviation: Sim2Real
category: simulation
type: technology
difficulty: intermediate
summary: 把在仿真环境中学到或验证的策略、模型和能力迁移到真实机器人上的方法与挑战。
keywords:
  - Sim2Real
  - 仿真迁移
  - 现实差距
related:
  - domain-randomization
  - isaac-sim
  - reinforcement-learning
status: published
updatedAt: '2026-12-27'
sources:
  - title: 'Sim-to-Real Transfer of Robotic Control with Dynamics Randomization'
    url: 'https://arxiv.org/abs/1710.06537'
    publisher: arXiv
    year: 2018
  - title: 'Domain Randomization for Transferring Deep Neural Networks from Simulation to the Real World'
    url: 'https://arxiv.org/abs/1703.06907'
    publisher: arXiv
    year: 2017
---
## 一句话认识

仿真到现实迁移（Sim-to-Real Transfer）是把在**仿真环境中学到或验证的策略、模型**迁移到真实机器人上的方法与挑战。

## 通俗解释

在仿真里机器人可以零成本摔一万次，但真实世界存在摩擦、延迟、传感器噪声与建模误差，仿真里表现完美的策略到真机上可能直接失效，Sim2Real 就是缩小这道鸿沟的工程体系。

## 生活中的例子

飞行员先在飞行模拟器中训练再上真机，是「仿真到现实」最直观的类比；但真实机器人的接触力学比飞行更复杂。

## 核心原理

> **常用手段：** **域随机化**、系统辨识、真实数据微调、以及在仿真中加入执行器延迟与噪声。

## 机器人中的应用

在 **Isaac Sim** 或 **MuJoCo** 中大规模并行训练四足步态与抓取策略，再通过域随机化与少量真机数据微调部署到实体机器人。

## 容易混淆的概念

- **域随机化**：训练时主动随机化仿真参数，提升策略鲁棒性。
- **数字孪生**：强调与物理实体实时同步的数字模型，侧重点不同。

## 延伸阅读

- domain-randomization
- isaac-sim
- reinforcement-learning
