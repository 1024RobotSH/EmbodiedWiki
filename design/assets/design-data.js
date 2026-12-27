/* ============================================================

   具知 Embodied Wiki · UI 设计稿数据

   复用 prototype/assets/data.js 的 12 领域 / 60 知识点真实数据

   published 对应规范第 3 节首批 12 篇样板文章

   ============================================================ */

window.DESIGN = window.DESIGN || {};


window.DESIGN.categories = [

  { id: "mathematics", order: 1, name: "数学基础", en: "Mathematics", icon: "Sigma", grad: "g1", desc: "理解机器人运动分析、状态估计、控制算法和人工智能所需的数学基础。" },

  { id: "mechanics", order: 2, name: "机械与机器人", en: "Mechanics & Robotics", icon: "Bot", grad: "g2", desc: "认识机器人的基本结构、运动形式和机械运动规律。" },

  { id: "embedded", order: 3, name: "电子与嵌入式", en: "Electronics & Embedded", icon: "Cpu", grad: "g3", desc: "了解机器人底层电子系统、控制芯片和通信接口。" },

  { id: "motors", order: 4, name: "电机与驱动", en: "Motors & Drives", icon: "Fan", grad: "g4", desc: "理解机器人如何通过电机和驱动系统产生运动。" },

  { id: "sensors", order: 5, name: "传感器", en: "Sensors", icon: "Radio", grad: "g5", desc: "认识机器人获取环境信息和自身运动状态的方式。" },

  { id: "perception", order: 6, name: "机器视觉与感知", en: "Vision & Perception", icon: "Eye", grad: "g1", desc: "理解机器人如何从图像和感知数据中提取有用信息。" },

  { id: "navigation", order: 7, name: "定位与导航", en: "Localization & Navigation", icon: "MapPin", grad: "g3", desc: "理解机器人如何确定自身位置、建立地图并规划移动。" },

  { id: "control", order: 8, name: "运动规划与控制", en: "Planning & Control", icon: "SlidersHorizontal", grad: "g2", desc: "理解机器人如何从目标出发生成轨迹并执行控制。" },

  { id: "ai", order: 9, name: "人工智能", en: "Artificial Intelligence", icon: "Brain", grad: "g4", desc: "了解机器学习、深度学习和智能决策的基本方法。" },

  { id: "foundation-models", order: 10, name: "大模型与具身模型", en: "Foundation Models", icon: "Sparkles", grad: "g6", desc: "理解大模型如何参与机器人的感知、理解和行动。" },

  { id: "robot-development", order: 11, name: "机器人开发", en: "Robotics Development", icon: "CodeXml", grad: "g5", desc: "了解机器人软件系统的开发框架、描述格式和工具链。" },

  { id: "simulation", order: 12, name: "仿真与训练", en: "Simulation & Training", icon: "MonitorPlay", grad: "g1", desc: "理解机器人在虚拟环境中的建模、仿真、训练与现实迁移。" }

];


// [id, title, english, abbreviation, category, type, difficulty, summary, published, keywords]

