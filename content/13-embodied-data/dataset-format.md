---
id: dataset-format
title: 具身数据格式
english: Embodied Dataset Formats
abbreviation: ''
category: embodied-data
type: framework
difficulty: intermediate
summary: 约定机器人轨迹数据怎样组织与存储的规范，常见有 RLDS、LeRobot 与 HDF5 等，决定数据能否被不同框架直接读取与混合训练。
keywords:
  - RLDS
  - LeRobot
  - HDF5
  - 数据格式
related:
  - demonstration-data
  - open-x-embodiment
  - imitation-data-pipeline
  - data-quality
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'RLDS: Reinforcement Learning Datasets'
    url: 'https://github.com/google-research/rlds'
    publisher: Google Research
    year: 2022
  - title: 'LeRobot: State-of-the-art Machine Learning for Real-World Robotics in Pytorch'
    url: 'https://github.com/huggingface/lerobot'
    publisher: Hugging Face
    year: 2024
  - title: 'Open X-Embodiment: Robotic Learning Datasets and RT-X Models'
    url: 'https://arxiv.org/abs/2310.08864'
    publisher: arXiv
    year: 2023
---
## 一句话认识

具身数据格式就是**机器人数据的集装箱标准**：规定一条轨迹里 episode、step、观测、动作怎么分层存放，让不同来源的数据能被同一套训练代码读进来。

## 通俗解释

每家实验室采集数据都有自己的习惯：有人把图像存成 jpg 再写 csv，有人塞进 hdf5，有人直接 pickle 一坨。自己用没问题，一旦想拿别人的数据混合训练，光是读取就写不完的适配代码。

具身数据格式解决的就是这件事。它通常规定三层结构：**数据集包含多条 episode，每条 episode 包含多个 step，每个 step 里有观测、动作、奖励与完成标志**。**读取接口统一了**，换数据集只改路径，不改训练循环。

格式还决定了很多工程细节：图像是逐帧存还是压成视频流，动作是关节角还是末端增量，元信息里有没有记录**机器人型号与相机参数**。这些字段缺一个，跨机器人混合训练时就对不上。

## 生活中的例子

快递如果没有统一面单，每个城市自己写地址，中转站就得逐件猜。标准面单把寄件人、收件人、重量写成固定格子，谁都能扫。数据格式就是机器人数据的面单，RLDS、LeRobot 这些名字，就是不同快递公司的标准面单。

## 进阶

### 核心原理

当前常见的三类格式各有侧重：

- **RLDS**：基于 TensorFlow Datasets 的序列化规范，一条轨迹是一个 episode，内部按 step 存观测与动作，Open X-Embodiment 就采用这一格式，适合大规模混合训练。
- **LeRobot**：Hugging Face 推出的格式与工具链，底层常用 parquet 加视频文件，字段直观、加载快，适合单机实验与社区共享。
- **HDF5**：很多实验室的原始采集格式，按 episode 分组存图像数组与关节序列，灵活但缺少统一字段约定。

无论哪种，转换时都要回答四个问题：时间戳怎么对齐、相机帧与关节频率不同怎么办、动作空间怎么归一化、元信息记录到什么粒度。缺少机器人型号与自由度信息，混合数据时动作维度对不上，会直接报错。

### 机器人中的应用

一套典型流程是：采集端先写原始 HDF5，转成内部统一格式，清洗与质检后导出为 RLDS 或 LeRobot 供训练；评测与回放又需要能按 episode 索引，方便定位某条失败轨迹。

实际使用里，**编码不一致**是最常见的坑：图像通道顺序 RGB 与 BGR 混用，模型在训练集上正常，换数据集就全错。其次是**时间戳单位不统一**，有的用秒，有的用毫秒，对齐后差出三个数量级。还有**视频压缩**带来的画质损失，低码率压缩会让小物体边缘糊掉，影响抓取精度。

> **易错点：** 转换格式时只转数值不管字段含义。动作是绝对关节角还是增量，夹爪 0 表示张开还是闭合，这些语义必须写进元信息。

### 容易混淆的概念

- **数据格式**：解决「怎么存、怎么读」，是容器与字段规范。
- **数据管线**：解决「从采集到可训练」的整条流程，格式只是其中一环。
- **数据协议**：更偏通信与接口约定，例如观测消息的传输定义。

### 自测题

1. 为什么跨数据集混合训练前必须统一动作空间？

   **参考答案：不同机器人自由度与关节范围不同，动作维度或尺度不一致会让网络输出无法对应到具体关节。**

2. RLDS 里的 episode 与 step 分别对应什么？

   **参考答案：episode 是一条完整轨迹，step 是轨迹里的一个时间步，包含该时刻的观测、动作与状态。**

## 延伸阅读

- demonstration-data
- open-x-embodiment
- imitation-data-pipeline
- data-quality
