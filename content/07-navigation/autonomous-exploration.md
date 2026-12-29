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

推开门，屋里没有地图。自主探索（Autonomous Exploration）干的就是这件事：翻开一块、看一眼、决定下一块去哪，**直到没有新地方可翻**。

## 通俗解释

你把巡检小车放进一栋空楼，车上一台激光雷达，手里一张占据栅格地图（Occupancy Grid）。格子分三种：空、占、不知道。走过的是白的，撞到的是黑的，剩下的全是灰的。

灰格子就是"不知道"。

导航要先有图。可惜图是走出来的。传感器只看得到眼前一圈，十几米外的走廊尽头什么都没有。没人给它划路线，它得自己找下一个值得去的格子。

一九九七年有人给了个很省事的办法，叫前沿法（Frontier-based Exploration）。规则就一句。紧挨着未知区域的自由格子，叫前沿（Frontier）。每轮挑一个到得了、代价又低的前沿，用路径搜索走过去。边走边跑同步定位与建图（Simultaneous Localization and Mapping，SLAM），旧前沿被吃掉，新前沿在更远处冒出来。

什么时候停？没有前沿了就收工。工程上更常见的做法是设个门槛，探到 95% 左右的可通行面积就停，剩下那点缝隙不值得再跑一趟。

挑哪个前沿，才是重头戏。最近的未必划算。信息增益法会先估每个候选点能新探出多大面积，拿收益除以路程，选性价比最高的那个。

## 生活中的例子

第一次进没开灯的仓库摸底，你会先往"走廊尽头、前面看不清"的地方走。探一步，亮一格。若只挑最近的角落跑，很容易在原地绕半天；顺手挑"一趟能照亮最多新区域"的位置，才是老手的路线——这正是前沿法和信息增益法的区别。

边界也在这儿。人靠手电和记忆，能记住哪扇门后面还是黑的、为什么黑；机器人只认地图上那几个灰格子，格子被膨胀层盖住，它也就当没路。

## 进阶

### 核心原理

评分怎么算？信息增益除以到达代价：

$$
f^{*} = \arg\max_f \frac{\mathrm{IG}(f)}{c(s, f)}
$$

其中 $\mathrm{IG}(f)$ 估计到达 $f$ 之后传感器能新覆盖多少自由格。$c(s,f)$ 是路径代价，从当前位置出发算起。一个看收益，一个看花费。

换个更一般的写法。它的名字叫下一最佳视角（Next Best View Planning，NBVP），在动作收益和代价之间取权衡：

$$
a^{*} = \arg\max_a \left[\, \eta \left( H(m) - H(m \mid a) \right) - \lambda c(a) \,\right]
$$

$H(m)$ 是地图的不确定性熵。熵越小，这张图越确定。括号里那项，就是走这一步能消掉多少不确定性。

> **易错点：** 前沿检测不做最小尺寸和高度过滤，会把传感器噪声造成的假未知区当成前沿，机器人在墙缝前抖个不停；代价地图的膨胀层也会吞掉窄门处的真实前沿，门口明明过得去，它却说没路。

### 机器人中的应用

ROS 里有现成的包，explore_lite、frontier_explorations。不用自己写。配上 slam_toolbox 和代价地图，二维前沿法在室内巡检小车上基本够用。

三维场景另说。四旋翼进楼宇、进洞穴，常用基于采样的做法：在自由空间撒一批候选视角点，按信息增益排序，代表工作是 FETEX 和 PE2P 这一类。

多机器人就分地盘。前沿按区域切给不同机体，靠通信协调，免得两台车抢同一片未知区。

### 容易混淆的概念

- **探索 vs 覆盖规划**：探索的目标是尽快把全图建出来，允许路过而不细查；覆盖要求轨迹扫过每一个格子，扫地机走的是这条路。两者挑目标的标准完全不同。
- **前沿 vs 障碍边界**：前沿是自由区与**未知区**的交界；障碍边界是自由区与**已知禁区**的交界。后者不用探，绕着走就行。

### 自测题

1. 为什么"总是去最近的前沿"在大型环境里效率不高？

参考答案：最近的前沿往往贴着已探区，信息增益小，机器人挤在同一片区域一小步一小步扩张；按增益除以代价评分，资源才会投向能打开大片未知区的位置。

2. 自主探索与 SLAM 是什么关系？

参考答案：一路是"已经知道什么"，一路是"接下来去哪知道更多"。SLAM 给实时地图，探索据此挑前沿；探索要动，又得靠定位和路径搜索。

## 延伸阅读

- slam
- mapping
- costmap
- path-search
