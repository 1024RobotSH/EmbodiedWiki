---
id: irl-dagger
title: 逆强化学习与 DAgger
english: Inverse Reinforcement Learning and DAgger
abbreviation: ''
category: ai
type: algorithm
difficulty: advanced
summary: 逆强化学习从专家行为反推奖励函数，DAgger 通过在线混合专家纠偏缓解模仿学习的分布偏移，两者提升策略泛化与鲁棒性。
keywords:
  - 逆强化学习
  - DAgger
  - 分布偏移
  - 奖励学习
related:
  - imitation-learning
  - reinforcement-learning
  - demonstration-data
  - imitation-data-pipeline
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning'
    url: 'https://arxiv.org/abs/1011.0686'
    publisher: AISTATS
    year: 2011
  - title: 'Generative Adversarial Imitation Learning'
    url: 'https://arxiv.org/abs/1606.03476'
    publisher: NeurIPS
    year: 2016
---
## 一句话认识

逆强化学习与 DAgger，就是**对付模仿学习的两大难题**：专家数据有限，策略走出去就回不来用 DAgger 请专家纠偏；不知道奖励怎么定，就从专家行为反推奖励用逆强化学习。

## 通俗解释

行为克隆直接拿专家状态动作对做监督学习，问题是**分布偏移**：一旦策略犯点小错走到专家没去过的状态，就不知道怎么办，错误越滚越大。**DAgger** 让当前策略自己跑，走到哪都请专家标注正确动作，把新样本混回训练集迭代，专门修补偏离区域。**逆强化学习**换思路：不直接抄动作，而是推断专家在优化什么奖励函数，再用强化学习在新环境优化该奖励，泛化更好但计算复杂、奖励不唯一。

## 生活中的例子

你学开车时只看教练演示，一上真实路口遇到没见过的加塞就慌。教练坐旁边，在你开偏时及时告诉你该怎么打方向，这就是 DAgger；而理解教练为什么减速让行背后的安全偏好，就是逆强化学习。

## 进阶

### 核心原理

DAgger 通过在线聚合策略访问状态并要求专家标注来降低复合误差；逆强化学习把专家轨迹作为优化行为，反解奖励函数后再做正向强化学习。

- DAgger 需要专家在线交互，理论保证复合误差上界随迭代下降。
- 逆强化学习常以最大熵或对抗方式建模专家，奖励函数存在多种等价解。
- 实际机器人上专家纠偏成本高，常结合少量人工与仿真或合成标注。

### 机器人中的应用

机器人抓取用 DAgger 在失败边缘状态请人接管采集纠偏数据；自动驾驶从人类驾驶轨迹学人类偏好代价函数；机械臂从演示学避障与柔顺风格。工程坑包括 DAgger 请求专家标注过多不可持续、逆强化学习学到与真实意图不同的奖励捷径、以及专家动作噪声污染奖励推断。落地常采用少量在线纠偏加离线混合训练。

在真实项目里评估逆强化学习与 DAgger是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

> **易错点：** 以为专家数据越多越好。分布偏移不解决，加再多只在理想轨迹上的演示，策略一犯错照样崩。

### 容易混淆的概念

- 行为克隆：对专家状态动作对做监督学习，简单但受分布偏移影响。
- 逆强化学习：从专家行为推断奖励函数，再用强化学习优化该奖励。

### 自测题

1. DAgger 为什么能缓解分布偏移？

   **参考答案：它在策略实际访问的状态上查询专家动作并加入训练集，使训练分布覆盖部署时可能遇到的偏离状态。**

2. 逆强化学习相比直接模仿动作的优势是什么？

   **参考答案：学到的是奖励函数而非固定动作映射，可迁移到新场景并用强化学习优化，泛化更强。**

## 延伸阅读

- imitation-learning
- reinforcement-learning
- demonstration-data
- imitation-data-pipeline
