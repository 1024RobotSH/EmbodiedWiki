---
id: xacro-sdf
title: Xacro 与 SDF 建模
english: Xacro and SDF Robot Description
abbreviation: ''
category: robot-development
type: framework
difficulty: beginner
summary: 用 Xacro 宏把机器人结构参数化生成 URDF，并用 SDF 描述带仿真物理属性的世界与模型，是仿真与真机共用的描述基础。
keywords:
  - Xacro
  - SDF
  - URDF
  - 参数化建模
related:
  - urdf
  - gazebo
  - isaac-sim
  - mujoco
status: published
updatedAt: '2026-12-30'
sources:
  - title: 'ROS 2 Documentation: Using Xacro to Generate URDF'
    url: 'https://docs.ros.org/en/rolling/Tutorials/Intermediate/URDF/Using-Xacro.html'
    publisher: Open Robotics
    year: 2024
  - title: 'SDFormat Specification'
    url: 'https://sdformat.org/spec'
    publisher: Open Robotics
    year: 2024
---
## 一句话认识

Xacro 是 URDF 的**宏语言外挂**，让重复连杆不用复制粘贴；SDF 是仿真世界的**完整描述格式**，除了几何还写清质量、惯量、摩擦与传感器。

## 通俗解释

一个四足机器人十二条腿，每条连杆尺寸一样只有安装角度不同，手写 URDF 要复制十二遍，改一个尺寸改十二处。**Xacro 提供变量、宏、条件与数学表达式，写一次模板传不同参数就生成全部**。而 URDF 只管运动学与外观，到了仿真器里还需要质量、惯量、碰撞与摩擦参数，SDF 把这些补全，还能描述灯光、地形与世界。

## 生活中的例子

像服装定制：Xacro 是那份带变量尺码的版型，输入肩宽袖长就出整件；SDF 则是连面料成分、洗涤温度、耐磨等级都写全的成衣标签，工厂拿到就能直接生产。

## 进阶

### 核心原理

Xacro 在 XML 之上提供 property、macro、include、if/unless 与表达式求值，展开后输出标准 URDF。SDF 用 model、link、collision、visual、inertial、sensor、joint 等元素描述实体，支持嵌套模型与插件，仿真器据此建立刚体、碰撞体与传感器模型。

- **参数集中定义**：把尺寸、质量、关节限位写成顶部变量，生成时统一改动，避免多处不一致。
- **惯量必须自洽**：惯性矩阵要正定且与几何体积匹配，手工填写常出现不合理的惯量比导致仿真抖动。
- **碰撞体可简化**：视觉网格精细渲染，碰撞体用凸包或圆柱包装，否则接触计算慢且容易穿模。

### 机器人中的应用

团队常维护一份参数化的机器人描述仓库：同一份 Xacro 通过参数生成不同型号或不同腿长的构型，同时导出 SDF 供仿真与世界描述使用，保证导航、运动学与仿真用同一套几何与关节定义，减少真机与仿真不一致。

在真实项目里评估Xacro 与 SDF 建模是否值得采用，通常先明确它要解决的瓶颈与可接受的代价，再用最小可行实验验证假设，最后把它放进完整系统做联调，观察它对成功率、延迟、稳定性与维护成本的实际影响。

对初学者来说，更稳妥的路径是先弄清Xacro与SDF各自解决哪一段问题，再回到具体任务里对照：输入是什么、输出是什么、失败时会出现什么现象。把这条链子理顺之后，再看公式和实现细节，理解会牢靠得多。

> **易错点：** 把视觉网格直接当碰撞体使用。高精度网格不仅拖慢碰撞检测，还会因为非凸形状产生异常接触力，使仿真中的机器人莫名弹起。

### 容易混淆的概念

- URDF：面向运动学与可视化的树形描述，只能表示单根树结构，缺少世界与摩擦等仿真属性。
- 模型文件格式：如 OBJ、STL、DAE 只描述几何外观，不含关节、质量与动力学信息。

### 自测题

1. Xacro 相比直接写 URDF 的核心优势是什么？

   **参考答案：它支持变量、宏与条件，能把重复结构参数化，改一处即可全局生效，显著降低维护成本与出错概率。**

2. 为什么仿真中碰撞体要单独简化而不是直接用视觉网格？

   **参考答案：简化碰撞体计算更快、接触更稳定，能避免非凸高精度网格导致的穿模和异常接触力。**

## 延伸阅读

- urdf
- gazebo
- isaac-sim
- mujoco
