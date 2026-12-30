---
id: tamp
title: 任务与运动规划 TAMP
english: Task and Motion Planning
abbreviation: ''
category: foundation-models
type: algorithm
difficulty: advanced
summary: 联合离散任务规划与连续运动规划，考虑几何可行性与动作前置条件，生成机器人可执行的长序列操作方案。
keywords:
  - TAMP
  - 任务规划
  - 运动规划
  - 符号与几何
related:
  - grasp-planning
  - trajectory-planning
  - long-horizon-planning
  - sampling-based-planning
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'Do As I Can, Not As I Say: Grounding Language in Robotic Affordances'
    url: 'https://arxiv.org/abs/2204.01691'
    publisher: CoRL
    year: 2022
  - title: 'Planning Algorithms'
    url: 'https://lavalle.pl/planning/'
    publisher: Cambridge University Press
    year: 2006
---
## 一句话认识

任务与运动规划 TAMP，就是**把「先干嘛」和「怎么动」合在一起算**：任务规划排步骤，运动规划检查每一步手能不能真够到、不碰撞，不行就退回换方案。

## 通俗解释

纯符号任务规划只看逻辑前置条件，容易排出物理上做不到的方案，比如把大箱子塞进已满的抽屉。纯运动规划只知道躲障碍，不懂任务顺序。**TAMP** 把两者耦合：高层离散规划器决定动作序列，底层采样运动规划器检查抓取、放置与避障是否几何可行；若失败就把约束反馈给高层，换抓取方式或调整顺序。常见方法有基于采样的 TAMP 与基于大语言模型生成候选序列再验证。**几何可行性检查通常最耗时**，是性能瓶颈。

## 生活中的例子

你整理书架，想着先把大本书放进去，再塞小册子；真要动手时发现大本书会被上层隔板挡住放不进，只能换个角度或者先放别的。TAMP 就是让机器人在规划时提前模拟这些物理可行性，而不是排完步骤才发现做不了。

## 进阶

### 核心原理

TAMP 联合搜索离散动作序列与连续参数，使每一步满足符号前置条件与几何运动可行性，失败时把约束反馈给任务层重规划。

- 符号层处理物体、位置与动作先后关系，几何层处理抓取、路径与碰撞。
- 两层迭代耦合：运动不可行时给任务层反馈约束，避免穷举全部组合。
- 大语言模型可生成候选任务分解，仍需几何验证与安全检查才能执行。

### 机器人中的应用

厨房机器人完成开柜、取物、关柜；装配线把零件从料框取出插入夹具；物流场景先移开障碍再取目标。工程坑包括几何检查太慢导致规划超时、抓取方式单一让可行任务被判失败、以及动态环境使规划结果执行前失效。实际系统会缓存可行抓取、限制规划时间并支持执行中重规划。

在真实项目里评估任务与运动规划 TAMP是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

> **易错点：** 只做符号任务规划不做几何验证。计划逻辑完美，真机执行第一步就发现手够不到或会撞，整个序列作废。

### 容易混淆的概念

- 任务规划：在符号层面决定动作顺序与参数，满足逻辑前置条件。
- 运动规划：在连续几何空间生成无碰撞轨迹，完成给定动作。

### 自测题

1. TAMP 为什么要把任务层与运动层耦合？
参考答案：任务序列的可行性依赖几何条件，运动失败需反馈约束给任务层改序列或参数，避免生成物理不可行计划。

2. 大语言模型在 TAMP 中可以扮演什么角色？
参考答案：根据场景与目标生成候选子任务分解或动作序列，降低符号搜索负担，但仍需几何验证与安全约束。

## 延伸阅读

- grasp-planning
- trajectory-planning
- long-horizon-planning
- sampling-based-planning
