---
id: open-x-embodiment
title: 开放具身数据集
english: Open Embodied Datasets
abbreviation: OXE
category: embodied-data
type: platform
difficulty: beginner
summary: 把多家机构、多种机器人与任务的数据汇聚到统一格式下的公开数据集，例如 Open X-Embodiment、DROID 与 BridgeData，用来训练跨本体泛化的机器人策略。
keywords:
  - Open X-Embodiment
  - DROID
  - BridgeData
  - 开源数据集
related:
  - dataset-format
  - demonstration-data
  - data-scaling-law
  - video-pretraining
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'Open X-Embodiment: Robotic Learning Datasets and RT-X Models'
    url: 'https://arxiv.org/abs/2310.08864'
    publisher: arXiv
    year: 2023
  - title: 'DROID: A Large-Scale In-The-Wild Robot Manipulation Dataset'
    url: 'https://arxiv.org/abs/2403.12945'
    publisher: RSS
    year: 2024
  - title: 'Bridge Data: Boosting Generalization of Robotic Skills with Cross-Domain Datasets'
    url: 'https://arxiv.org/abs/2109.13228'
    publisher: CoRL
    year: 2021
---
## 一句话认识

开放具身数据集，就是**把各家机器人「练习录像」汇成一个公共题库**：不同实验室、不同机械臂、不同任务的数据统一格式后公开，谁都能拿来训练和比较。

## 通俗解释

单靠一个实验室的机械臂，采上几年也就那几种桌面任务。想让模型见多识广，得把很多机器人、很多场景的数据凑到一起。可各家机器人关节数不同、相机角度不同、动作定义也不同，直接混在一起会打架。

Open X-Embodiment 做的事，就是把 20 多家机构的几十个数据集转成统一格式，**标注机器人本体、任务描述与观测字段**，让训练代码按同一套接口读取。模型在这一大锅数据上训练，再迁移到没见过的机器人上，**泛化能力明显变好**。

这类数据集不是「下载完就完事」。用之前要看清三件事：**动作空间定义、相机视角、任务分布**。有的数据集只有第三人称相机，有的只有腕部相机；有的动作是绝对关节角，有的是末端增量。混训前要挑出兼容的子集。

## 生活中的例子

学外语只跟一位老师学，口音定型后就听不懂别人说话。把各国教材、广播、影视凑成一个大语料库，模型才能适应不同口音。开放具身数据集就是机器人的「多口音语料库」，DROID、BridgeData 都是其中分量很重的几本教材。

## 进阶

### 核心原理

一个开放数据集通常包含三部分：轨迹数据、元信息与使用许可。轨迹按统一格式存成 episode，元信息记录机器人型号、相机内外参、任务文本、采集环境；许可则决定能否商用、能否再分发。

以 Open X-Embodiment 为例，它汇聚了 60 多个现有数据集、超过百万条轨迹，覆盖单臂、双臂与移动操作。训练时一般不做全量混训，而是按机器人本体与动作空间筛选子集，或加可学习的本体编码，让模型知道「现在控制的是哪台机器人」。

数据规模带来的收益遵循缩放规律，但**异构性**会带来负迁移：动作定义冲突、图像风格差异过大的数据混进来，效果可能不升反降。所以选数据比堆数据更重要。

### 机器人中的应用

典型用法有两个：一是预训练通用视觉—语言—动作模型，再在自家机器人上用少量数据微调；二是当基准测试集，在同一批公开数据上比较不同方法的泛化能力。

工程上，下载只是第一步。常见坑包括：**存储与带宽**，全量数据动辄数 TB；**视频编码差异**导致解码后帧率与时间戳对不上；**许可限制**，部分数据集只允许研究用途，商用要逐个核对；**评测泄漏**，训练集里混入了评测任务，分数虚高。

> **易错点：** 把不同机器人的动作直接当成同一维度拼接。自由度不同的数据必须先分桶或做本体条件化，否则网络输出没有意义。

### 容易混淆的概念

- **开放数据集**：强调数据本身公开、可复用，如 OXE、DROID。
- **基准测试集**：强调用于公平比较，任务与评测协议固定，如 LIBERO、CALVIN。
- **数据格式**：只是存储规范，同一格式里可以是完全不同的数据。

### 自测题

1. 混合多个开放数据集训练时，为什么成功率可能不升反降？

   **参考答案：不同本体的动作空间与观测分布差异大，直接混训会产生负迁移，需要筛选子集或做本体条件化。**

2. DROID 与 BridgeData 的主要差别是什么？

   **参考答案：BridgeData 规模较小、场景偏实验室与多环境桌面操作；DROID 规模更大，强调真实场景、多地点与多操作者的标准化采集。**

## 延伸阅读

- dataset-format
- demonstration-data
- data-scaling-law
- video-pretraining
