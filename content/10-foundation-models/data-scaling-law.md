---
id: data-scaling-law
title: 数据规模定律
english: Data Scaling Law
abbreviation: ''
category: foundation-models
type: basic-concept
difficulty: intermediate
summary: 模型损失随数据量按幂律下降的可预测规律，帮机器人团队算清买数据与堆参数各自能换来多少性能。
keywords:
  - 规模定律
  - Scaling Law
  - 幂律
  - 数据配比
  - Chinchilla
related:
  - llm
  - finetuning
  - imitation-learning
  - vla
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'Scaling Laws for Neural Language Models'
    url: 'https://arxiv.org/abs/2001.08361'
    publisher: arXiv / OpenAI
    year: 2020
  - title: 'Training Compute-Optimal Large Language Models'
    url: 'https://arxiv.org/abs/2203.15556'
    publisher: arXiv / NeurIPS
    year: 2022
  - title: 'Data Scaling Laws in Imitation Learning for Robotic Manipulation'
    url: 'https://arxiv.org/abs/2410.18647'
    publisher: arXiv / ICLR
    year: 2024
---
## 一句话认识

数据规模定律指模型性能随训练数据量按**幂律**可预测地提升：花多少钱买数据、能换来多少性能，可以提前算出来。

## 通俗解释

大模型变强不是玄学。把参数量、训练数据量和算力挨个改变着做测量，会发现损失沿着干净的幂律下降。关键在于**可预测**：先跑一批小规模训练拟合曲线，就能外推大模型能到什么水平、要花多少钱。

早期结论偏向优先加大模型；DeepMind 的后续研究修正了它：参数和数据应当大致同步增长，当时超大而训练不足的单位全都浪费了算力。行业随后转向更小模型、更多数据的做法。

机器人领域正面临同样的问题：真机数据靠人手工采集，比爬取文本昂贵得多。实证定律显示，环境和物体的**多样性远比示范条数重要**——单一场景凑够样本后再加几乎没有提升，预算应花在铺新场景、新物体上。

## 生活中的例子

装修时你会按每平米单价估算全屋预算；数据规模定律就是模型训练的装修报价单。有机器人大厂给人形机器人喂不同倍数的人类操作视频时发现，动作预测误差随数据量规整下降，用前几组实验拟合曲线，竟在开训前就算出了最大一轮的误差。有了这张价目表，买多少数据、租多少算力才不花冤枉钱，可以照曲线办事。

## 进阶

### 核心原理

语言模型的测试损失 $L$ 对参数量 $N$ 与训练 token 数 $D$ 的依赖可拟合为双幂律加常数项：

$$
L(N, D) \approx \left(\frac{N_c}{N}\right)^{\alpha_N} + \left(\frac{D_c}{D}\right)^{\alpha_D} + L_\infty
$$

- Kaplan 等人（2020）测得 $\alpha_N \approx 0.076$、$\alpha_D \approx 0.095$：数据比参数略"便宜有效"，但当时结论仍偏向堆参数
- Hoffmann 等人（2022，Chinchilla）重新拟合后给出计算最优解：给定算力 $C \approx 6ND$ 时，$N_{\mathrm{opt}} \propto C^{0.5}$、$D_{\mathrm{opt}} \propto C^{0.5}$，参数与数据应同步放大，约每参数 20 个训练 token
- 机器人操作任务的版本以环境数 $E$、物体数 $O$、示范数 $K$ 为自变量：泛化性能对 $E$ 和 $O$ 大致呈幂律，而每个场景的 $K$ 超过几十条后收益趋平

> **易错点：** 幂律只在拟合的规模区间内可靠。跨数量级外推会被数据质量、去重比例、架构与训练技巧的变化打断；验证损失平滑下降也不等于下游能力平滑提升，"涌现"现象提醒我们指标与能力之间隔着非线性的评测门槛。

### 机器人中的应用

数据规模定律最直接的价值是当采购决策工具。采集遥操作示范要占场地、设备和人力时间，团队可以先在小规模上拟合"环境数—成功率"曲线，再决定这一季预算投给多少个新场景、每场景采多少条，而不是凭感觉翻倍。预训练 VLA 时同样用它分配互联网图文、人类视频与真机示范三类数据的配比；Figure、Generalist 等公司公开宣传的"人类视频到机器人的迁移定律"，本质就是拿拟合曲线预估下一轮数据投资的动作误差收益。注意机器人曲线的自变量是多样性而非总量，照搬语言模型"堆 token"的思路容易采回一仓库高度重复的示范。

### 容易混淆的概念

- **算力规模定律**：同一族规律里以总计算量为自变量的形式；数据规模定律专指损失对数据量的依赖，两者在"算力约等于六倍参数乘 token 数"处耦合。
- **过拟合**：描述单个模型在训练集与测试集之间的性能差；规模定律描述的是最优测试损失随规模的整体走向，不是拟合失败模式。
- **能力涌现**：指某些任务成功率随规模突然跃升；规模定律给的是平滑的幂律损失曲线，涌现发生在损失到能力的换算环节。

### 自测题

1. Chinchilla 对 Kaplan 的结论做了什么修正？

参考答案：算力预算固定时不应优先堆参数，模型参数与训练数据应大致同比例增长（约每参数 20 token），此前的大模型普遍训练不足、浪费算力。

2. 机器人模仿学习实验中，什么比单纯增加示范条数更有效？

参考答案：增加训练环境和物体的数量（多样性）；当每个场景、每个物体的示范达到阈值后，继续叠加同场景示范收益甚微。

## 延伸阅读

- llm
- finetuning
- imitation-learning
- vla
