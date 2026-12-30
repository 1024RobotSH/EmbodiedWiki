---
id: launch-lifecycle
title: Launch 与节点生命周期
english: Launch Files and Managed Node Lifecycle
abbreviation: ''
category: robot-development
type: framework
difficulty: beginner
summary: 用声明式脚本一次拉起整个机器人系统的多节点、参数与命名空间，并通过生命周期状态机管理节点启动与切换顺序。
keywords:
  - ROS 2 Launch
  - 节点生命周期
  - 参数
  - 命名空间
related:
  - ros2
  - tf
  - ros2-control
  - behavior-tree
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'ROS 2 Documentation: Launch System'
    url: 'https://docs.ros.org/en/rolling/How-to-Guides/Launch-file-different-formats.html'
    publisher: Open Robotics
    year: 2024
  - title: 'ROS 2 Documentation: Composing Multiple Nodes in a Single Process'
    url: 'https://docs.ros.org/en/rolling/Concepts/Intermediate/About-Composition.html'
    publisher: Open Robotics
    year: 2024
---
## 一句话认识

Launch 是一份**一键启动清单**，负责把十几个节点、参数、重映射和命名空间在同一时刻配齐；节点生命周期则规定每个节点按「未配置、已配置、已激活、已终止」的顺序上岗。

## 通俗解释

一个移动机器人要同时跑驱动、定位、导航、感知、控制十几个程序，每个都带一堆参数，还得分清哪个是仿真环境哪个是真机。手动开十几个终端既慢又容易漏。Launch 把这些写成一份可传参的脚本，一条命令全部拉起。但光起来还不够：控制节点不能抢在驱动之前发指令。生命周期节点提供了**受控的启停顺序**，由协调者逐个推进到激活态。

## 生活中的例子

就像演出开场前的舞台监督：先让灯光（传感器驱动）就位，再让音响（状态估计）就位，最后请演员（控制器）登台。**谁没准备好，演出就不开始**。中途有人掉线，监督可以只把那一块暂停，而不是全场停电。

## 进阶

### 核心原理

Launch 用 Python、XML 或 YAML 描述节点列表、参数文件、命名空间、重映射与条件判断，支持通配符展开与嵌套包含。生命周期节点则实现一套标准状态转移接口：未配置→配置→激活→停用→清理→销毁，只有按接口调用才会改变状态。

- **命名空间做隔离**：同一套代码通过不同命名空间跑两台机器人或仿真与真机并存，话题名前缀自动区分。
- **参数文件外置**：把增益、标定值、话题名从代码里挪到 YAML，调参不用重新编译。
- **就绪顺序要显式编排**：用生命周期管理器或事件处理器等待上电完成、标定完成再激活下游，避免启动瞬间报大量虚假错误。

### 机器人中的应用

典型的机器人启动脚本会同时启动底盘驱动、雷达、IMU、里程计、定位、导航、机械臂控制与可视化，并通过参数文件切分仿真与实车两套配置。带机械臂的系统常用生命周期管理器统一完成上电初始化、使能伺服与启动轨迹控制，发生急停时能整体回退到安全态。

> **易错点：** 把所有节点都设成随启动自动激活，结果控制器在传感器还没出数据时就开始积分，出现启动即飞车或持续报警。关键节点应受控启动。

### 容易混淆的概念

- 系统守护进程：操作系统层面的进程管理，只保证进程活着，不关心业务状态与依赖顺序。
- 容器编排：面向服务的部署与扩缩容调度，粒度是容器，不具备机器人领域的状态接口语义。

### 自测题

1. 为什么需要生命周期节点而不只是普通节点？

   **参考答案：普通节点一启动就开始工作，无法等待依赖就绪；生命周期节点可以被显式推进和暂停，从而编排启动顺序并支持安全回退。**

2. 命名空间在什么场景下最有用？

   **参考答案：同一套程序需要多实例运行，例如仿真与真机同时在线，或一台主机上模拟多机器人，用前缀隔离话题和服务避免冲突。**

## 延伸阅读

- ros2
- tf
- ros2-control
- behavior-tree
