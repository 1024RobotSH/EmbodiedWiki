---
id: sensor-calibration
title: 传感器标定
english: Sensor Calibration
abbreviation: ''
category: sensors
type: technology
difficulty: beginner
summary: 先量出传感器自身的误差和它与其他传感器的固定位置关系，再让机器人放心用数据的过程。
keywords:
  - 传感器标定
  - Calibration
  - 内参
  - 外参
  - Kalibr
related:
  - imu
  - rgb-camera
  - lidar
  - least-squares
status: published
updatedAt: '2026-12-28'
sources:
  - title: 'A Flexible New Technique for Camera Calibration'
    url: 'https://doi.org/10.1109/34.888718'
    publisher: IEEE Transactions on Pattern Analysis and Machine Intelligence
    year: 2000
  - title: 'Kalibr: Visual-Inertial Calibration Toolbox'
    url: 'https://github.com/ethz-asl/kalibr'
    publisher: ETH Zurich Autonomous Systems Lab
---
## 一句话认识

标定就是机器人动手前先"校秤"：提前量出每个传感器的**固有偏差**，以及各传感器之间的固定安装关系。

## 通俗解释

相机镜头有畸变、陀螺仪有零偏，每个传感器装出来的位置和图纸总有出入。直接拿标称值用，机器人就会差之毫厘、谬以千里。标定要解决的正是这个问题：通过一套已知流程，把"传感器实际看到的世界"反推出来。

常见做法是给传感器看"标准答案"：让相机拍已知尺寸的棋盘格，让 IMU 按特定方式翻转静置，记录读数，再用**最小二乘**解出最吻合的一组参数。相机标定解出内参与畸变，多传感器标定还顺带解出**外参**——两个传感器坐标系之间的相对位姿。

没有标定，视觉测距会偏、里程计会漂、SLAM 建的图会扭曲错位。标定参数通常比较稳定，测一次能长期使用，但传感器摔过、拆修过或更换之后，**必须重新标定**。

## 生活中的例子

洗出来的照片里楼房边缘发弯，就是镜头畸变没被校正的结果；手机出厂时会先标定相机，把直线"掰"回来。机器人开发者也一样：打印一张棋盘格贴在硬纸板上，在镜头前摆几十个姿态，跑一遍标定程序得到参数文件。这个文件会被写进机器人配置里，相当于给每个传感器发一份"视力证明"，之后的测距、建图都以它为准。

## 进阶

### 核心原理

针孔相机模型把三维点投影到像素坐标：

$$
s\begin{bmatrix} u \\ v \\ 1 \end{bmatrix} = K\begin{bmatrix} R & t \end{bmatrix}\begin{bmatrix} X \\ Y \\ Z \\ 1 \end{bmatrix},\quad K=\begin{bmatrix} f_x & 0 & c_x \\ 0 & f_y & c_y \\ 0 & 0 & 1 \end{bmatrix}
$$

- **内参**：焦距 $f_x, f_y$ 与主点 $c_x, c_y$，描述传感器自身的"视力"
- **畸变**：径向 $k_1, k_2, k_3$ 与切向 $p_1, p_2$，描述镜头造成的图像变形
- **外参**：旋转 $R$ 与平移 $t$，描述传感器坐标系相对机体或其他传感器的位姿
- **求解范式**：最小化重投影误差的平方和，本质是最小二乘问题

IMU 标定还要估计零偏（bias）、刻度因子、轴间不正交度与噪声强度，常用 Allan 方差分析。相机-IMU 联合标定则把两者之间的时间偏移也作为参数一起解算。

> **易错点：** 棋盘格打印后起皱、贴纸不平整，"已知尺寸"就不再成立，解出的参数会悄悄失真；传感器被磕碰或更换支架后，旧外参立即作废，必须重标。

### 机器人中的应用

ROS 自带 camera_calibration 工具包，ETH 的 Kalibr 是相机-IMU 联合标定领域的事实标准，广泛用于视觉惯性里程计的初始化。实际项目中，RGB-D 相机与机体、激光雷达与 IMU 之间都要分别标出外参，结果写入 URDF 或传感器 YAML 配置。标定到位后，点云与图像像素的对应误差能从分米级降到厘米级，这是多传感器融合能正常工作的前提。工程上还会用重投影误差、残差图来复核标定质量，误差超标就重做。

### 容易混淆的概念

- **内参 vs 外参**：内参是传感器自身的属性，装在哪里都不变；外参描述安装关系，一动支架就得重标。
- **标定 vs 补偿**：标定是离线量出参数的过程；补偿是运行时拿着参数在线修正读数的动作。
- **单传感器标定 vs 联合标定**：前者只管自己，后者同时解多个传感器之间的位姿与时间偏移。

### 自测题

1. 为什么只拍一个平面的棋盘格，也能完成相机标定？

参考答案：平面在多个不同姿态下提供大量"平面点—像素"对应，结合旋转矩阵正交约束，即可联立解出内参、外参和畸变，这正是张正友方法的核心。

2. 换了一只同型号的新相机，旧的标定文件还能继续用吗？

参考答案：不能。每只镜头的内参、畸变和安装位姿都有个体差异，内参和外参都需要重新标定；只有与镜头无关的机体参数可以沿用。

## 延伸阅读

- imu
- rgb-camera
- lidar
- least-squares
