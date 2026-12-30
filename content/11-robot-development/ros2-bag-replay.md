---
id: ros2-bag-replay
title: ROS 2 数据记录与回放
english: Rosbag Recording and Replay
abbreviation: 'rosbag2'
category: robot-development
type: technology
difficulty: intermediate
summary: 把机器人在运行中产生的传感器、控制与诊断消息按时间轴写入数据库文件，并能在之后按原时序重放的工具链。
keywords:
  - rosbag2
  - 数据回放
  - 时间同步
  - 离线调试
related:
  - ros2
  - dds
  - time-synchronization
  - demonstration-data
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'ROS 2 Documentation: Recording and Playing Back Data'
    url: 'https://docs.ros.org/en/rolling/Tutorials/Beginner-CLI-Tools/Recording-And-Playing-Back-Files/Recording-And-Playing-Back-Files.html'
    publisher: Open Robotics
    year: 2024
  - title: 'MCAP File Format Specification'
    url: 'https://mcap.dev/spec'
    publisher: Foxglove
    year: 2023
---
## 一句话认识

ROS 2 数据记录与回放（rosbag2）负责给机器人装一个**行车记录仪**：把话题消息连同时间戳录进文件，事后按原来的节奏一模一样地放出来。

## 通俗解释

机器人现场出问题往往转瞬即逝，等你接手时状态早没了。rosbag2 用一条命令就能把相机、雷达、关节状态、控制指令全部录下来，存成数据库或 MCAP 文件。回放时它按消息原本的时间戳重发，算法节点根本不知道对面是真人还是录像，于是你可以**离线反复复现同一个 bug**，也可以拿同一段数据对比新旧两版算法。

## 生活中的例子

**你的抓取算法在客户现场十次里失败一次**。与其蹲在现场等，不如提前开好录制，失败那一瞬的全部传感器数据被存下来。回到工位后回放这段数据，在离线环境里单步加打印，两小时就找到了是深度图某帧时间戳乱序。

## 进阶

### 核心原理

rosbag2 以「话题 + 时间戳 + 序列化消息」的形式存储，底层可插拔存储插件（SQLite3 或 MCAP）。录制时靠订阅所有目标话题，写入元数据文件记录话题类型与 QoS。回放时按时间戳排序发出，支持按倍速、按区间、按话题过滤，也支持把时钟统一发布到 /clock 供节点使用仿真时间。

- **录制看带宽不看磁盘**：全量录多路高帧率图像很容易写下每秒几百兆，通常只录关键话题或降频抽样。
- **QoS 必须匹配**：录制端订阅的可靠性、持久性策略若与发布端不兼容，会出现一条也录不到的情况。
- **回放要管时钟**：节点若写死了系统时间，回放时时间戳会与消息对不上，需统一改用 /clock 并开启 use_sim_time。

### 机器人中的应用

工程中 bag 文件用于离线回归测试、算法对比与事故复盘；也可以作为模仿学习演示数据的原始素材，再经切分清洗转成训练集。团队常把现场录制的 bag 随 bug 单一起上传，形成可复现的故障库，配合 CI 做回放冒烟。

在真实项目里评估ROS 2 数据记录与回放是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

> **易错点：** 回放时忘了开 use_sim_time，节点仍读墙上时钟，导致过滤条件永远不满足、TF 查询全部超时，看起来像算法失效，其实是时钟源没切。

### 容易混淆的概念

- 数据记录：通用日志系统记录文本事件，不具备按消息时间轴精确重放的能力。
- 数据集文件：面向训练的静态样本集合，通常已切片、标注，不再保留原始连续时序。

### 自测题

1. 为什么回放现场数据能加速定位偶发问题？

   **参考答案：它把一次性的现场瞬态固定下来，允许在同一条输入上无限次重复运行并逐帧对比，排除了现场不可控变量的干扰。**

2. 录制 bag 时磁盘写得飞快，最可能的两个原因是什么？

   **参考答案：录入了高帧率图像或点云等大消息，或者订阅了高频但无关的诊断话题，需要按话题筛选并降频抽样。**

## 延伸阅读

- ros2
- dds
- time-synchronization
- demonstration-data
