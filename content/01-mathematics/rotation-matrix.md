---
id: rotation-matrix
title: 旋转矩阵
english: Rotation Matrix
abbreviation: ''
category: mathematics
type: basic-concept
difficulty: beginner
summary: 只旋转不拉伸的方阵，三列就是旋转后的新坐标轴，求逆只需转置。
keywords:
  - 旋转矩阵
  - Rotation Matrix
  - SO(3)
  - 姿态
related:
  - matrix
  - vector
  - quaternion
  - homogeneous-transform
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'Modern Robotics: Mechanics, Planning, and Control (Chapter 3)'
    url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics'
    publisher: Cambridge University Press
    year: 2017
  - title: 'Rotations in 3-D'
    url: 'https://www.euclideanspace.com/maths/geometry/rotations/'
    publisher: EuclideanSpace
---
## 一句话认识

旋转矩阵（Rotation Matrix）是把向量绕原点**转过一个角度而不改变长度**的方阵——它的三列就是旋转后的新 x、y、z 轴，撤销旋转只需转置。

## 通俗解释

描述一个朝向，其实只要回答一个问题：坐标系转过去之后，它的三根轴各指向哪里？把三根单位轴分别代入旋转，得到的三个向量按列排好，就是旋转矩阵。所以读旋转矩阵不用计算：第一列是新 x 轴，第二列是新 y 轴，第三列是新 z 轴。

二维中它只由一个角决定：

$$
R(\theta)=\begin{bmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{bmatrix}
$$

逆时针转 $\theta$，把整张坐标轴一起带过去。三维中绕 x、y、z 各转一次，任何朝向都能分解成这样三次基本旋转的乘积。

旋转还能复合：先转一次再转一次，等价于把两个矩阵乘起来。更妙的是它自带捷径——旋转矩阵是正交矩阵，**逆等于转置**，"撤销旋转"几乎不花计算量，这让它在数值计算里特别受欢迎。

不用它会怎样？每旋转一个点都要重写一遍三角公式，旋转十万个点的点云就是十万次；有了它，一次矩阵乘法全部搞定。代价是九个数只表达三个自由度，存在冗余，且反复相乘会积累数值误差。

## 生活中的例子

图像软件里把照片旋转 90°，就是对每个像素坐标乘一个旋转矩阵；3D 游戏里角色的"朝向"存的就是旋转矩阵，镜头环视则是给它不断左乘新矩阵。对应关系是：照片像素对应被旋转的向量，旋转角度对应矩阵本身，连续两次旋转对应两次相乘。局限在于浮点误差会让矩阵慢慢偏离"纯旋转"，图形引擎要定期把它重新正交化。

## 核心原理

旋转矩阵的严格定义是特殊正交群 SO(3)：

$$
R \in SO(3) \iff R^{\top}R = I,\quad \det(R) = +1
$$

- **RᵀR = I**：各列互相正交且为单位长，保证只旋转、不拉伸不剪切
- **det(R) = +1**：保持右手系，排除镜像翻转
- **列即新轴**：第 i 列是旋转后第 i 根坐标轴在原坐标系中的方向
- **逆即转置**：R⁻¹ = Rᵀ，撤销旋转零成本

旋转向量写作 $v' = Rv$；连续两次旋转是 $v' = R_2 R_1 v$，**乘法顺序就是时间顺序**，最右边的先作用。

> **易错点：** 同一个矩阵可以读成"把向量转过去"或"把坐标系换过去"，两种解读（主动变换与被动变换）互为转置，混用会让整条变换链的方向反掉。

## 机器人中的应用

正运动学本质是一串旋转：每个关节贡献一个旋转矩阵，依次相乘得到末端相对于基座的姿态。相机外参也是一个旋转矩阵——它描述相机相对机器人基座的朝向：相机系中的点 $p_c$ 转到世界系是 $p_w = R\,p_c + t$。IMU 的姿态解算内部常用旋转矩阵传播姿态，对人输出时才转成欧拉角。

工程限制有二：九个数携带三个自由度的冗余，存储与插值都不经济；长链相乘后正交性被数值误差破坏，需要定期用 SVD 或 Gram-Schmidt 重新正交化，否则"旋转"里会混进微小缩放。

## 容易混淆的概念

- **一般矩阵**：可包含拉伸、剪切、投影，会改变向量长度；旋转矩阵保长度、保角度，是正交且行列式为 +1 的特殊方阵。
- **欧拉角**：三个数更省，但旋转顺序任意、存在万向节死锁；旋转矩阵无奇点但有冗余，两者可互相转换。

## 延伸阅读

- matrix
- vector
- quaternion
- homogeneous-transform
- kinematics

## 自测题

1. 为什么旋转矩阵的逆等于它的转置？

参考答案：因为它的列是一组标准正交基，RᵀR = I 即 R⁻¹ = Rᵀ，几何上就是"反向转回去"。

2. R 的第二列代表什么？

参考答案：旋转后的新 y 轴在原坐标系中的方向——用 R 乘以单位向量 e₂ 正好取出这一列。
