---
id: behavior-tree
title: 行为树与任务编排
english: Behavior Trees and Task Orchestration
abbreviation: 'BT'
category: robot-development
type: algorithm
difficulty: intermediate
summary: 用树状结构组织机器人任务逻辑的调度方法，通过条件节点、动作节点与控制节点实现可读、可复用、可中断的任务编排。
keywords:
  - 行为树
  - 任务编排
  - 状态机
  - 反应式规划
related:
  - ros2
  - moveit2
  - tamp
  - long-horizon-planning
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'Behavior Trees in Robotics and AI: An Introduction'
    url: 'https://arxiv.org/abs/1709.00084'
    publisher: arXiv
    year: 2018
  - title: 'Towards a Unified Behavior Trees Framework for Robot Control'
    url: 'https://doi.org/10.1109/ICRA.2014.6907631'
    publisher: ICRA
    year: 2014
---
## 一句话认识

行为树（Behavior Tree，BT）是一种把机器人任务拆成**树状决策结构**的编排方法：从根节点出发，按条件不断挑选当下该执行的动作。

## 通俗解释

机器人干活经常不是一条直线：先看门开没开，开了就进，没开先敲门，敲三次还没开就报警。写成 if-else 会变成一团乱麻，写成状态机又会随状态数量爆炸。行为树把这些逻辑画成一棵从左到右执行的树：**条件节点**负责判断，**动作节点**负责干活，**控制节点**决定按顺序做、挑一个做还是全部并行做。每拍从根节点重新走一遍，谁的条件满足就走谁，天然支持**随时打断和重新规划**。

## 生活中的例子

想象一个扫地机器人：根部先问「电量够吗」，够就进入打扫分支，不够就先回充。打扫分支里按顺序执行「去客厅、沿墙扫、回原点」。客厅扫到一半突然检测到卡住，此时一个高优先级的中断节点会立刻把「脱困」动作插进来，脱困完成后再回到原来的清扫进度。整个过程不用改状态表，只调整树枝。

## 进阶

### 核心原理

行为树由四种基本节点构成：叶子节点（动作 Action、条件 Condition）、控制节点（顺序 Sequence、选择 Fallback、并行 Parallel）与装饰节点（重试、取反、超时）。执行时采用**带记忆的滴答（tick）**机制：控制节点从左到右依次唤醒子节点，Sequence 遇到失败即返回失败，Fallback 遇到成功即返回成功。

- **Sequence 是逻辑与**：子节点依次执行，全部成功才成功，任一失败立刻返回失败。
- **Fallback 是逻辑或**：子节点依次尝试，任一成功即成功，全部失败才失败，常用来做「备选方案链」。
- **状态需要显式管理**：行为树本身无状态，运行中状态由黑板（Blackboard）传递，异步动作节点要自己维护运行态。

### 机器人中的应用

工业移动机器人与机械臂流水线普遍用行为树做任务调度：Nav2 的导航行为树、MoveIt Task Constructor 的抓取流程、以及家庭服务机器人的长任务编排。相比状态机，行为树新增一个动作只需加一片叶子，改动局部且容易做单元测试，也便于可视化调试工具实时高亮当前执行分支。

> **易错点：** 把业务逻辑写进动作节点内部，导致节点又判断又执行，无法被装饰节点重试或并行调度。动作节点应只做一件事，判断交给条件节点。

### 容易混淆的概念

- 有限状态机：用状态与转移描述逻辑，状态多时转移边呈平方级膨胀，修改易牵一发动全身。
- 任务规划器：从目标反推动作序列的搜索算法，行为树只负责按既定结构调度，本身不做搜索。

### 自测题

1. 为什么行为树比状态机更适合长期演化的机器人任务？

   **参考答案：因为它的逻辑按树形局部组合，增加或修改一个行为只影响对应子树，不必处理跨越全部状态的转移边。**

2. Sequence 和 Fallback 的本质区别是什么？

   **参考答案：Sequence 要求子节点全部成功（逻辑与），Fallback 只要有一个子节点成功就返回成功（逻辑或）。**

## 延伸阅读

- ros2
- moveit2
- tamp
- long-horizon-planning
