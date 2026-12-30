---
id: lqr
title: 线性二次型调节器
english: Linear Quadratic Regulator
abbreviation: LQR
category: control
type: algorithm
difficulty: intermediate
summary: 在状态偏差与控制能量的二次代价下求解最优线性反馈增益的控制方法。
keywords:
  - LQR
  - 线性二次型调节器
  - 最优控制
  - 黎卡提方程
related:
  - mpc
  - pid
  - dynamics
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'Underactuated Robotics'
    url: 'https://ocw.mit.edu/courses/6-832-underactuated-robotics-spring-2009/'
    publisher: 'MIT OpenCourseWare'
    year: 2009
  - title: 'Modern Robotics: Mechanics, Planning, and Control'
    url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics'
    publisher: 'Cambridge University Press'
    year: 2017
---
## 一句话认识

线性二次型调节器（Linear Quadratic Regulator，LQR）给"偏离目标"和"用力过猛"各开一张罚单，一次算出**让总罚款最小的反馈增益**。

## 通俗解释

倒立摆要倒了。你伸手扶回去。往哪边推、推多大力，全看你把"扶"的比例配成多少——这组比例就是反馈增益。

麻烦在于增益有无数组，哪一组算「好」？

LQR 把"好"折算成钱。状态偏离目标，罚；控制量用得太猛，也罚。两笔罚款按权重加起来，总额最小的那组增益就是最优解。

妙处在于这题有现成答案。系统是线性的、代价是二次的，**解一个矩阵方程**就能一次性拿到全部增益，不用一档一档试参数。这个方程叫代数黎卡提方程（algebraic Riccati equation）。

权重怎么配，就是设计意图。倒立摆有 4 个状态，状态权重是个 4×4 的矩阵。位置权重调大，回位更急，力矩容易顶满；控制权重调大，动作温柔省电，收敛变慢。这个权衡得你按任务定，算法不替你判断。

## 生活中的例子

端着一杯快溢出来的水走路。你既盯着水面别晃出去，又不想把手臂甩得太夸张，两边一折中，一种特定的走法就出来了。

水的晃动像状态权重，手臂使劲像控制权重。两边都得顾。磨出来的肌肉习惯，就是反馈增益。

边界在这里。人的折中是模糊的、随时能改。LQR 要你**先把系统写成线性模型**，只在二次代价这个框架里保证最优。倒立摆一旦歪到线性化不成立的区间，这套增益就不作数了。

## 进阶

### 核心原理

考虑线性系统与无限时域的二次代价函数（cost function）：

$$
J = \sum_{k=0}^{\infty}\left(\mathbf{x}_k^{\top}\mathbf{Q}\mathbf{x}_k + \mathbf{u}_k^{\top}\mathbf{R}\mathbf{u}_k\right)
$$

其中 $\mathbf{Q}$ 为对称半正定的状态权重，$\mathbf{R}$ 为对称正定的控制权重。最优控制律是线性状态反馈 $\mathbf{u} = -\mathbf{K}\mathbf{x}$，增益由代数黎卡提方程的解给出：

$$
\mathbf{K} = \left(\mathbf{R} + \mathbf{B}^{\top}\mathbf{P}\mathbf{B}\right)^{-1}\mathbf{B}^{\top}\mathbf{P}\mathbf{A}
$$

其中 $\mathbf{P}$ 为黎卡提方程的正定解。

- **权重比值**：只有 $\mathbf{Q}$ 与 $\mathbf{R}$ 的相对大小有意义，同时放大两者不改变增益，只改变代价数值。
- **可控性**：系统必须可控，否则存在输入无法影响的状态方向，权重给得再大也压不下去。
- **状态估计**：状态往往测不全，需要先用卡尔曼滤波或观测器估计，再送进 LQR。
- **非线性系统**：在平衡点附近线性化后用 LQR 做局部镇定，这是倒立摆与无人机姿态控制的常用做法。

连续时间系统的黎卡提方程是代数矩阵方程 $\mathbf{A}^{\top}\mathbf{P} + \mathbf{P}\mathbf{A} - \mathbf{P}\mathbf{B}\mathbf{R}^{-1}\mathbf{B}^{\top}\mathbf{P} + \mathbf{Q} = 0$，解出 $\mathbf{P}$ 就一次拿到全部增益；离散版本只需迭代矩阵方程，收敛很快。状态测不全时，用卡尔曼滤波估计后再反馈，这套组合常称为 LQG。

> **易错点：** LQR 不考虑输入饱和与状态约束。求出的增益在理论上最优，实际执行时力矩一旦被限幅，闭环就会偏离最优轨迹甚至失稳，落地前必须做饱和测试。

### 机器人中的应用

两轮平衡车和人形机器人的站立控制用它把倾角与角速度拉回零；四旋翼的姿态环常在内环用 LQR 处理滚转与俯仰之间的耦合，把两个轴的交互一并纳入；机械臂在任务空间做局部调节时也会用到。

实现上先辨识或推导线性化模型，再离线解出增益，运行时只做一次矩阵乘法，算力开销极小，这是它相比在线优化方法的最大优势。调参一般在仿真里先看闭环阶跃响应，再逐步加大状态权重，而不是一味追求更快的响应。

它和模型预测控制（Model Predictive Control，MPC）的关系很直接：无约束、无限时域的 MPC 等价于 LQR；要处理约束或时变参考轨迹，才必须换成 MPC。状态估计不准时，反馈会把噪声放大成抖动，观测器带宽得和增益匹配。

### 容易混淆的概念

- **极点配置**：直接指定闭环极点位置，直观，但多输入时配置不唯一，也无法判断哪一组更好；LQR 通过代价函数自动确定极点，保证某种意义下的最优。
- **PID**：按误差的现在、过去与变化趋势组合输出，单回路调参简单，多变量耦合系统中却难以兼顾；LQR 天然处理多输入多输出，权重有明确的物理含义。

### 自测题

1. 同时把 Q 与 R 放大一倍，最优增益会变吗？

   **参考答案：不会。代价整体按同一比例放大，最优解不变，只有代价的数值变了，起作用的是两者的相对大小。**

2. LQR 为什么要求系统可控？

   **参考答案：不可控方向上的状态无法被输入影响，权重给得再大也压不下去，黎卡提方程不会给出有意义的最优解。**

## 延伸阅读

- mpc
- pid
- dynamics
