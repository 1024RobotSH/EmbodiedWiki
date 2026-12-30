---
id: grasp-planning
title: 抓取规划
english: Grasp Planning
abbreviation: ''
category: mechanics
type: algorithm
difficulty: intermediate
summary: 根据物体形状算出夹爪从哪下、怎么闭合才能抓稳，还要保证机械臂够得着。
keywords:
  - 抓取规划
  - Grasp Planning
  - 力封闭
  - Force Closure
  - Dex-Net
related:
  - end-effector
  - kinematics
  - point-cloud
  - tactile-sensor
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'Dex-Net 2.0: Deep Learning to Plan Robust Grasps with Synthetic Point Clouds and Analytic Grasp Metrics'
    url: 'https://arxiv.org/abs/1703.09312'
    publisher: RSS
    year: 2017
  - title: 'Trends and challenges in robot manipulation'
    url: 'https://www.science.org/doi/10.1126/science.aat8414'
    publisher: Science
    year: 2019
---
## 一句话认识

抓取规划（Grasp Planning）算三件事：从哪个方向下手、用什么姿势、使多大劲，才能把物体**稳稳抓住**。

## 通俗解释

你拿杯子几乎不过脑子，挑位置、捏还是握、使多大劲全凭手感。机器人没这感觉，得一条条算出来。

输入一般是三维点云，输出是「**抓取位姿**」：夹爪的位置、朝向和闭合方式。一次采样给出 20 个候选，真能执行的也许只三四个。

经典流程四步：在物体表面采样候选，用力封闭（Force Closure）这类判据给「提起来会不会掉」打分，再查碰撞和可达性，挑分最高的执行。

新办法更直接：Dex-Net 用神经网络从深度图**预测抓取成功率**，几百毫秒从上千个候选里筛完。

坑在「碰到却没抓稳」：罐身太滑，摩擦锥假设失效，闭合时还把物体推走一点；点云缺背面信息，接触点其实悬空。抓到半空掉下去，多半是这几条。

抓取是操作第一步，错了后面再漂亮的轨迹都白搭。仓库分拣包裹、人形机器人收拾玩具，背后都是它。

## 生活中的例子

抽屉里挑筷子，你会本能找露出来、能用两根指头对捏的那一段。这就是「两指对向抓取加稳定接触点」的直觉版。

抓反光易拉罐时，深度相机在罐身测点很差。规划器会绕开滑溜的罐身，去捏哑光标签，或换吸盘吸顶面。**挑最可靠的接触点下手**，逻辑跟人一样。

差别在手上：你能边捏边摸、随时改劲，规划器只有事前模型和事后反馈。

## 进阶

### 核心原理

抓取被抽象成一组接触点 $\{c_i\}$，每个接触点的力被限制在摩擦锥 $\mathcal{F}_i$ 内（切向力不超过 $\mu f_n$）。各接触力通过抓取映射 $G_i$ 合成物体可抵抗的外力旋量集：

$$
\mathcal{W} = \left\{ \sum_{i=1}^{k} G_i f_i \;\middle|\; f_i \in \mathcal{F}_i \right\}, \qquad G_i = \begin{bmatrix} R_i \\ p_i \times R_i \end{bmatrix}
$$

- **力封闭**：当旋量空间原点位于 $\mathcal{W}$ 的内部（$0 \in \mathrm{int}(\mathcal{W})$），任意干扰力都能靠调整接触力抵消，就是「怎么晃都不掉」；
- **抓取质量**：ε 定义为原点到 $\mathcal{W}$ 边界的距离，越大越稳；GQ-CNN 从点云直接回归这个成功概率；
- **可行性过滤**：位姿还要通过逆运动学（远离奇异）与碰撞检查，否则几何上再好也执行不了。

> **易错点：** 好的抓取点不等于好的抓取。常见失败是「碰到却没抓稳」——摩擦锥假设被违反（表面太滑）、闭合时物体被推走，或点云噪声让接触点其实悬空。

### 机器人中的应用

工业 Bin-Picking（料箱乱序拣选）用深度相机点云加抓取评分网络批量生成候选，再用 MoveIt 一类软件衔接避障路径。灵巧手场景把候选扩展到多指的包络抓与对捏，评分要看的东西也更多。

触觉一进来，闭环就变成「先看再抓、边闭边摸」。视觉定粗目标，触觉在闭合过程中修正接触与力度。

### 容易混淆的概念

- **抓取规划 vs 轨迹规划**：前者决定「在哪抓、怎么抓」，后者解决「怎么无碰撞地把爪送到那里」，实际系统中交替进行。
- **力封闭 vs 形封闭**：形封闭靠纯几何卡死全部自由度，不需要摩擦，接触点也更多；力封闭依赖摩擦与法向力，两指捏是典型的力封闭。

### 自测题

1. 为什么抓取评分要基于摩擦锥而不是只看接触几何？

   **参考答案：接触力只能落在摩擦锥内；只有全部可行接触力合成的旋量集能覆盖原点邻域，物体才能抵抗任意干扰。忽略摩擦会高估光滑、软质物体上的抓取质量。**

2. 某候选抓取评分很高却被执行层否决，说出两个常见原因。

   **参考答案：① 逆运动学无解或严重接近奇异；② 接近段与桌面或自身碰撞。此外手臂被货物挡住、点云缺失背面信息也常导致放弃高分抓取。**

## 延伸阅读

- end-effector
- kinematics
- point-cloud
- tactile-sensor
