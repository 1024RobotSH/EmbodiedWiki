---
id: rclcpp-rclpy
title: ROS 2 客户端库
english: 'ROS 2 Client Libraries: rclcpp and rclpy'
abbreviation: ''
category: robot-development
type: technology
difficulty: intermediate
summary: ROS 2 面向 C++ 与 Python 的官方编程接口，封装节点、话题、服务、动作与执行器，是编写机器人功能包的基础。
keywords:
  - rclcpp
  - rclpy
  - 执行器
  - 回调组
related:
  - ros2
  - dds
  - realtime-tuning
  - edge-deployment
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'ROS 2 Documentation: about ROS 2 Concepts'
    url: 'https://docs.ros.org/en/rolling/Concepts/Basic/Concepts-About-ROS2.html'
    publisher: Open Robotics
    year: 2024
  - title: 'rclcpp: ROS Client Library for C++'
    url: 'https://github.com/ros2/rclcpp'
    publisher: Open Robotics
    year: 2024
---
## 一句话认识

ROS 2 客户端库（rclcpp 与 rclpy）就是写机器人程序的**标准工具箱**：C++ 版追求性能与实时，Python 版追求开发速度与原型验证。

## 通俗解释

**你要写一个节点订阅相机、算完再发控制指令**。**底层通信用的是 DDS，但要你自己处理序列化、线程、发现、超时，代码量惊人**。客户端库把这些都包好：声明一个节点、建一个订阅和发布者、挂一个回调，剩下的它来管。C++ 版 rclcpp 用于对延迟敏感的控制与驱动，Python 版 rclpy 用于算法实验、脚本与快速验证。两者接口语义一致，可以互通。

## 生活中的例子

就像同一家公司的两套办公系统：一套是专业版，表格再大也不卡，适合财务每天跑；另一套是轻量版，拖拖拽拽就能做，适合市场部临时统计。数据是同一份，谁都能接着用。

## 进阶

### 核心原理

客户端库建立节点与执行器模型：节点承载发布者、订阅者、服务、定时器与参数接口，执行器负责把就绪的回调派发到线程执行。回调组决定哪些回调可以并发、哪些必须串行，从而控制资源竞争。消息在编译期生成类型支持，序列化交给中间件。

- **执行器决定并发行为**：单线程执行器串行处理所有回调，多线程执行器配合互斥或回调组才能真并行。
- **回调组控制重入**：把共享状态的订阅放进互斥组，防止两个回调同时改写同一份数据；互斥组内的回调不会并发。
- **QoS 是契约**：发布与订阅需在可靠性、历史深度、持久性上兼容，否则建立不了连接且不报错。

### 机器人中的应用

C++ 客户端库用于电机驱动、实时控制器与高频状态发布，Python 客户端库用于数据采集脚本、标定工具与算法验证。工程上常把多个节点放进同一进程做组件化以降低进程间拷贝开销，并通过组合节点把感知与控制的通信延迟压到亚毫秒级。

在真实项目里评估ROS 2 客户端库是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

> **易错点：** 在多线程执行器里给所有回调都设成可重入组，结果同一份地图被两个回调同时读写，偶发崩溃且极难复现。共享状态必须配锁或放进互斥组。

### 容易混淆的概念

- 中间件 DDS：负责报文发现与传输的底层，客户端库是构建在它之上的编程接口。
- ROS 1 客户端库：roscpp 与 rospy 基于自定义传输与主节点模型，没有执行器与 QoS 概念。

### 自测题

1. rclcpp 和 rclpy 该如何选择？

   **参考答案：对延迟、频率与内存敏感的驱动和控制用 rclcpp；算法原型、数据脚本与工具链用 rclpy，二者通过同一套中间件互通。**

2. 回调组在实际工程中解决什么问题？

   **参考答案：它声明回调之间能否并发执行，防止共享数据被多个线程同时改写，也是在多核上提升吞吐的前提。**

## 延伸阅读

- ros2
- dds
- realtime-tuning
- edge-deployment
