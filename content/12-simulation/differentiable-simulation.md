---
id: differentiable-simulation
title: 可微仿真
english: Differentiable Simulation
abbreviation: ''
category: simulation
type: technology
difficulty: advanced
summary: 能对参数求导的物理仿真：误差可沿时间倒推回参数，用梯度直接优化控制策略与物理参数。
keywords:
  - 可微仿真
  - Differentiable Simulation
  - 自动微分
  - 梯度优化
  - 反向传播
related:
  - physics-engine
  - mujoco
  - sim2real
  - optimization
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'Brax - A Differentiable Physics Engine for Large Scale Rigid Body Simulation'
    url: 'https://arxiv.org/abs/2106.13281'
    publisher: 'arXiv'
    year: 2021
  - title: 'DiffTaichi: Differentiable Programming for Physical Simulation'
    url: 'https://arxiv.org/abs/1910.00935'
    publisher: 'ICLR / arXiv'
    year: 2020
---
## 一句话认识

可微仿真是能"求导"的物理引擎：把误差沿成千上万步仿真倒推回参数，**梯度指路**，优化一步到位。

## 通俗解释

普通物理引擎是个黑盒：输入质量、摩擦、控制量，吐出一段运动，但对"参数动一点结果变多少"闭口不答。以前想知道，只能扰动参数重跑几百次去试——强化学习也是在这条路上摸索，采样效率低。

可微仿真把仿真的每一步——积分、约束、接触求解——都做成**可求导的运算**，**自动微分**能把损失函数的梯度沿整条仿真轨迹传回初始状态、物理参数乃至控制网络权重。两条实现路线：人工推导解析导数（MuJoCo 把接触写成可解析求逆的凸优化），或用可微编程语言让编译器自动生成导数代码（DiffTaichi、基于 JAX 的 Brax）。

它的价值是"方向感"：系统辨识、轨迹优化、策略学习从反复试错变成按梯度下降，同样预算下**收敛快一个量级**不止。

## 生活中的例子

蒙眼下山最能说明差别：黑盒仿真加试错，像闭着眼在山坡上乱摸，每走一步都要探探哪边更低；梯度等于摘下眼罩，直接看到最陡的下坡方向。一个具体场景是给新机械臂做参数标定：传统做法是网格搜摩擦系数、一个个跑仿真比对；可微仿真把"仿真轨迹与真实轨迹的偏差"定义成损失，误差反传回摩擦、刚度、阻尼这些参数上，几百步迭代就能收敛出接近真实的模型。

## 进阶

### 核心原理

把仿真写成一串状态递推 $x_{t+1} = f(x_t, u_t;\theta)$，$\theta$ 是被优化的参数（质量、摩擦、控制网络权重）。对末端损失 $L(x_T)$ 做沿时间的反向传播（BPTT），梯度为

$$
\frac{\partial L}{\partial \theta} = \sum_{t} \frac{\partial L}{\partial x_t}\left(\prod_{k \ge t} \frac{\partial x_{k+1}}{\partial x_k}\right)\frac{\partial x_t}{\partial \theta}
$$

朴素 BPTT 需存下全部中间状态，显存随步数线性增长；伴随法（adjoint method）只维护当前状态与伴随变量 $\lambda_t = \left(\partial f/\partial x_t\right)^{\top}\lambda_{t+1}$，显存为常数级。

接触是最大难点：接触建立与断开是不连续事件，导数不存在或发散。常见处理是软化——MuJoCo 的软约束让接触力随穿透连续变化，并把约束求解写成严格凸优化、从而可解析求导；梯度还可能在长时程混沌动力学中爆炸，需要截断步数或加衰减。

> **易错点：** 梯度正确不等于物理正确：仿真有偏时，优化器会钻模型漏洞，找出"仿真里完美、真机上离谱"的解。可微仿真通常要与域随机化、真实数据校准或强化学习混合使用，而非单独包打天下。

### 机器人中的应用

三类典型用法。其一是系统辨识与数字孪生标定：用真机录一段轨迹，梯度反推摩擦、刚度、电机延迟等参数，直接服务 sim-to-real。其二是轨迹与控制器优化：模型预测控制把可微动力学放进优化问题，对接触丰富的操作任务（插装、抓取）尤其高效。其三是策略学习：Brax、MJX 等在 GPU 上批量跑上万环境、同时回传梯度，用 Adam 这类一阶优化器训练步态与全身控制策略，比无梯度的强化学习省一两个数量级的样本。

工程限制集中在接触建模：梯度在接触切换处仍可能病态；软接触换来的可微性牺牲了部分物理保真；写一个可微引擎的成本远高于调一个黑盒引擎，所以多依托现成生态。

### 容易混淆的概念

- **普通物理引擎**：只负责正向仿真出轨迹；可微仿真在此之上暴露整条计算图的导数，能被优化器"倒着走"。
- **可微渲染**：对相机参数与几何求的是像素级梯度，常用于三维重建；可微仿真求的是动力学与接触梯度，两者都属可微编程但对象不同。

### 自测题

1. 为什么长时程反向传播又贵又容易出问题？

参考答案：需要保存所有中间步状态，显存随步数线性增长；链式相乘的雅可比在混沌动力学中会指数放大或衰减，梯度爆炸与消失并存，常靠截断窗口或伴随法缓解。

2. 为什么可微仿真练出的策略仍可能迁移失败？

参考答案：优化器会利用仿真与真实的模型偏差找到"漏洞解"，梯度越精确利用得越狠；所以要用真实数据校准参数并叠加域随机化，限制对单一模型的过度拟合。

## 延伸阅读

- physics-engine
- mujoco
- sim2real
- optimization
