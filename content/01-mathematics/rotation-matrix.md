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
updatedAt: '2026-12-30'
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

**旋转矩阵**（Rotation Matrix）就是个只转不拉伸的方阵：三列就是转完之后的三根新坐标轴，想撤销这次旋转，把它转置一下。

## 通俗解释

桌上有个杯子，正着放，杯口朝天。你把它侧过身，杯口指向别处。朝向变了，杯子没被压扁，也没被抻长。旋转矩阵描的就是这件事。

要知道朝向转到哪了，只需回答一个问题：三根轴各指向哪儿？把新 x、新 y、新 z 的方向按列排好，矩阵就成了。读它不用算，看列就行。

旋转还能接龙。先转一次，再转一次，等价于两个矩阵相乘。它还有条白送的捷径：旋转矩阵是**正交矩阵**，**逆就是转置**，"撤销"几乎不花计算量。

不用它会怎样？每转一个点都得重写一遍三角公式，十万个点的点云转一次就是十万次。写成矩阵，一次乘法全办完。代价也有：九个数只装三个自由度，有冗余，反复相乘还会把数值误差越攒越多。

## 生活中的例子

手机里那张拍歪的照片，点一下"旋转"就正过来了。几百万个像素坐标，各乘一次同一个旋转矩阵。一秒钟的事。

类比有边界。真实浮点运算下，矩阵乘上几千次就会慢慢偏离"纯旋转"，图形引擎于是定期把它重新正交化。纸面上觉得转置求逆很优雅，跑到芯片里才知道误差会偷偷啃掉精度。

## 进阶

### 核心原理

严格的定义落在特殊正交群 SO(3) 上：

$$
R \in SO(3) \iff R^{\top}R = I,\quad \det(R) = +1
$$

- **RᵀR = I**：各列互相正交、长度都是 1，保证只旋转、不拉伸不剪切
- **det(R) = +1**：守住右手系，把镜像翻转挡在门外
- **列即新轴**：第 i 列是旋转后第 i 根坐标轴在原坐标系里的方向
- **逆即转置**：R⁻¹ = Rᵀ，撤销旋转零成本

二维里只由一个角说了算：

$$
R(\theta)=\begin{bmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{bmatrix}
$$

逆时针转 $\theta$，整张坐标轴跟着一起带走。三维里绕 x、y、z 各转一次，任何朝向都能拆成这三次基本旋转的乘积。

点怎么动？写作 $v' = Rv$；连着转两次是 $v' = R_2 R_1 v$，**乘法顺序就是时间顺序**，最右边那个先动手。

> **易错点：** 同一个矩阵可以读成"把向量转过去"，也可以读成"把坐标系换过去"，这两种解读（主动变换与被动变换）互为转置，混着用会让整条变换链的方向反掉。

### 机器人中的应用

正运动学本质上是一串旋转：每个关节交出一个旋转矩阵，依次相乘得到末端相对基座的姿态。相机外参也是一个旋转矩阵，它说清相机相对基座的朝向，相机系里的点 $p_c$ 转到世界系就是 $p_w = R\,p_c + t$。IMU 解算内部常拿旋转矩阵传播姿态，等人要看的时候才换成欧拉角。

坑出在长链上。九个数背着三个自由度的冗余，存储和插值都不划算；更要命的是乘上几百次后正交性被数值误差磨掉，点云会慢慢"胀"起来——实测两点的距离比实际长 0.5% 都算常见。救法是用 SVD 或 Gram-Schmidt 定期重新正交化，把偷偷混进来的微小缩放按回去。

### 容易混淆的概念

- **一般矩阵**：能塞进拉伸、剪切、投影，向量长度会变；旋转矩阵保长度、保角度，是正交且行列式为 +1 的方阵。
- **欧拉角**：三个数更省，但绕轴顺序要事先约定，某些姿态下两根轴重合，万向节死锁就来了。旋转矩阵没有这种奇点，代价是九个数的冗余。两者可以互相转换——死锁是欧拉角的毛病，不是旋转矩阵的。

### 自测题

1. 为什么旋转矩阵的逆等于它自己的转置？

   **参考答案：因为它的列是一组标准正交基，RᵀR = I 就等价于 R⁻¹ = Rᵀ，几何上就是"反向转回去"。**

2. R 的第二列代表什么？

   **参考答案：旋转后新 y 轴在原坐标系里的方向——用 R 乘单位向量 e₂，正好把这一列取出来。**

## 延伸阅读

- matrix
- vector
- quaternion
- homogeneous-transform
- kinematics
