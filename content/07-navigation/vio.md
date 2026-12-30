---
id: vio
title: 视觉惯性里程计 VIO
english: Visual-Inertial Odometry
abbreviation: ''
category: navigation
type: algorithm
difficulty: advanced
summary: 融合相机视觉特征与 IMU 高频惯性测量估计机器人运动轨迹，兼具视觉定位精度与惯性快速响应能力。
keywords:
  - VIO
  - 视觉惯性
  - IMU预积分
  - 状态估计
related:
  - slam
  - odometry
  - imu
  - time-synchronization
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'VINS-Mono: A Robust and Versatile Monocular Visual-Inertial State Estimator'
    url: 'https://arxiv.org/abs/1708.03852'
    publisher: IEEE TRO
    year: 2017
  - title: 'ORB-SLAM3: An Accurate Open-Source Library for Visual, Visual-Inertial and Multi-Map SLAM'
    url: 'https://arxiv.org/abs/2007.11898'
    publisher: IEEE TRO
    year: 2021
---
## 一句话认识

视觉惯性里程计 VIO，就是**让相机和 IMU 互相搭把手算运动**：相机看画面估计怎么动，IMU 高频测加速度与角速度，两者融合，短时间不飘、长时间不散。

## 通俗解释

单目视觉里程计有尺度不确定、纹理缺失或运动模糊时容易丢；IMU 积分几十毫秒很准，时间一长零偏漂移就发散。VIO 把两者耦合：**IMU 做高频运动预测与预积分**，相机帧给视觉观测与尺度约束，用滑动窗口优化状态，同时在线估计 IMU 零偏。这样即使画面短暂被遮挡，系统还能靠惯性撑住；长时间运行由视觉把漂移拉回来。需要高精度时间同步与外参标定，**差几毫秒在快速旋转时误差很大**。

## 生活中的例子

你闭眼几秒钟还能感知自己转了多大角度，这是内耳前庭的惯性感；睁眼后看周围环境纠正方向。VIO 就是给机器人装一套眼睛加前庭，在视觉退化时靠惯性顶住，在惯性漂移时靠视觉拉回。

## 进阶

### 核心原理

VIO 紧耦合视觉重投影误差与 IMU 预积分误差，联合优化位姿、速度、零偏与特征点深度，输出尺度一致轨迹。

- IMU 预积分把两帧间高频惯性积分压缩成相对约束，避免重复积分。
- 视觉提供尺度与长期约束，IMU 提供高频响应与短时遮挡时的连续性。
- 时间偏移、外参误差与零偏估计不准是主要误差源，需在线标定。

### 机器人中的应用

无人机、AR 眼镜与移动机器人常用 VIO 做低延迟位姿跟踪，作为 SLAM 前端；四足机器人在颠簸地面用 VIO 加腿式里程计估计运动。工程坑包括相机与 IMU 不同步、卷帘快门畸变未补偿、纯旋转或弱纹理环境退化、以及 IMU 饱和与振动耦合噪声。落地前要做相机 IMU 时间外参标定并在目标场景测试漂移。

在真实项目里评估视觉惯性里程计 VIO是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

对初学者来说，更稳妥的路径是先弄清VIO与视觉惯性各自解决哪一段问题，再回到具体任务里对照：输入是什么、输出是什么、失败时会出现什么现象。把这条链子理顺之后，再看公式和实现细节，理解会牢靠得多。

> **易错点：** 把 IMU 原始积分与视觉位置简单平均。频率与误差特性完全不同，硬平均既拖慢响应又拉不齐精度，应在滤波器或优化里按不确定度融合。

### 容易混淆的概念

- 视觉惯性里程计：融合视觉与 IMU 估计相对运动，不建全局地图。
- 视觉惯性 SLAM：在里程计基础上加入回环检测与全局地图优化。

### 自测题

1. VIO 为什么需要估计 IMU 零偏？

   **参考答案：零偏随时间与温度缓慢变化，积分后会带来速度与位置漂移，不估计就难以长时间保持精度。**

2. 视觉退化时 VIO 如何维持位姿？

   **参考答案：IMU 预积分提供短时连续运动约束，系统在视觉恢复前依靠惯性推算并维持轨迹连续。**

## 延伸阅读

- slam
- odometry
- imu
- time-synchronization
