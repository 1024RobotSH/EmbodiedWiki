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
updatedAt: '2026-12-30'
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

齐次变换（Homogeneous Transformation）把**旋转与平移**打包进同一个 4 行 4 列的矩阵，沿运动链乘一遍，任意坐标系相对基座的位姿就到手了。

## 通俗解释

你让机械臂去夹一个杯子。夹手既转了角度，也挪了位置，这两件事得一起算。旋转矩阵只管"转"，管不了"移"——平移写不进纯矩阵乘法。

**齐次变换**的解法很土：给点补一维。左上 3×3 那块管朝向，右边 3×1 那列管位移，底下一行钉死成 (0,0,0,1)。一次乘法，转和移一起办完。

好处是能**接起来**。基座到夹手，等于基座到相机的变换乘上相机到夹手的变换，中间的坐标系自己消掉了。机器人的运动树就这么长出来的：每个关节交一个矩阵，末端位姿从根一路乘到叶。

拆开存、拆开算会怎样？"先转后移"和"先移后转"差出一大截，写代码时最容易在这里翻车。打包成一个矩阵，组合就退化成纯粹的乘法流水线。想撤销也便宜，旋转块转置、平移取反再转回来，一步到位。

## 生活中的例子

导航软件天天在换坐标系。手机说"右前方一百米"，那是车身系；后台算路用的是道路系。原点错开一段是平移，方向偏一点是旋转，二维里这样就够用了。

类比有边界。它只装得下刚体运动——旋转加平移。地图要是被拉伸、被斜着拍扁，就得换成更一般的投影变换，末行也不再是 (0,0,0,1)。

## 进阶

### 核心原理

齐次变换作用在补了一维的点上。设三维点为 $p=(x,y,z)^{\top}$，其齐次坐标为 $\tilde{p}=(x,y,z,1)^{\top}$：

$$
\tilde{p}' = T\tilde{p} = \begin{bmatrix} R & t\\ 0 & 1\end{bmatrix}\begin{bmatrix} p\\ 1\end{bmatrix}, \qquad p' = Rp + t
$$

- **R ∈ SO(3)**：左上 3×3 块，描述新坐标系的朝向
- **t ∈ ℝ³**：右列，描述新坐标系原点在原坐标里的位置
- **末行 (0,0,0,1)**：保证变换对乘法封闭，连乘完还是刚体变换
- **全体齐次变换构成群 SE(3)**：刚体在三维空间的位姿空间

第四维还顺手分开了两种对象：**点**填 1，跟着平移走；**向量**（位移、速度、力）填 0，只被旋转。加这一维的意义就在这儿——同一个矩阵，认得出"位置"和"方向"。

求逆有闭式解，几乎不花额外计算：

$$
T^{-1}=\begin{bmatrix} R^{\top} & -R^{\top}t\\ 0 & 1\end{bmatrix}
$$

旋转块转置，平移取反再转回来。

> **易错点：** 下标链式法则是 $T_{ac} = T_{ab}\,T_{bc}$，像分数一样中间下标相消；顺序写反得到的是另一个变换，这是读 ROS 变换代码时最常见的错误。乘法不可交换，这条没有例外。

### 机器人中的应用

正运动学里，每个连杆的 DH 参数最后都化成一个齐次变换，六轴工业机器人的末端位姿就是六个 T 连乘。URDF 给每个关节声明一个固定或可动变换，ROS 的 tf 树说白了就是全体坐标系之间齐次变换的缓存，`lookup_transform` 沿树把沿途的 T 一个个乘起来。手眼标定求的是相机和夹手之间那个固定的 T；自动驾驶把感知结果从激光雷达系转到车体系、再转到全局系，也是三次连乘。

坑在长链上。几百个 T 乘下来，浮点误差一层层累积，闭环处（AprilTag、回环检测）得重新对齐修正。还有一条更硬的：末行被永久钉死成 (0,0,0,1)，一旦矩阵经过透视变换导致末行改变，它就不再是刚体变换，不能继续当位姿用。

### 容易混淆的概念

- **旋转矩阵**：只管朝向；齐次变换 = 旋转 + 平移，装的是完整位姿，是它在 4 维齐次坐标下的推广。
- **投影变换**：末行不固定，能表达透视与缩放；齐次变换只表达刚体运动，逆矩阵有闭式解，不必求一般逆。

### 自测题

1. 为什么点的第四维取 1，向量取 0？

   **参考答案：取 1 时平移列生效（p' = Rp + t），取 0 时平移被抵消（v' = Rv），同一个矩阵因此能区分位置与方向。**

2. 已知 T_ab 与 T_bc，如何求 T_ac？

   **参考答案：T_ac = T_ab · T_bc，按链式顺序相乘，中间下标像分数一样相消；反过来乘结果不同。**

## 延伸阅读

- matrix
- rotation-matrix
- kinematics
- tf