window.DESIGN.items = [

["vector","向量","Vector","","mathematics","basic-concept","beginner","同时具有大小和方向的数学对象，是描述位置、速度和力的基本语言。",0,["向量", "Vector", "方向", "线性代数"]],

["matrix","矩阵","Matrix","","mathematics","basic-concept","beginner","由数字按行列排列的数学结构，用于组织数据、表达线性变换和坐标变换。",1,["矩阵", "Matrix", "线性代数", "坐标变换"]],

["calculus","微积分","Calculus","","mathematics","basic-concept","beginner","研究变化率与累积量的数学工具，是运动描述和优化算法的基础。",0,["微积分", "Calculus", "导数", "积分"]],

["probability","概率论","Probability","","mathematics","basic-concept","beginner","描述不确定性和随机事件的数学语言，是状态估计与滤波的核心。",0,["概率", "Probability", "不确定性", "贝叶斯"]],

["optimization","优化理论","Optimization","","mathematics","basic-concept","beginner","在约束条件下寻找更优解的方法体系，贯穿控制、规划与模型训练。",0,["优化", "Optimization", "梯度下降", "约束"]],


["dof","自由度","Degree of Freedom","DOF","mechanics","basic-concept","beginner","描述一个刚体或机构能够独立运动的方向数量，是刻画机器人运动能力的基本指标。",1,["自由度", "DOF", "独立运动"]],

["joint","关节","Joint","","mechanics","basic-concept","beginner","连接机器人连杆并提供相对运动能力的部件，决定运动形式。",0,["关节", "Joint", "转动副", "移动副"]],

["link","连杆","Link","","mechanics","basic-concept","beginner","连接机器人关节之间的刚性结构，与关节共同构成运动链。",0,["连杆", "Link", "运动链", "刚性"]],

["kinematics","运动学","Kinematics","","mechanics","basic-concept","beginner","研究物体如何运动而不考虑力的学科，是机器人位置分析的基础。",0,["运动学", "Kinematics", "正运动学", "逆运动学"]],

["dynamics","动力学","Dynamics","","mechanics","basic-concept","intermediate","研究力、力矩与运动之间关系的学科，用于精确控制和仿真。",0,["动力学", "Dynamics", "力矩", "惯量"]],


["mcu","微控制器","Microcontroller Unit","MCU","embedded","hardware","beginner","集成处理器、存储器和外设接口的芯片，负责执行底层实时控制任务。",0,["微控制器", "MCU", "嵌入式", "单片机"]],

["adc","模数转换","Analog-to-Digital Converter","ADC","embedded","technology","beginner","把连续变化的模拟信号转换为数字数据的过程，是传感器接入系统的前提。",0,["模数转换", "ADC", "采样", "量化"]],

["pwm","脉宽调制","Pulse Width Modulation","PWM","embedded","technology","beginner","通过调节方波脉冲的占空比来控制平均输出能量，是电机和电源控制中最常用的数字调制方式。",1,["脉宽调制", "PWM", "占空比"]],

["gpio","通用输入输出","General Purpose Input/Output","GPIO","embedded","hardware","beginner","可灵活配置为输入或输出的数字信号引脚，是嵌入式系统交互的基础接口。",0,["GPIO", "输入输出", "数字信号", "引脚"]],

["can","CAN 总线","Controller Area Network","CAN","embedded","technology","intermediate","一种高可靠的串行通信总线，广泛用于机器人和车辆内部设备间的实时通信。",0,["CAN", "总线", "通信", "控制器局域网"]],


["servo-motor","伺服电机","Servo Motor","","motors","hardware","beginner","带位置反馈、可精确控制角度和速度的闭环电机系统，是关节驱动的主力。",0,["伺服电机", "Servo", "闭环", "位置控制"]],

["bldc","无刷直流电机","Brushless DC Motor","BLDC","motors","hardware","beginner","用电子换向代替电刷的永磁电机，效率高、寿命长，广泛用于无人机和关节。",0,["无刷电机", "BLDC", "电子换向", "永磁"]],

["encoder","编码器","Encoder","","motors","hardware","beginner","测量电机轴或关节位置与速度的传感器，是闭环反馈的关键器件。",0,["编码器", "Encoder", "位置反馈", "光电"]],

["foc","磁场定向控制","Field-Oriented Control","FOC","motors","algorithm","intermediate","将电机电流分解为励磁与转矩两个分量分别控制，实现交流电机平滑高效驱动的控制方法。",1,["FOC", "磁场定向控制", "转矩控制"]],

["motor-drive","电机驱动器","Motor Drive","","motors","hardware","beginner","接收控制指令并为电机提供合适功率与换向的电子装置。",0,["驱动器", "Motor Drive", "电调", "功率"]],


["rgb-camera","RGB 相机","RGB Camera","","sensors","hardware","beginner","采集普通彩色图像的传感器，是机器视觉系统最常见的信息来源。",0,["RGB相机", "摄像头", "彩色图像"]],

["depth-camera","深度相机","Depth Camera","","sensors","hardware","beginner","同时获取彩色图像与每个像素距离信息的传感器，让机器人理解三维场景。",0,["深度相机", "Depth Camera", "结构光", "ToF", "相机距离", "深度信息"]],

["imu","惯性测量单元","Inertial Measurement Unit","IMU","sensors","hardware","beginner","集成加速度计和陀螺仪（常含磁力计）的传感器模块，用于测量物体的加速度、角速度与姿态变化。",1,["IMU", "惯性测量单元", "加速度计", "陀螺仪"]],

["lidar","激光雷达","LiDAR","","sensors","hardware","beginner","通过发射激光并测量回波时间获取周围环境精确距离信息的传感器。",0,["激光雷达", "LiDAR", "测距", "扫描"]],

["force-torque-sensor","力/力矩传感器","Force/Torque Sensor","F/T","sensors","hardware","intermediate","测量作用于其上的力和力矩的传感器，让机器人具备触觉级别的交互感知。",0,["力传感器", "力矩传感器", "F/T", "柔顺交互"]],


["image-recognition","图像识别","Image Recognition","","perception","algorithm","beginner","判断图像中包含什么内容或属于哪个类别的技术。",0,["图像识别", "分类", "Image Recognition"]],

["object-detection","目标检测","Object Detection","","perception","algorithm","beginner","在图像或点云中定位并识别出感兴趣目标的技术，输出类别和边界框，是机器人视觉感知的核心环节。",1,["目标检测", "Object Detection", "边界框"]],

["image-segmentation","图像分割","Image Segmentation","","perception","algorithm","intermediate","把图像按像素划分为不同目标或区域，实现精细的场景理解。",0,["图像分割", "Segmentation", "语义分割", "实例分割"]],

["point-cloud","点云","Point Cloud","","perception","basic-concept","beginner","由大量三维空间点构成的数据形式，是激光雷达和深度相机的直接输出。",0,["点云", "Point Cloud", "三维", "LiDAR"]],

["pose-estimation","位姿估计","Pose Estimation","","perception","algorithm","intermediate","估计物体或人体在空间中的位置和姿态，支撑抓取与交互。",0,["位姿估计", "Pose", "6D", "姿态"]],


["slam","同步定位与建图","Simultaneous Localization and Mapping","SLAM","navigation","algorithm","intermediate","机器人在未知环境中一边估计自身位置、一边构建环境地图的能力，是自主移动的基石技术。",1,["SLAM", "同步定位与建图", "建图", "定位"]],

["odometry","里程计","Odometry","","navigation","basic-concept","beginner","根据轮速或运动测量信息累计推算位置变化，是相对定位的基本手段。",0,["里程计", "Odometry", "航迹推算", "轮速"]],

["mapping","地图构建","Mapping","","navigation","basic-concept","beginner","把环境信息组织成机器人可用于定位与规划的地图表示。",0,["地图", "Mapping", "栅格地图", "占据栅格"]],

["path-search","路径搜索","Path Search","","navigation","algorithm","beginner","在地图或状态空间中寻找从起点到终点的可行路径的算法族。",0,["路径搜索", "A*", "Dijkstra", "规划"]],

["obstacle-avoidance","避障","Obstacle Avoidance","","navigation","algorithm","beginner","感知动态或未知障碍并实时调整运动以避免碰撞的能力。",0,["避障", "Obstacle Avoidance", "碰撞", "局部规划"]],


["pid","PID 控制","PID Control","PID","control","algorithm","beginner","根据目标与实际的偏差及其变化趋势调节输出，是机器人最常用的基础控制器。",1,["PID", "比例积分微分", "控制器", "闭环控制"]],

["mpc","模型预测控制","Model Predictive Control","MPC","control","algorithm","advanced","利用系统模型预测未来行为并滚动优化控制输入，擅长处理约束。",0,["MPC", "模型预测控制", "滚动优化", "约束"]],

["trajectory-planning","轨迹规划","Trajectory Planning","","control","algorithm","intermediate","生成随时间变化的位置、速度与加速度参考，让机器人平滑地完成运动。",0,["轨迹规划", "Trajectory", "时间参数化", "样条"]],

["impedance-control","阻抗控制","Impedance Control","","control","algorithm","advanced","让机器人末端呈现期望的力与运动动态关系，实现柔顺的物理交互。",0,["阻抗控制", "Impedance", "柔顺", "力位混合"]],

["admittance-control","导纳控制","Admittance Control","","control","algorithm","advanced","根据测量到的外部作用力计算期望运动，是位置控制机器人实现柔顺的常用方式。",0,["导纳控制", "Admittance", "力控", "柔顺交互"]],


["machine-learning","机器学习","Machine Learning","ML","ai","basic-concept","beginner","让模型从数据中自动学习规律并做出预测或决策的方法体系。",0,["机器学习", "ML", "训练", "泛化"]],

["deep-learning","深度学习","Deep Learning","DL","ai","basic-concept","beginner","使用多层神经网络自动学习数据分层表示的机器学习分支。",0,["深度学习", "Deep Learning", "神经网络", "端到端"]],

["reinforcement-learning","强化学习","Reinforcement Learning","RL","ai","basic-concept","beginner","智能体通过与环境交互、根据奖励反馈不断试错来学习最优行为策略的机器学习范式。",1,["强化学习", "RL", "奖励", "试错"]],

["imitation-learning","模仿学习","Imitation Learning","IL","ai","algorithm","intermediate","从人类示范数据中学习执行策略，避免大规模奖励设计的方法。",0,["模仿学习", "Imitation", "示范", "示教"]],

["neural-network","神经网络","Neural Network","NN","ai","basic-concept","beginner","由大量简单计算单元分层连接构成的模型结构，是深度学习的基石。",0,["神经网络", "Neural Network", "感知机", "反向传播"]],


["llm","大语言模型","Large Language Model","LLM","foundation-models","technology","beginner","基于海量文本预训练、能理解和生成自然语言的大规模模型。",0,["LLM", "大语言模型", "GPT", "语言模型"]],

["vlm","视觉语言模型","Vision-Language Model","VLM","foundation-models","technology","beginner","能同时处理图像与文本信息、实现看图问答的多模态模型。",0,["VLM", "视觉语言模型", "多模态"]],

["vla","视觉语言动作模型","Vision-Language-Action Model","VLA","foundation-models","technology","intermediate","把视觉感知、语言理解与机器人动作输出连接起来的多模态模型，让机器人能按指令完成开放任务。",1,["VLA", "视觉语言动作", "具身智能", "RT-2"]],

["transformer","Transformer","Transformer","","foundation-models","algorithm","intermediate","基于自注意力机制的神经网络架构，是现代大模型的统一基础。",0,["Transformer", "注意力机制", "Attention"]],

["diffusion-policy","扩散策略","Diffusion Policy","DP","foundation-models","algorithm","advanced","用扩散生成模型从观测生成机器人动作序列的策略学习方法。",0,["扩散策略", "Diffusion Policy", "生成模型", "动作生成"]],


["ros2","ROS 2","Robot Operating System 2","ROS 2","robot-development","framework","beginner","机器人软件开发的开源中间件框架，提供节点通信、设备抽象、功能包生态和大量工具链。",1,["ROS2", "ROS", "机器人操作系统", "节点", "话题"]],

["moveit2","MoveIt 2","MoveIt 2","","robot-development","framework","intermediate","ROS 2 生态中用于机械臂运动规划与操作的框架。",0,["MoveIt", "运动规划", "机械臂", "碰撞检测"]],

["urdf","统一机器人描述格式","Unified Robot Description Format","URDF","robot-development","framework","beginner","用 XML 描述机器人连杆、关节和物理属性的标准格式。",0,["URDF", "机器人描述", "XML", "模型"]],

["tf","坐标变换系统","TF / TF2","TF2","robot-development","framework","intermediate","ROS 中管理机器人各坐标系之间时空变换关系的系统。",0,["TF", "TF2", "坐标系", "坐标变换"]],

["rviz","ROS 可视化工具","RViz","RViz","robot-development","platform","beginner","用于实时显示机器人模型、传感器数据和环境的可视化工具。",0,["RViz", "可视化", "ROS", "调试"]],


["mujoco","MuJoCo","Multi-Joint dynamics with Contact","MuJoCo","simulation","platform","intermediate","以高精度接触和动力学仿真著称的物理引擎，广泛用于机器人研究。",0,["MuJoCo", "物理引擎", "接触仿真", "动力学"]],

["isaac-sim","Isaac Sim","NVIDIA Isaac Sim","","simulation","platform","intermediate","NVIDIA 面向机器人开发的仿真平台，支持传感器仿真与大规模并行训练。",0,["Isaac Sim", "NVIDIA", "仿真平台", "Omniverse"]],

["sim2real","仿真到现实迁移","Sim-to-Real Transfer","Sim2Real","simulation","technology","intermediate","把在仿真环境中学到或验证的策略、模型和能力迁移到真实机器人上的方法与挑战。",1,["Sim2Real", "仿真迁移", "现实差距"]],

["domain-randomization","域随机化","Domain Randomization","DR","simulation","algorithm","intermediate","在训练中随机化仿真条件，迫使模型学习对现实变化鲁棒的能力。",0,["域随机化", "Domain Randomization", "鲁棒", "仿真差距"]],

["digital-twin","数字孪生","Digital Twin","","simulation","basic-concept","intermediate","与物理实体实时同步的高保真数字模型，用于监测、仿真与预测。",0,["数字孪生", "Digital Twin", "实时同步", "镜像"]]

];


