---
id: model-distillation
title: 模型蒸馏
english: Knowledge Distillation
abbreviation: ''
category: ai
type: algorithm
difficulty: intermediate
summary: 让大模型当老师，用它输出的概率分布教导小模型，用有限精度损失换来体积与延迟的大幅下降。
keywords:
  - 知识蒸馏
  - Knowledge Distillation
  - 教师学生模型
  - 软标签
  - 温度系数
related:
  - deep-learning
  - cnn
  - transformer
  - edge-deployment
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'Distilling the Knowledge in a Neural Network'
    url: 'https://arxiv.org/abs/1503.02531'
    publisher: NeurIPS Deep Learning Workshop
    year: 2015
  - title: 'Knowledge Distillation: A Survey'
    url: 'https://arxiv.org/abs/2006.05525'
    publisher: IJCV
    year: 2021
---
## 一句话认识

老师不只说"这是猫"，还会把整张**概率表**摊开给你看——模型蒸馏就是让**大模型当老师**，把这份手感教给一个小模型，体积骤减，精度掉得有限。

## 通俗解释

你把云端训好的检测网络搬到机器人的 Jetson 板上，一跑就卡。

大模型确实准，可芯片上跑不动；把几个模型集成起来更笨重。

蒸馏换了个教法。老师的输出不只是"这是猫"一个答案，而是整张概率表：猫 90%、狗 6%、狐狸 4%。

老师这种错法很有讲究，行业里给它的名字叫**暗知识**（dark knowledge）。

它还顺带交代了相似度：猫和狐狸长得像，这点比一硬一软的标签值钱得多。

学生同时看两份答案。一份是真实标签，另一份是老师软化过的概率表。**温度系数**把分布摊平，次要类别的信号才不被淹没；学生把自己那张分布拟合过去就行。

值钱处在落地：体积能缩几倍到几十倍，延迟和功耗一起降，端侧实时推理这才有指望；它还能和量化、剪枝叠着用。

## 生活中的例子

师傅带徒弟听故障，也是这个路数。师傅不会只说"坏了"或"没坏"，还会补一句"这声儿有点像轴承磨损，但更像缺油"。徒弟学到的正是这种相似度判断。

边界：师傅会讲"我也拿不准"，概率表不会犹豫，它把不确定摊成数字。

机器人上同理：云端拿大检测网络当老师，蒸出的小网络在 Jetson 上跑到 30 Hz，避障精度几乎不掉，延迟降到原来的几分之一。

## 进阶

### 核心原理

带温度 $T$ 的软化输出：

$$
q_i = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}
$$

训练损失通常混合硬标签交叉熵与软标签 KL 散度（Kullback-Leibler divergence）：

$$
\mathcal{L} = (1-\alpha)\,\mathrm{CE}(y, p_s) + \alpha T^2\, \mathrm{KL}(q_t \,\|\, q_s)
$$

$T$ 升高，分布更平坦。次要类别之间的相对关系被放大。软项乘 $T^2$ 是在补梯度：温度一高，软标签对 logits 的梯度整体缩小，乘上去两项量级才对齐。特征蒸馏不盯输出层，直接让学生拟合老师的中间特征图。

> **易错点：** 学生一般是逼近，不是超越。老师自身的偏见会被一并"蒸"过去。温度只在训练时用，部署推理必须回到 T=1。

### 机器人中的应用

感知端最常见。大型 CNN 或 Transformer 检测器蒸成轻量骨干网，塞进边缘计算板，帧率和电耗一起兼顾。

大模型时代多了一种玩法——"响应蒸馏"：直接拿老师生成的文本或动作序列当训练数据教小学生，GPT 类模型和部分 VLA 策略常用这手。on-policy 蒸馏让学生在自己生成的状态上接受老师监督，曝光偏差能缓解不少。

### 容易混淆的概念

- **蒸馏 vs 量化/剪枝**：蒸馏是知识转移，换个小架构重训；量化和剪枝不改模型学到的内容，只压数值精度和结构。三者能叠加。
- **软标签 vs 伪标签**：软标签是老师的完整概率分布，用来训学生；伪标签是模型对自己生成数据的硬判定，多见于半监督。

### 自测题

1. 为什么蒸馏要用软标签而不是只学老师的最终判类？

   **参考答案：软标签包含类间相似度等暗知识，信息量远大于 one-hot；只学判类就退化成了用老师标注的数据做普通训练。**

2. 损失里软项为什么要乘 $T^2$？

   **参考答案：温度升高会整体缩小软标签损失对 logits 的梯度量级，乘 $T^2$ 恰好补偿，使软硬两项的梯度贡献与温度无关。**

## 延伸阅读

- deep-learning
- cnn
- transformer
- edge-deployment
