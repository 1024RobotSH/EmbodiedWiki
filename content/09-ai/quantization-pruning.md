---
id: quantization-pruning
title: 模型量化与剪枝
english: Model Quantization and Pruning
abbreviation: ''
category: ai
type: technology
difficulty: intermediate
summary: 通过降低数值精度与裁剪冗余参数压缩模型体积和计算量，让大模型与视觉策略能在机器人边缘平台上实时运行。
keywords:
  - 量化
  - 剪枝
  - 模型压缩
  - INT8
related:
  - model-distillation
  - edge-deployment
  - training-engineering
  - deep-learning
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference'
    url: 'https://arxiv.org/abs/1712.05877'
    publisher: CVPR
    year: 2018
  - title: 'Deep Compression: Compressing Deep Neural Networks with Pruning, Trained Quantization and Huffman Coding'
    url: 'https://arxiv.org/abs/1510.00149'
    publisher: ICLR
    year: 2016
---
## 一句话认识

模型量化与剪枝，就是**给模型瘦身提速**：把 32 位浮点权重换成 8 位整数，剪掉不重要的连接与通道，让原本跑不动的模型塞进机器人边缘芯片。

## 通俗解释

大模型直接部署到机器人上，显存、算力与功耗都吃紧。**量化**把浮点参数与激活映射到低精度整数，常见 INT8 甚至更低，权重体积缩小四倍、整数运算更快；训练后量化简单但可能掉点，量化感知训练在训练中模拟舍入减少精度损失。**剪枝**去掉接近零的权重、整个通道或注意力头，得到稀疏或更小模型。**结构化剪枝**能真正加速，非结构化稀疏需硬件支持。压缩后要重新评估精度与延迟。

## 生活中的例子

你手机拍完照一键美颜，背后的大模型不可能全跑在云端传原图，手机芯片里跑的是压缩量化后的模型，速度够快、耗电也可控。机器人视觉抓取模型同理，必须压到边缘板卡能实时推理。

## 进阶

### 核心原理

量化通过缩放与零点把连续值映射到低比特整数并用整数乘加近似原运算；剪枝按重要性移除参数或结构，稀疏化后微调恢复精度。

- 训练后量化校准需代表性数据，激活离群值会让整层量化误差变大。
- 量化感知训练在反向传播中用直通估计模拟量化，通常能显著减少掉点。
- 剪枝分非结构化与结构化，后者减少通道或层才容易被通用硬件加速。

### 机器人中的应用

机器人视觉检测模型量化到 INT8 在 Jetson 或 NPU 上部署；VLA 策略用蒸馏加量化满足控制频率；Transformer 用低秩分解与剪枝减显存。工程坑包括只测精度不测端侧真实延迟、硬件不支持稀疏导致剪枝不加速、以及量化校准集分布与现场差太远造成边缘场景掉点。部署前需做端到端测速与回归测试。

在真实项目里评估模型量化与剪枝是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

对初学者来说，更稳妥的路径是先弄清量化与剪枝各自解决哪一段问题，再回到具体任务里对照：输入是什么、输出是什么、失败时会出现什么现象。把这条链子理顺之后，再看公式和实现细节，理解会牢靠得多。

> **易错点：** 以为参数减半速度就翻倍。非结构化稀疏在通用 GPU 上常常没有实际加速，瓶颈可能在内存访问而非计算。

### 容易混淆的概念

- 量化：降低权重与激活数值位宽以减少体积和计算开销。
- 剪枝：移除网络中的冗余参数、通道或结构以压缩模型。

### 自测题

1. 训练后量化与量化感知训练有什么区别？

   **参考答案：训练后量化直接校准映射简单但可能掉点，量化感知训练在训练中模拟量化误差从而更好保持精度。**

2. 为什么结构化剪枝更容易获得实际加速？

   **参考答案：它直接减少通道或层，产生规则稠密的小模型，通用硬件无需稀疏支持即可加速。**

## 延伸阅读

- model-distillation
- edge-deployment
- training-engineering
- deep-learning
