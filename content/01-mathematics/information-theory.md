---
id: information-theory
title: 信息论基础
english: Information Theory
abbreviation: ''
category: mathematics
type: basic-concept
difficulty: intermediate
summary: 用概率度量信息：越意外的消息信息量越大，熵给出平均不确定性，也是无损压缩与训练损失的理论底座。
keywords:
  - 信息熵
  - Entropy
  - 自信息
  - KL散度
  - 互信息
related:
  - probability
  - loss-function
  - particle-filter
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'A Mathematical Theory of Communication'
    url: 'https://ieeexplore.ieee.org/document/6769990'
    publisher: Bell System Technical Journal
    year: 1948
  - title: 'Information Theory, Inference, and Learning Algorithms'
    url: 'https://www.inference.org.uk/mackay/itila/'
    publisher: Cambridge University Press
    year: 2003
---
## 一句话认识

信息论把**消息的意外程度**变成可计算的量：越不可能的消息信息越大，熵衡量平均不确定性，划定压缩与传输的极限。

## 通俗解释

"太阳明天升起"几乎没有信息，"本地明天下雪"信息量很大——香农把这种直觉公式化：一条消息的信息量由它发生的概率决定，**概率越小越意外**，信息按比特计。把所有可能消息的信息量按概率加权平均，就是熵，它刻画信源平均每条消息携带多少信息。

熵有两个立刻可用的推论：**无损压缩**不可能把平均长度压到熵以下；两个分布的差异可以用 KL 散度度量——机器学习里大量损失函数（交叉熵、策略约束、蒸馏软损失）本质上就是在最小化 KL。

它还回答"传输极限"：给定带宽和噪声，信道有容量上限，超过就必然出错，但贴着上限可以任意可靠地传——现代通信与纠错码都建立在此之上。

## 生活中的例子

猜人物游戏最能体会熵：对手心里均匀随机想一个人物时不确定性最大，一个好问题（"是真人吗"）应该把可能性大致对半砍，一次消掉最多信息；问"他姓张吗"通常只消掉一点点。机器人也一样：传感器读数与预期差得越远，这条数据越"意外"、越值得保存和处理。

## 进阶

### 核心原理

单个事件的自信息与离散信源的熵：

$$
I(x) = -\log_2 p(x), \qquad H(X) = -\sum_x p(x)\log_2 p(x)
$$

度量两个分布差异的 KL 散度与交叉熵：

$$
D_{KL}(P \,\|\, Q) = \sum_x P(x)\log_2\frac{P(x)}{Q(x)}, \qquad H(P, Q) = H(P) + D_{KL}(P \,\|\, Q)
$$

概率全在 $Q$ 低估的地方吃大亏，所以 KL 对两件事很敏感：$P$ 里不可能而 $Q$ 给概率的位置，以及训练时标签分布与模型输出的错配。

> **易错点：** KL 散度不对称，$D_{KL}(P\|Q) \neq D_{KL}(Q\|P)$，也不满足三角不等式，因此它不是"距离"；熵的单位随对数底变化，底 2 是比特、自然对数是奈特。

### 机器人中的应用

分类网络的交叉熵损失等价于最小化真实分布与预测分布的 KL，模型输出的熵还能当置信度：熵高说明网络"没把握"，可用于触发求助或停下。状态估计里，粒子滤波按观测似然重采样，本质是用信息修正信念分布的不确定性；主动感知与探索的"信息增益"评分、SLAM 后端用互信息做回路检测，也都直接建在这些量上。

### 容易混淆的概念

- **熵 vs 热力学熵**：同源的数学形式，一个度量信息的不确定性，一个度量物理微观状态数；在统计推断中可以互相翻译，但语境不同。
- **信息量 vs 语义重要性**："彩票中奖号码"概率极低、信息量巨大，工程上却可能毫无用处——香农理论刻意不管消息的"含义"。

### 自测题

1. 均匀分布和集中分布，哪个熵更大？为什么？

参考答案：均匀分布熵最大。每个结果的概率都一样，任何观测都不比别的更"意外"，平均不确定性最高；概率越集中在少数结果上，熵越小。

2. 用交叉熵训练分类器时，为什么模型对正确类给出的概率越低，损失越大？

参考答案：交叉熵包含 $-\log q$ 项，$q$ 是模型给正确标签的概率；$q$ 越接近 0，$-\log q$ 越趋向无穷，惩罚越重，这正是"意外程度即信息量"的直接体现。

## 延伸阅读

- probability
- loss-function
- particle-filter
