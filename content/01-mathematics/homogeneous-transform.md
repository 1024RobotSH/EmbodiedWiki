---
id: homogeneous-transform
title: 齐次变换
english: Homogeneous Transformation
abbreviation: ''
category: mathematics
type: basic-concept
difficulty: beginner
summary: 把旋转和平移打包进一个 4×4 矩阵，沿运动链连乘即可得到任意坐标系相对基座的位姿。
keywords:
  - 齐次变换
  - Homogeneous Transformation
  - 位姿
  - SE(3)
related:
  - matrix
  - rotation-matrix
  - kinematics
  - tf
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'Modern Robotics: Mechanics, Planning, and Control (Chapter 3)'
    url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics'
    publisher: Cambridge University Press
    year: 2017
  - title: 'Robotics: Modelling, Planning and Control (Chapter 2)'
    url: 'https://link.springer.com/book/10.1007/978-1-84628-642-1'
    publisher: Springer
    year: 2009
---
## 一句话认识

齐次变换（Homogeneous Transformation）是把"转 + 移"（旋转与平移）写进同一个 **4×4 矩阵**的做法，沿运动链乘一遍，就得到任意坐标系相对基座的完整位姿。

## 通俗解释

旋转矩阵只能管"转"，管不了"移"——平移没法用 3×3 矩阵乘法表达。解决办法是给点加一维：把三维点 (x, y, z) 扩成 (x, y, z, 1)，旋转和平移就统一成了一次矩阵乘法。矩阵的左上 3×3 块是旋转 R，右列是平移 t，最后一行固定为 (0, 0, 0, 1)：

$$
T=\begin{bmatrix} R & t\\ 0\ 0\ 0 & 1\end{bmatrix}
$$

最大的好处是**可复合**：基座到夹手的变换 = 基座到相机 × 相机到夹手，中间坐标系在连乘中自动消掉。机器人的运动树正是这样——每个关节贡献一个 T，末端位姿就是从根到叶一路乘下来的结果。求逆也便宜：

$$
T^{-1}=\begin{bmatrix} R^{\top} & -R^{\top}t\\ 0 & 1\end{bmatrix}
$$

旋转块转置，平移取反再转回来，一步到位。

不用它会怎样？旋转与平移分开存、分开算，复合变换时"先转后移还是先移后转"极易出错；打包成一个矩阵后，链式组合变成纯粹的乘法流水线。

## 生活中的例子

地图软件里换坐标系是熟悉场景：手机显示的"右前方 100 米"是车身系，导航后台用的是道路系，两者之间靠一次带偏移的转换对齐——等价于二维的齐次变换。对应关系是：不同地图坐标系对应不同参考系，原点错位对应平移 t，方向偏转对应旋转 R。局限在于齐次变换只能表达刚体运动（旋转 + 平移），若地图本身被拉伸变形，就需要更一般的投影变换了。

## 核心原理

齐次变换作用于点 $p=(x,y,z,1)^{\top}$：

$$
p' = T p = \begin{bmatrix} R & t\\ 0 & 1\end{bmatrix}\begin{bmatrix} p\\ 1\end{bmatrix} = Rp + t
$$

- **R ∈ SO(3)**：旋转部分，描述新坐标系的朝向
- **t ∈ ℝ³**：平移部分，描述新坐标系原点在原系中的位置
- **末行 (0,0,0,1)**：保证变换对乘法封闭，连乘结果仍是刚体变换
- **全体齐次变换构成群 SE(3)**：刚体在三维空间的位姿空间

第四维还顺带区分了两种对象：**点**取 1，会受平移影响；**向量**（位移、速度、力）取 0，只被旋转。这正是加一维的意义——同一个矩阵，区别了"位置"与"方向"。

> **易错点：** 下标链式法则是 $T_{ac} = T_{ab}\,T_{bc}$，像分数一样中间下标相消；顺序写反得到的是另一个变换，这是读 ROS 变换代码时最常见的错误。

## 机器人中的应用

正运动学中每个连杆的 DH 参数最终都化为一个齐次变换，六轴工业机器人的末端位姿就是六个 T 连乘；URDF 为每个关节声明一个固定或可动变换，ROS 的 tf 树本质是全体坐标系之间齐次变换的缓存，`lookup_transform` 沿树把沿途的 T 乘起来。手眼标定求解的是相机与夹手之间那个固定的 T；自动驾驶把感知结果从激光雷达系转到车体系再转到全局系，靠的也是三次齐次变换连乘。

工程限制：长链连乘会累积数值误差，闭环处（如 AprilTag、回环检测）需要重新对齐修正；另外末行被永久钉死为 (0,0,0,1)，一旦矩阵经过透视变换末行改变，就不再是刚体变换，不能继续当位姿用。

## 容易混淆的概念

- **旋转矩阵**：只表达朝向；齐次变换 = 旋转 + 平移，表达完整位姿，是它在 4 维齐次坐标下的推广。
- **投影变换**：末行不固定，可表达透视与缩放；齐次变换只表达刚体运动，逆矩阵有闭式解。

## 延伸阅读

- matrix
- rotation-matrix
- kinematics
- tf

## 自测题

1. 为什么点的第四维取 1，向量取 0？

参考答案：取 1 时平移列生效（p' = Rp + t），取 0 时平移被抵消（v' = Rv），同一个矩阵因此能区分位置与方向。

2. 已知 T_ab 与 T_bc，如何求 T_ac？

参考答案：T_ac = T_ab · T_bc，按链式顺序相乘，中间下标像分数一样相消；反过来乘结果不同。