window.DESIGN.recommended = ["pid", "slam", "vla", "ros2", "reinforcement-learning"];


// 首批 12 篇样板文章的详情页展示内容（设计稿用精要版，结构对应规范第 4 节）

window.DESIGN.articles = {

  pid: {

    intro: "PID 控制（Proportional-Integral-Derivative Control）是一种根据目标值与实际值之间的误差，按<strong>比例、积分、微分</strong>三种方式计算调节量的闭环控制方法。",

    plain: ["想象你在调节淋浴水温：水太凉就把龙头往热水方向拧，拧的幅度取决于<strong>差多少度</strong>——这就是比例作用；如果发现水温一直偏凉，哪怕只差一点点，你会再补一点直到不凉——这就是积分作用在消除<strong>长期偏差</strong>；如果水温正在快速变热，你会提前收手防止烫到——这就是微分作用在<strong>预判趋势</strong>。", "PID 控制器把这三件事同时做成数学计算：偏差越大输出越强（P）、偏差积累久了额外补偿（I）、偏差变化太快时提前减速（D）。它不需要被控对象的精确模型，简单、鲁棒、极其常用。"],

    example: ["最贴近生活的例子就是<strong>调节淋浴水温</strong>；无人机能悬停在几乎固定的高度，也依赖类似思路：高度偏低就加大油门，接近目标时收油门防止冲过头。", "注意：人的调节靠经验和直觉，而 PID 是按固定公式计算三个分量，两者只是结构上相似，<strong>不能等同</strong>。"],

    formula: "u(t) = K_p e(t) + K_i ∫₀ᵗ e(τ) dτ + K_d de(t)/dt",

    vars: [["u(t)", "控制器输出（如电机目标转速、阀门开度）"], ["e(t)", "目标值与实际测量值之间的误差"], ["K_p", "比例系数：误差越大，调节越猛"], ["K_i", "积分系数：消除稳态误差，过大会引起超调"], ["K_d", "微分系数：抑制误差变化趋势，减小超调"]],

    tip: "<b>整定要点：</b>只有比例项往往存在消除不掉的稳态误差；加入积分项可消除它，但会带来超调风险；微分项通过预判趋势抑制超调。三个系数的整定是工程实践的关键。",

    robot: ["PID 几乎贯穿机器人的各个控制环节：<strong>旋转关节角度控制、移动底盘速度控制、无人机姿态与高度稳定</strong>，都常用 PID 或其串级结构。", "典型链路是：<span class='keyword'>编码器或 IMU</span> 测出当前状态 → 控制器计算与目标的误差 → PID 输出 <span class='keyword'>PWM</span> 或电流指令 → 电机驱动器执行 → 传感器再次反馈。在机械臂抓取、云台防抖、自平衡小车中，PID 通常作为最底层的快速回路运行。"],

    compare: [["运动学", "研究物体如何运动，不直接考虑产生运动的力。"], ["动力学", "研究力、力矩与运动的关系，用于精确建模与控制。"]],

    related: ["mpc", "encoder", "foc", "trajectory-planning"]

  },

  matrix: {

    intro: "矩阵（Matrix）是由数字按照行和列排列形成的数学结构，可以用来<strong>组织数据、描述线性关系和表示坐标变换</strong>。",

    plain: ["可以把矩阵理解成一个按行列排列的数字表格，但它不仅仅是表格，还可以表示一种<strong>数学运算和变换关系</strong>。多个变换可以复合成一个矩阵，让复杂的空间计算变得可组合、可编程。"],

    example: ["一张包含多行多列数字的成绩表，可以直观帮助理解矩阵的数据排列形式。注意：成绩表只是排列形式的类比，<strong>不代表矩阵的全部数学含义</strong>。"],

    formula: "A = [ aᵢⱼ ]   (i = 1…m, j = 1…n)",

    vars: [["i", "元素所在的行"], ["j", "元素所在的列"], ["aᵢⱼ", "第 i 行、第 j 列的元素"]],

    tip: "<b>易错点：</b>矩阵乘法不满足交换律，AB 与 BA 通常不相等；在机器人坐标变换中，乘法顺序直接决定变换的先后。",

    robot: ["机器人运动学中经常使用矩阵描述<strong>坐标变换</strong>：例如把相机坐标系中检测到的物体位置，转换到机器人基座坐标系，供机械臂抓取使用。", "位姿常用 4×4 齐次变换矩阵同时表达旋转与平移，是 <span class='keyword'>TF2</span>、<span class='keyword'>URDF</span> 与运动学计算的共同语言。"],

    compare: [["向量", "描述大小和方向的量，可看作只有一列（或一行）的特殊矩阵。"], ["张量", "矩阵向更高维度的推广，可表示多维数组。"]],

    related: ["vector", "kinematics", "tf"]

  },

  dof: {

    intro: "自由度（Degree of Freedom，DOF）是描述一个系统能够<strong>独立运动的方向或参数数量</strong>的指标。",

    plain: ["平面上的一个小方块可以左右、上下移动，还能原地转动，一共 3 个自由度；空间中的刚体则有 6 个自由度——三个平移加三个旋转。自由度越多，机器人越灵活，但控制与建模也越复杂。"],

    example: ["人的手臂从肩到手有多个关节，能把手伸到空间中几乎任意位置并调整朝向，本质上是<strong>多个关节共同提供多个自由度</strong>。"],

    formula: "", vars: [],

    tip: "<b>注意：</b>自由度数量不等于关节数量；当关节之间存在几何约束或冗余时，两者可能不同。",

    robot: ["六轴机械臂的「6 轴」正是指 <strong>6 个自由度</strong>，足以让末端达到空间任意位姿；七轴机械臂多出的一个自由度称为冗余自由度，可用于避障和绕开奇异位形。"],

    compare: [["关节", "连接连杆并提供相对运动的部件，是自由度的物理来源。"], ["冗余自由度", "超过完成任务所需的最小自由度，用于提升灵活性与避障能力。"]],

    related: ["joint", "link", "kinematics"]

  },

  pwm: {

    intro: "脉宽调制（Pulse Width Modulation，PWM）是通过改变方波脉冲的<strong>占空比</strong>来控制平均输出能量的数字调制方式。",

    plain: ["开关以极快速度反复通断，如果「开」的时间占比大，平均输出就高；占比小，平均输出就低。数字电路只有开和关两种状态，PWM 用时间比例巧妙地实现了<strong>连续可调的模拟效果</strong>。"],

    example: ["调光台灯常用 PWM：肉眼看不到快速闪烁，只感觉到亮度随占空比变化；风扇调速也是同样原理。"],

    formula: "平均输出 ≈ 占空比 × 满幅输出，  占空比 = t_on / T",

    vars: [["t_on", "一个周期内高电平持续时间"], ["T", "PWM 周期（T = 1 / 频率）"]],

    tip: "<b>设计要点：</b>PWM 频率需足够高以避免可见闪烁或电机啸叫，但过高会增大开关损耗。",

    robot: ["微控制器通过 PWM 向<span class='keyword'>电机驱动器</span>发送指令，调节电机平均电压与转速；同时 PWM 也用于舵机角度控制（靠特定脉宽编码目标角度）和 LED 状态指示。"],

    compare: [["ADC", "把连续的模拟信号转成数字值，方向与 PWM 相反。"], ["DAC", "直接输出连续电压，而 PWM 靠平均效果等效输出。"]],

    related: ["mcu", "motor-drive", "foc"]

  },

  foc: {

    intro: "磁场定向控制（Field-Oriented Control，FOC）把电机电流分解为<strong>励磁分量与转矩分量</strong>分别控制，实现平滑高效的交流电机驱动。",

    plain: ["传统控制只粗放地给电机加电压，而 FOC 借助坐标变换，把快速变化的三相电流「拉直」成两个便于控制的直流量：一个管磁场强弱，一个管输出力矩，像控制直流电机一样精确。"],

    example: ["电动自行车起步顺滑、低速不抖动、效率高，背后通常离不开 FOC；与之相对，简单方波驱动在低速时容易有顿挫感。"],

    formula: "", vars: [],

    tip: "<b>前提：</b>FOC 依赖准确的转子位置反馈（如编码器）与足够快的电流采样，否则坐标变换会失准。",

    robot: ["无刷直流电机（BLDC）与永磁同步电机在机器人关节中广泛采用 FOC，配合<span class='keyword'>编码器</span>与 <span class='keyword'>PID</span> 电流环，可获得低速大转矩、低噪声与高效率的关节驱动。"],

    compare: [["PWM 方波驱动", "实现简单、成本低，但转矩脉动与噪声较大。"], ["FOC", "控制精细、效率高，但需要位置反馈与更高算力。"]],

    related: ["bldc", "encoder", "pid"]

  },

  imu: {

    intro: "惯性测量单元（Inertial Measurement Unit，IMU）是集成<strong>加速度计、陀螺仪</strong>（常含磁力计）的传感器模块，用于测量加速度、角速度与姿态变化。",

    plain: ["加速度计感知「被推了一下」和重力方向，陀螺仪感知「转得多快」，两者结合就能持续推算机器人当前的倾角与朝向，不依赖外部信号，响应极快。"],

    example: ["手机自动横竖屏切换、计步，靠的就是内置 IMU；balance 车能保持直立，也需要 IMU 实时感知倾斜。"],

    formula: "", vars: [],

    tip: "<b>局限：</b>IMU 的原始积分会随时间累积漂移，因此常与里程计、视觉或 GNSS 做传感器融合。",

    robot: ["IMU 用于机器人<strong>姿态估计、运动状态感知和传感器融合</strong>：在 <span class='keyword'>SLAM</span> 中为激光雷达或视觉里程计提供高频运动先验，在双足与四足机器人中支撑平衡控制。"],

    compare: [["加速度计", "测线加速度与重力方向，静态时可读出倾角。"], ["陀螺仪", "测角速度，动态响应好，但积分会累积漂移。"]],

    related: ["slam", "odometry", "mcu"]

  },

  "object-detection": {

    intro: "目标检测（Object Detection）是在图像或点云中<strong>定位并识别感兴趣目标</strong>的技术，输出类别和边界框。",

    plain: ["图像识别只回答「图里有什么」，目标检测还要回答「它在哪儿」——用矩形框标出每个物体的位置并给出类别与置信度，是机器人视觉感知的关键环节。"],

    example: ["手机相册按「人」「猫」「汽车」自动分类并框出主体，就是目标检测的典型应用。"],

    formula: "", vars: [],

    tip: "<b>注意：</b>检测框只给出二维位置范围；机器人要抓取，还需结合深度相机或位姿估计获取三维信息。",

    robot: ["移动机器人用目标检测识别行人、障碍与可抓取物体；机械臂先检测目标再结合<span class='keyword'>深度相机</span>与<span class='keyword'>位姿估计</span>确定三维抓取点。"],

    compare: [["图像识别", "只判断图像整体类别，不给出目标位置。"], ["图像分割", "精确到像素级轮廓，比边界框更细。"]],

    related: ["image-recognition", "pose-estimation", "depth-camera"]

  },

  slam: {

    intro: "同步定位与建图（Simultaneous Localization and Mapping，SLAM）是机器人在未知环境中<strong>一边估计自身位置、一边构建地图</strong>的能力。",

    plain: ["走进一个完全陌生的房间，你靠眼睛和脚步边走边记路，同时不断修正「我现在在哪」——SLAM 要让机器人自动完成这件事，且没有预先给出的地图与 GPS。"],

    example: ["扫地机器人在陌生家里第一次清扫时，边走边建立房间地图并记住自己走过的位置，就是消费级 SLAM 的应用。"],

    formula: "", vars: [],

    tip: "<b>核心难点：</b>定位需要地图，建图又依赖准确位姿，两者相互耦合；因此常通过回环检测与后端优化消除累积误差。",

    robot: ["激光 SLAM（结合 <span class='keyword'>LiDAR</span> 与 <span class='keyword'>IMU</span>）广泛用于仓储 AMR 与配送机器人；视觉 SLAM 则依赖 RGB-D 或双目相机，构建稀疏或稠密地图供<span class='keyword'>路径搜索</span>使用。"],

    compare: [["里程计", "仅靠运动测量推算相对位移，误差会随时间累积。"], ["地图构建", "把环境组织成可供定位与规划使用的地图表示。"]],

    related: ["odometry", "lidar", "imu"]

  },

  "reinforcement-learning": {

    intro: "强化学习（Reinforcement Learning，RL）是智能体通过<strong>与环境交互、依据奖励反馈试错</strong>来学习最优行为策略的方法。",

    plain: ["不像 supervised 学习有标准答案，强化学习只告诉智能体「做得好给奖励、做砸了给惩罚」，它必须自己探索什么动作在长远看更划算。"],

    example: ["训练小狗做动作：完成动作给零食，做错不给，逐步形成稳定行为——这是强化学习「奖励驱动」的直观类比，但算法依靠的是策略与价值函数的数学更新。"],

    formula: "", vars: [],

    tip: "<b>现实挑战：</b>样本效率低、真实机器人试错成本高，因此常在仿真中训练再结合 <span class='keyword'>Sim2Real</span> 迁移。",

    robot: ["用于四足机器人步态学习、机械臂抓取策略、无人机特技飞行等；配合<span class='keyword'>域随机化</span>提升策略对现实差异的鲁棒性。"],

    compare: [["模仿学习", "从示范数据中直接学策略，不依赖奖励设计。"], ["监督学习", "学习输入到标注输出的映射，不涉及长期回报。"]],

    related: ["sim2real", "imitation-learning", "machine-learning"]

  },

  vla: {

    intro: "视觉语言动作模型（Vision-Language-Action，VLA）把<strong>视觉感知、语言理解与机器人动作输出</strong>连接起来，让机器人按自然语言指令完成开放任务。",

    plain: ["传统机器人程序要针对每个任务单独写规则；VLA 则试图像大语言模型一样，把「看到什么」「听到什么指令」统一编码，再直接生成机械臂或底盘的动作序列。"],

    example: ["对机器人说「把桌上的红杯子放进抽屉」，它先看懂画面里的杯子与抽屉，再生成抓取与放置动作——相比固定脚本，能应对摆放位置变化。"],

    formula: "", vars: [],

    tip: "<b>能力边界：</b>VLA 仍处于快速发展阶段，在长程任务、精度要求高的操作和真实安全可靠性和泛化上仍有明显挑战。",

    robot: ["VLA 通常以 <span class='keyword'>VLM</span> 为视觉语言底座，接入动作 Token 或扩散策略头，在真实机械臂与双臂平台上完成整理桌面、拾取放置等通用操作任务。"],

    compare: [["VLM", "只处理视觉与语言，输出文本回答，不直接控制机器人。"], ["扩散策略", "专注于从观测生成动作序列，通常不含语言指令理解。"]],

    related: ["vlm", "llm", "diffusion-policy"]

  },

  ros2: {

    intro: "ROS 2（Robot Operating System 2）是机器人软件开发的<strong>开源中间件框架</strong>，提供节点通信、设备抽象、功能包生态和工具链。",

    plain: ["机器人上同时跑着相机驱动、定位、规划、控制等多个程序，ROS 2 提供一套「通信总线」和统一消息格式，让它们像积木一样解耦组合、彼此对话。"],

    example: ["类似于一家公司的内部协作系统：每个部门（节点）各司其职，通过标准表单（话题/服务）交换信息，不必知道对方内部怎么实现。"],

    formula: "", vars: [],

    tip: "<b>与 ROS 1 的区别：</b>ROS 2 基于 DDS 通信，支持实时性、多机器人与无中央 Master 的分布式部署。",

    robot: ["ROS 2 是连接感知、<span class='keyword'>SLAM</span>、<span class='keyword'>MoveIt 2</span> 与底层电机控制的软件骨架；配合 <span class='keyword'>URDF</span> 描述机器人结构、<span class='keyword'>TF2</span> 管理坐标变换、<span class='keyword'>RViz</span> 可视化调试。"],

    compare: [["ROS 1", "依赖中央 Master，实时性与分布式能力较弱。"], ["MoveIt 2", "基于 ROS 2 的运动规划框架，专注机械臂操作。"]],

    related: ["tf", "urdf", "rviz"]

  },

  sim2real: {

    intro: "仿真到现实迁移（Sim-to-Real Transfer）是把在<strong>仿真环境中学到或验证的策略、模型</strong>迁移到真实机器人上的方法与挑战。",

    plain: ["在仿真里机器人可以零成本摔一万次，但真实世界存在摩擦、延迟、传感器噪声与建模误差，仿真里表现完美的策略到真机上可能直接失效，Sim2Real 就是缩小这道鸿沟的工程体系。"],

    example: ["飞行员先在飞行模拟器中训练再上真机，是「仿真到现实」最直观的类比；但真实机器人的接触力学比飞行更复杂。"],

    formula: "", vars: [],

    tip: "<b>常用手段：</b><span class='keyword'>域随机化</span>、系统辨识、真实数据微调、以及在仿真中加入执行器延迟与噪声。",

    robot: ["在 <span class='keyword'>Isaac Sim</span> 或 <span class='keyword'>MuJoCo</span> 中大规模并行训练四足步态与抓取策略，再通过域随机化与少量真机数据微调部署到实体机器人。"],

    compare: [["域随机化", "训练时主动随机化仿真参数，提升策略鲁棒性。"], ["数字孪生", "强调与物理实体实时同步的数字模型，侧重点不同。"]],

    related: ["domain-randomization", "isaac-sim", "reinforcement-learning"]

  }

};

