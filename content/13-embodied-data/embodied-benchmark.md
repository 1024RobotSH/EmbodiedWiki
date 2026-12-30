---
id: embodied-benchmark
title: 具身评测基准
english: Embodied Benchmarks
abbreviation: ''
category: embodied-data
type: framework
difficulty: intermediate
summary: 用统一的任务集合、初始条件与评分规则比较不同机器人策略的性能，例如 LIBERO、CALVIN 与 SIMPLER，是判断方法是否真的变强的公共标尺。
keywords:
  - LIBERO
  - CALVIN
  - SIMPLER
  - 评测基准
related:
  - real-world-eval
  - vla
  - imitation-learning
  - sim2real
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'LIBERO: Benchmarking Knowledge Transfer for Lifelong Robot Learning'
    url: 'https://arxiv.org/abs/2306.03310'
    publisher: NeurIPS
    year: 2023
  - title: 'CALVIN: A Benchmark for Language-Conditioned Policy Learning for Long-Horizon Robot Manipulation Tasks'
    url: 'https://arxiv.org/abs/2112.03227'
    publisher: IEEE RA-L
    year: 2021
  - title: 'Evaluating Real-World Robot Manipulation Policies in Simulation'
    url: 'https://arxiv.org/abs/2405.05941'
    publisher: CoRL
    year: 2024
---
## 一句话认识

具身评测基准，就是**给机器人策略准备的统一考卷**：固定任务、固定初始条件、固定评分标准，让不同团队的方法能在同一把尺子下比高低。

## 通俗解释

你说自己的抓取策略成功率 95%，别人说是 88%，谁的更好？没法比——物体不同、桌面不同、成功标准也不同。基准测试把任务集固定下来：同样 10 个任务、同样 20 种初始摆位、同样判定成功的条件，大家跑同一套题。

和图像分类的固定数据集不同，机器人评测还要跑**交互过程**。同一个任务，初始物体位置稍微偏一点，难度就变了。所以基准会规定**初始状态采样范围、最大步数**、允许的重试次数，以及成功判定的客观规则。

现在的基准分两派：纯仿真基准，如 LIBERO、CALVIN，跑得快、可复现；仿真加真实对齐的基准，如 SIMPLER，试图让**仿真分数能预测真机表现**。

## 生活中的例子

高考之所以能比较不同省份的学生，不是因为题目完美，而是因为考纲、题型、评分标准统一。具身评测基准就是机器人的「统考」：题目未必覆盖所有真实场景，但至少让分数有意义，让进步能被看见。

## 进阶

### 核心原理

一个基准通常定义四样东西：任务集合、环境与初始状态分布、评估协议、评价指标。

- **任务集合**：按能力维度划分，例如 LIBERO 把任务分成空间、物体、目标、长程四类，专门测知识迁移。
- **初始分布**：每个任务随机采样的物体位姿范围，决定难度上下限。
- **评估协议**：每条任务跑多少回合、最大步数、是否允许人工重置。
- **指标**：成功率是基础，长程任务常用平均完成子任务数，例如 CALVIN 用连续完成 5 个指令的平均数量衡量。

基准的价值在于**可复现**，所以版本、随机种子、仿真器版本都要写清楚。换一个物理引擎版本，接触求解差异就可能让分数上下浮动几个点。

### 机器人中的应用

论文里常见的组合是：仿真基准上刷分，再挑少量任务上真机验证。比如在 LIBERO 上比较不同微调方法，在 CALVIN 上测长程语言指令跟随，再用 SIMPLER 的仿真环境复现真机实验。

工程上的坑不少。**过拟合基准**：在基准上反复调参，分数涨了但换任务就掉；**评测协议不一致**：有的跑 10 次取平均，有的只跑 3 次挑最好；**真机与仿真差距**：仿真分高不代表真机能用，SIMPLER 这类工作就是专门研究两者相关性。

> **易错点：** 只报一个总分。不同任务类别难度差异大，分项结果才能看出方法到底强在哪、弱在哪。

### 容易混淆的概念

- **评测基准**：固定任务与协议，服务于横向比较。
- **数据集**：提供训练或测试用的样本，不规定怎么评分。
- **竞赛**：在基准之上加排名与时间限制，强调同一时期的方法对比。

### 自测题

1. 为什么机器人基准要固定初始状态分布？

   **参考答案：初始位置变化直接改变任务难度，不固定就无法公平比较，也不可复现。**

2. 仿真基准分数高，能否直接推断真机表现好？

   **参考答案：不能，存在现实差距，需要真机验证或用 SIMPLER 这类对齐方法评估相关性。**

## 延伸阅读

- real-world-eval
- vla
- imitation-learning
- sim2real
