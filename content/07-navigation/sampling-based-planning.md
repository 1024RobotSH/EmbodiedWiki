---
id: sampling-based-planning
title: 采样式路径规划
english: Sampling-Based Planning
abbreviation: ''
category: navigation
type: algorithm
difficulty: intermediate
summary: 通过随机采样状态空间并连接无碰撞路径来寻找可行解，RRT、RRT* 与 PRM 适合高维空间与复杂约束下的运动规划。
keywords:
  - RRT
  - PRM
  - 采样规划
  - 高维空间
related:
  - path-search
  - trajectory-planning
  - obstacle-avoidance
  - whole-body-control
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'Planning Algorithms'
    url: 'https://lavalle.pl/planning/'
    publisher: Cambridge University Press
    year: 2006
  - title: 'Probabilistic Robotics'
    url: 'https://mitpress.mit.edu/9780262201629/probabilistic-robotics/'
    publisher: MIT Press
    year: 2005
---
## 一句话认识

采样式路径规划，就是**不靠网格枚举，靠随机撒点摸索出一条能走的路**：在关节空间里随机采样并连成树或路图，避开障碍从起点长到终点。

## 通俗解释

栅格搜索在高维关节空间会维度爆炸：七轴机械臂每个关节切 20 份就是百亿格。采样式方法不枚举全部空间，而是随机采样并检查碰撞：**RRT** 从起点长一棵树，每次朝随机采样点扩展一步，很快能找到可行路径但不保证最优；**RRT*** 通过重连接逐渐优化路径长度；**PRM** 先离线建一张无碰撞路图，查询时再搜路，适合多次规划。**概率完备**意味着采样足够多就有解时必然找到，但单次不保证成功与最优。

## 生活中的例子

你在地图上从家走到公司，不会把每条小路都走一遍；先凭经验抓几个关键路口连成路线，再验证通不通。RRT 就像不断随机挑路口并把它们连起来，直到拼出一条到终点的路。

## 进阶

### 核心原理

采样规划在连续状态空间随机采样并做碰撞检测，构建搜索树或路图，RRT 单查询、PRM 多查询、RRT* 渐近最优。

- RRT 扩展方式简单、收敛快，但路径折线多且非最优。
- RRT* 通过选择邻近父节点与重连优化路径代价，采样越多越接近最优。
- PRM 分学习与查询两阶段，适合同一环境多次规划的场景。

### 机器人中的应用

机械臂避障抓取与双臂协调常用 RRT 类方法在关节空间规划；移动机器人在高维构型空间或带拖挂约束时用采样规划；人形机器人全身运动规划也依赖它。工程坑包括碰撞检测太慢成为瓶颈、采样范围与步长设不当导致树乱长、以及输出路径折线需后处理平滑才能给控制器跟踪。实际系统常用捷径化与样条平滑。

在真实项目里评估采样式路径规划是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

对初学者来说，更稳妥的路径是先弄清RRT与PRM各自解决哪一段问题，再回到具体任务里对照：输入是什么、输出是什么、失败时会出现什么现象。把这条链子理顺之后，再看公式和实现细节，理解会牢靠得多。

> **易错点：** 把 RRT 路径直接交给控制器。折线在拐点处速度突变，机器人会抖甚至超调，必须平滑并做时间参数化。

### 容易混淆的概念

- 采样式规划：随机采样状态空间构建树或路图，概率完备但不保证最优。
- 网格搜索：在离散栅格上穷举或启发式搜索，完备但受维度灾难限制。

### 自测题

1. 为什么高维机械臂规划少用栅格搜索？

   **参考答案：状态空间随自由度指数增长，栅格数量爆炸，存储与搜索都不可行。**

2. RRT 与 RRT* 的核心差别是什么？

   **参考答案：RRT\* 增加邻域父节点选择与重连优化，采样趋于无穷时路径代价收敛到最优，而 RRT 只求可行。**

## 延伸阅读

- path-search
- trajectory-planning
- obstacle-avoidance
- whole-body-control
