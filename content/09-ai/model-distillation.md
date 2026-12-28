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
updatedAt: '2026-12-28'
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

模型蒸馏是让**大模型当老师**：用它输出的完整概率分布教出一个小学生模型，体积骤减而精度损失有限。

## 通俗解释

大模型准，但在机器人的芯片上跑不动；把好几个模型集成起来更笨重。蒸馏的思路是"师徒制"：老师的输出不只是"这是猫"，而是一整张概率表——猫 90%、狗 6%、狐狸 3%。这些"不太像错的错法"叫**暗知识**，告诉学生类与类之间哪里相似，比一硬一软的标签信息量大得多。

学生会同时看两份答案：真实标签和老师软化过的概率表。温度参数把分布"调软"，让次要类别的信号不被淹没；学生的目标是把自己的分布拟合到老师的分布上。

**价值在于部署**：模型能缩小几倍到几十倍，延迟和功耗同步下降，端侧实时推理才有指望；蒸馏还能和量化、剪枝叠加使用。

## 生活中的例子

师傅带徒弟看故障：师傅不会只说"坏了/没坏"，还会说"这个声音有点像轴承磨损，但更像缺油"。徒弟学到的正是这种相似度判断。机器人上同理：云端用大检测网络当老师，蒸馏出一个能在 Jetson 上跑到 30 Hz 的小网络，避障精度几乎不掉，延迟却降到原来的几分之一。

## 进阶

### 核心原理

带温度 $T$ 的软化输出：

$$
q_i = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}
$$

训练损失通常混合硬标签交叉熵与软标签 KL 散度：

$$
\mathcal{L} = (1-\alpha)\,\mathrm{CE}(y, p_s) + \alpha T^2\, \mathrm{KL}(q_t \,\|\, q_s)
$$

$T$ 升高会让概率分布更平坦，次要类别的相对关系被放大；软项乘 $T^2$ 是为了补偿梯度随温度缩小，保持软硬两项量级一致。特征蒸馏则不拘泥于输出层，直接让学生拟合老师的中间特征图。

> **易错点：** 学生一般逼近而非超越老师；老师自身偏见会被一并"蒸"过去。另外温度只用于训练，部署推理时必须回到 T=1。

### 机器人中的应用

感知端最常见：把大型 CNN 或 Transformer 检测器蒸成轻量骨干网部署到边缘计算板，兼顾帧率与电耗。大模型时代还有"响应蒸馏"：直接拿老师生成的文本或动作序列当训练数据教小学生（GPT 类模型与部分 VLA 策略的常用手段）。on-policy 蒸馏让学生在自己生成的状态上接受老师监督，缓解曝光偏差。

### 容易混淆的概念

- **蒸馏 vs 量化/剪枝**：蒸馏是知识转移，换一个小架构重训；量化剪枝不改变模型学到的内容，只压数值精度和结构，三者可叠加。
- **软标签 vs 伪标签**：软标签是老师的完整概率分布，用于训练学生；伪标签是模型对自己生成数据的硬判定，多用于半监督。

### 自测题

1. 为什么蒸馏要用软标签而不是只学老师的最终判类？

参考答案：软标签包含类间相似度等暗知识，信息量远大于 one-hot；只学判类就退化成了用老师标注的数据做普通训练。

2. 损失里软项为什么要乘 $T^2$？

参考答案：温度升高会整体缩小软标签损失对 logits 的梯度量级，乘 $T^2$ 恰好补偿，使软硬两项的梯度贡献与温度无关。

## 延伸阅读

- deep-learning
- cnn
- transformer
- edge-deployment
