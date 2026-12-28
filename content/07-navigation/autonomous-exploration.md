---
id: autonomous-exploration
title: 自主探索
english: Autonomous Exploration
abbreviation: ''
category: navigation
type: algorithm
difficulty: intermediate
summary: 机器人在未知环境里自己决定去哪能最快摸清地图，经典做法是反复寻找并前往已知与未知区域的前沿。
keywords:
  - 自主探索
  - Autonomous Exploration
  - 前沿法
  - Frontier
  - 信息增益
related:
  - slam
  - mapping
  - costmap
  - path-search
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'A frontier-based approach for autonomous exploration'
    url: 'https://doi.org/10.1109/CIRA.1997.613851'
    publisher: IEEE CIRA
    year: 1997
  - title: 'Autonomous Multi-Robot Exploration Strategies for 3D Environments with Fire Detection Capabilities'
    url: 'https://arxiv.org/abs/2411.15953'
    publisher: arXiv
    year: 2024
---
## 一句话认识

自主探索是机器人进陌生环境**边建图边决定去哪**：反复找出已知与未知区域的边界（前沿），挑最划算的目标走过去。

## 通俗解释

导航的前提是有一张地图，而探索正是造地图的过程：传感器只能看到眼前一圈，机器人必须自己规划路线，把未知区域一块块"点亮"。

最经典的思路是一九九七年提出的**前沿法**：在占据栅格地图上，紧挨着未知区域的自由格子叫"前沿"。每轮挑一个能到达、代价又低的前沿，用路径搜索走过去；边走边跑 SLAM 更新地图，旧前沿消失、新前沿冒出来，循环直到没有前沿为止。

改进集中在"挑哪个前沿"：近的未必值，**信息增益法**会估计每个候选点能新探出多少面积，用收益除以路程选性价比最高的。这决定了搜救、新厂房建图能不能**少跑腿多拿信息**。

## 生活中的例子

第一次进没灯的仓库摸底：你会先摸到"已知走廊尽头、前面看不清"的位置，探一步、亮一格，再选下一个模糊角落。若只挑最近的角落跑，可能绕半天；顺手挑"一趟能照亮最多新区域"的位置，才是老手的做法——这正是前沿法与信息增益法的关系。

## 进阶

### 核心原理

候选前沿 $f$ 的常见评分是信息增益与到达代价之比：

$$
f^{*} = \arg\max_f \frac{\mathrm{IG}(f)}{c(s, f)}
$$

其中 $\mathrm{IG}(f)$ 估计到达 $f$ 后传感器能新覆盖的自由格数，$c(s,f)$ 是从当前位置出发的路径代价。更一般的"下一最佳视角"（NBVP）表述为在动作收益与代价间取权衡：

$$
a^{*} = \arg\max_a \left[\, \eta \left( H(m) - H(m \mid a) \right) - \lambda c(a) \,\right]
$$

$H(m)$ 是地图的不确定性熵，括号内即"走这一步能消掉多少不确定性"。

> **易错点：** 前沿检测若不做最小尺寸与高度过滤，会把传感器噪声造成的假未知区当成前沿，机器人在墙缝前来回抖动；地图膨胀层也会吞掉窄门处的真实前沿。

### 机器人中的应用

ROS 生态里 explore_lite、frontier_explorations 把二维前沿法做成了开箱即用包，配合 slam_toolbox 与 costmap 使用，常见于室内巡检小车。三维场景（四旋翼进楼宇、洞穴）则多用基于采样的方法：在自由空间撒候选视角点，按信息增益排序，代表工作如 FETEX 与 PE2P 一类。多机器人任务会把前沿按区域划分给不同机体，用通信协调避免重复探索。

### 容易混淆的概念

- **探索 vs 覆盖规划**：探索目标是尽快建出全图，允许路过而不细查；覆盖（扫地机）要求轨迹扫过每个格子，两者选目标的标准不同。
- **前沿 vs 障碍边界**：前沿是自由区与**未知区**的交界；障碍边界是自由区与**已知禁区**的交界，后者不需要探索。

### 自测题

1. 为什么"总是去最近的前沿"在大型环境里效率不高？

参考答案：最近的前沿往往贴着已探区，信息增益小，机器人会挤在同一片区域反复小步扩张；按增益除以代价评分可把资源投向能打开大片未知区的位置。

2. 自主探索与 SLAM 是什么关系？

参考答案：探索的动作执行依赖定位与路径搜索，而它每走一步又由 SLAM 产出的实时地图驱动前沿更新——SLAM 提供"已经知道什么"，探索决定"接下来去哪知道更多"。

## 延伸阅读

- slam
- mapping
- costmap
- path-search
