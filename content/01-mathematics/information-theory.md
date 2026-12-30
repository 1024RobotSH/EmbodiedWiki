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

信息论（Information Theory）把**一条消息有多意外**折算成一个能算的数：概率越小，信息量越大。熵量的是平均不确定性，也划出了压缩的下限。

## 通俗解释

队友在群里发来一句“前方三米有台阶”。机器人正跑着，抬脚改了步态。它本来不知道这个窟窿，一句话给补上了。

**香农**（Claude Shannon）1948 年把“补窟窿”变成能算的学问。他先问：一条消息到底给了你多少东西？“太阳明天照样升起”，听完什么也没多知道；“明天下雪”，你多半抬头看天。概率越小越意外，信息越大。

信源没完没了地发，你关心的是平均每条给多少：按概率加权平均，就是信息熵（Entropy），单位比特，底数取 2。10 个类别均匀瞎猜，猜中拿 log2(10)≈3.32 比特——无损压缩的平均码长压不到这个数以下。

熵还能量两个分布差多远，叫 KL **散度**（Kullback-Leibler Divergence）。交叉熵损失就是它再加一个常数。

一个常见翻车现场：代码里 log 取了自然对数，单位成了奈特，同样 10 选 1 只有 2.30 而非 3.32，阈值 3.3 一直没被够到。统一底数，或把阈值乘 ln2≈0.693 就行。

## 生活中的例子

猜人物游戏：好问题把可能性对半砍。“是真人吗”一次干掉一半，“姓张吗”通常只磨掉一点。

机器人这边同理。传感器读数和预期差得越远越“意外”，越值得处理；稳稳落在预期里，多半只是重复已知。

## 进阶

### 核心原理

先看单个事件有多意外。再看一整个信源平均下来有多意外：

$$
I(x) = -\log_2 p(x), \qquad H(X) = -\sum_x p(x)\log_2 p(x)
$$

单条消息的那份意外叫自信息（Self-Information）。差两个分布有多远？用 KL 散度和交叉熵量：

$$
D_{KL}(P \,\|\, Q) = \sum_x P(x)\log_2\frac{P(x)}{Q(x)}, \qquad H(P, Q) = H(P) + D_{KL}(P \,\|\, Q)
$$

$Q$ 在 $P$ 有概率的地方给得太少，这一项就吃大亏。反过来，$P$ 里几乎不可能、$Q$ 却给了概率的位置，罚得反而轻。$P(x)$ 本身趋近零，整个乘积跟着趋向零。KL 不对称正是从这儿来的。

交叉熵和 KL 只差一个常数。标签分布固定时 $H(P)$ 不动，最小化交叉熵和最小化 KL 是同一件事。

> **易错点：** KL 散度不对称，$D_{KL}(P\|Q) \neq D_{KL}(Q\|P)$，也不满足三角不等式，别把它当“距离”用。熵的单位跟着对数底走：底 2 是比特，自然对数是奈特，混着算会差 1.44 倍。

### 机器人中的应用

分类网络用交叉熵当损失，本质是让预测分布贴近真实分布。梯度方向等价于最小化 KL，差的那一项 $H(P)$ 是常数，这一项不进梯度。

模型输出的熵还能当置信度。熵高，说明网络自己也没底，可以让它停下来重拍一张，或者把控制权交给人。熵低不等于对，只说明它“敢说”。

状态估计里也到处都是。粒子滤波按观测似然给粒子重新分配权重，本质是用新信息修正信念分布的不确定性。主动感知给候选动作打“信息增益”分，挑最能消掉不确定的那个去看。SLAM 后端拿互信息（Mutual Information）做回环检测，问的也是同一件事：这次匹配能带走多少不确定。

### 容易混淆的概念

- **熵 vs 热力学熵**：数学形式同源，一个数信息的不确定性，一个数物理微观状态数。做统计推断时两者能互相翻译，语境不同，别混着说。
- **信息量 vs 语义重要性**：“彩票中奖号码”概率极低，信息量巨大。工程上呢？可能一点用都没有。香农理论刻意不管消息的“含义”，只管它有多意外。

### 自测题

1. 均匀分布和集中分布，哪个熵更大？为什么？

参考答案：均匀分布。每个结果的概率都一样，任何观测都不比别的更“意外”，平均不确定性最高；概率越集中，熵越小。

2. 用交叉熵训练分类器时，模型给正确类的概率越低，损失为什么越大？

参考答案：交叉熵里有 $-\log q$ 这一项，$q$ 是模型给正确标签的概率。$q$ 越接近 0，$-\log q$ 越往无穷跑，惩罚越重，这正是“意外程度即信息量”的直接体现。

## 延伸阅读

- probability
- loss-function
- particle-filter
