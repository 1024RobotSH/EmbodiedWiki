---
id: matrix
title: 矩阵
english: Matrix
abbreviation: ''
category: mathematics
type: basic-concept
difficulty: beginner
summary: 由数字按行列排列的数学结构，用于组织数据、表达线性变换和坐标变换。
keywords:
  - 矩阵
  - Matrix
  - 线性代数
  - 坐标变换
related:
  - vector
  - kinematics
  - tf
status: published
updatedAt: '2026-12-27'
sources:
  - title: Linear Algebra (18.06SC, Fall 2011)
    url: 'https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/'
    publisher: MIT OpenCourseWare
    year: 2011
  - title: 'Modern Robotics: Mechanics, Planning, and Control'
    url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics'
    publisher: Cambridge University Press
    year: 2017
---
## 一句话认识

矩阵（Matrix）是由数字按照行和列排列形成的数学结构，可以用来**组织数据、描述线性关系和表示坐标变换**。

## 通俗解释

可以把矩阵理解成一个按行列排列的数字表格，但它不仅仅是表格，还可以表示一种**数学运算和变换关系**。多个变换可以复合成一个矩阵，让复杂的空间计算变得可组合、可编程。

## 生活中的例子

一张包含多行多列数字的成绩表，可以直观帮助理解矩阵的数据排列形式。注意：成绩表只是排列形式的类比，**不代表矩阵的全部数学含义**。

## 核心原理

其基本关系可表示为：

$$
A = [ aᵢⱼ ]   (i = 1…m, j = 1…n)
$$

- **i**：元素所在的行
- **j**：元素所在的列
- **aᵢⱼ**：第 i 行、第 j 列的元素

> **易错点：** 矩阵乘法不满足交换律，AB 与 BA 通常不相等；在机器人坐标变换中，乘法顺序直接决定变换的先后。

## 机器人中的应用

机器人运动学中经常使用矩阵描述**坐标变换**：例如把相机坐标系中检测到的物体位置，转换到机器人基座坐标系，供机械臂抓取使用。

位姿常用 4×4 齐次变换矩阵同时表达旋转与平移，是 **TF2**、**URDF** 与运动学计算的共同语言。

## 容易混淆的概念

- **向量**：描述大小和方向的量，可看作只有一列（或一行）的特殊矩阵。
- **张量**：矩阵向更高维度的推广，可表示多维数组。

## 延伸阅读

- vector
- kinematics
- tf
