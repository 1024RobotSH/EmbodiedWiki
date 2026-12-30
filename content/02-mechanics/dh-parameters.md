---
id: dh-parameters
title: DH 参数法
english: Denavit-Hartenberg Parameters
abbreviation: ''
category: mechanics
type: algorithm
difficulty: beginner
summary: 用四个参数描述相邻连杆坐标系关系的经典建模方法，使串联机械臂的正运动学可以按统一规则递推。
keywords:
  - DH参数
  - 正运动学
  - 连杆坐标系
  - 机械臂建模
related:
  - kinematics
  - homogeneous-transform
  - link
  - urdf
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'A kinematic notation for lower-pair mechanisms based on matrices'
    url: 'https://doi.org/10.1115/1.3671081'
    publisher: Journal of Applied Mechanics
    year: 1955
  - title: 'Modern Robotics: Mechanics, Planning, and Control'
    url: 'http://hades.mech.northwestern.edu/index.php/Modern_Robotics'
    publisher: Cambridge University Press
    year: 2017
---
## 一句话认识

DH 参数法，就是**给每个关节配一套固定坐标系，再用四个数说清相邻关节怎么连**，整条机械臂的正运动学就能照公式一路乘过去。

## 通俗解释

机械臂由一串连杆组成，每段连杆和关节的相对位置都不一样。DH 约定把坐标系原点放在关节轴线上，让 z 轴沿关节轴、x 轴沿公垂线，于是相邻两段的关系只需四个数：**连杆长度、扭角、关节偏置、关节角**。按顺序把四个齐次变换矩阵相乘，就得到末端位姿。**标准 DH 与改进 DH** 的坐标系定义差一位，换公式前一定要看清用哪一种。

## 生活中的例子

你照着说明书拼乐高机械臂，每节多长、转轴朝哪、装的时候有没有偏移，全写在图里。DH 参数就是这份标准化图纸，换一台机械臂只要换四个数字表，正运动学代码不用重写。

## 进阶

### 核心原理

DH 通过约定坐标系轴线的几何关系，把相邻连杆变换分解为绕 z 转、沿 z 移、沿 x 移、绕 x 转四个基本变换的乘积。

- 四个参数中关节角对旋转关节是变量，对移动关节则是关节偏置为变量。
- 标准 DH 先绕 z 再沿 x，改进 DH 先沿 x 再绕 z，混用会整体错位。
- DH 只精确描述串联开链，并联机构与带偏置腕需扩展表示。

### 机器人中的应用

正运动学、雅可比计算与逆解初值都从 DH 表出发；URDF 描述机器人时也需与 DH 几何保持一致，方便仿真与实机对照。工程坑包括轴线定义方向反了导致关节正方向与预期相反、公垂线选取不唯一时参数表不唯一、以及把关节零位偏移漏写。建模后拿几组实际关节角测末端位置，能快速校验参数表。

在真实项目里评估DH 参数法是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

对初学者来说，更稳妥的路径是先弄清DH参数与正运动学各自解决哪一段问题，再回到具体任务里对照：输入是什么、输出是什么、失败时会出现什么现象。把这条链子理顺之后，再看公式和实现细节，理解会牢靠得多。

需要注意的是，DH 参数法的选型没有放之四海而皆准的答案：任务节奏、硬件预算、团队熟悉程度与安全要求不同，结论就会不同。把约束条件写清楚，再比较两三个候选方案的实际代价，往往比争论哪种技术更先进更有价值。

> **易错点：** 拿标准 DH 的公式代改进 DH 的参数表，连杆偏移全错，末端位姿怎么算都不对。

### 容易混淆的概念

- DH 参数：用四个几何参数描述相邻连杆关系的约定方法。
- URDF：用 XML 描述机器人连杆、关节与碰撞几何的交换格式，更通用但不限于 DH。

### 自测题

1. 为什么 DH 只需要四个参数？

   **参考答案：通过把坐标系建在关节轴公垂线上，六个自由度被约束掉两个，剩下四个参数足够描述。**

2. 标准 DH 与改进 DH 的主要区别？

   **参考答案：坐标系固定方式不同，导致变换顺序与参数含义相差一位，公式与参数表必须配套使用。**

## 延伸阅读

- kinematics
- homogeneous-transform
- link
- urdf
