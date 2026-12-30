---
id: nerf-3dgs
title: NeRF 与三维高斯泼溅
english: NeRF and 3D Gaussian Splatting
abbreviation: ''
category: perception
type: technology
difficulty: advanced
summary: 用多视角图像重建可新视角渲染的三维场景表示，NeRF 基于隐式辐射场，3D 高斯泼溅用显式高斯椭球实现实时渲染。
keywords:
  - NeRF
  - 3D Gaussian Splatting
  - 新视角合成
  - 三维重建
related:
  - reconstruction-3d
  - camera-model
  - pose-6d
  - synthetic-data
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis'
    url: 'https://arxiv.org/abs/2003.08934'
    publisher: ECCV
    year: 2020
  - title: '3D Gaussian Splatting for Real-Time Radiance Field Rendering'
    url: 'https://arxiv.org/abs/2308.04079'
    publisher: SIGGRAPH
    year: 2023
---
## 一句话认识

NeRF 与三维高斯泼溅，就是**用一圈照片把场景变成可以自由漫游的三维模型**：NeRF 把场景藏进神经网络里按需渲染，3DGS 用一堆带颜色和透明度的高斯椭球直接摆在空间里。

## 通俗解释

传统三维重建输出网格或点云，纹理与反光难还原。NeRF 把场景表示成连续辐射场：给定空间位置和观察方向，网络输出颜色与密度，沿光线积分得到像素颜色。训练时用多视角照片与相机位姿优化，之后可从任意新角度渲染，**但渲染慢**。3D 高斯泼溅改用显式高斯基元表示场景，通过可微光栅化实现实时高帧率渲染，训练与编辑也更方便。两者都依赖准确的相机位姿与足够视角覆盖。

## 生活中的例子

你给房间拍几十张照片，软件生成一个可以在里面自由转动视角的三维场景，甚至能看见你没拍到的角度，这就是 NeRF 类技术。**机器人也可以先扫描工位重建三维场景，再在虚拟场景里规划抓取或做仿真训练**。

## 进阶

### 核心原理

NeRF 用隐式函数表示体密度与视角相关颜色并做体渲染积分；3DGS 用显式各向异性高斯椭球与可微光栅化渲染，再通过梯度优化位置、协方差、颜色与不透明度。

- NeRF 需要已知相机位姿，常用 COLMAP 等运动恢复结构方法估计。
- 3DGS 以椭球面的可微投影与排序混合渲染，速度远高于体素采样。
- 静态假设与精确位姿是共同前提，动态场景需额外建模时间维度。

### 机器人中的应用

机器人用多视角重建工位与物体资产，导入仿真器生成合成数据；抓取前用新视角渲染提升位姿估计；数字孪生用 3DGS 做实时可视化。工程坑包括相机位姿不准导致重建模糊、反光与透明物破坏多视角一致性、以及场景规模大时内存与渲染开销激增。生产使用前要检查几何表面能否直接用于碰撞与规划。

在真实项目里评估NeRF 与三维高斯泼溅是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

> **易错点：** 把重建出来能看的场景直接当精确几何用。渲染好看不代表网格准确，碰撞检测与尺寸测量仍需专门验证。

### 容易混淆的概念

- NeRF：隐式神经辐射场表示，通过体渲染合成新视角图像。
- 3D 高斯泼溅：显式高斯椭球集合表示，渲染快且可编辑，适合实时应用。

### 自测题

1. NeRF 与 3DGS 的核心区别是什么？

   **参考答案：NeRF 是隐式神经网络查询密度与颜色，渲染需大量采样较慢；3DGS 用显式高斯基元并光栅化，渲染实时且便于编辑。**

2. 为什么重建需要相机位姿？

   **参考答案：多视角图像只有在已知观察位置与方向时才能一致地反推出三维几何与颜色。**

## 延伸阅读

- reconstruction-3d
- camera-model
- pose-6d
- synthetic-data
