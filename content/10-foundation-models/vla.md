---
id: vla
title: 视觉语言动作模型
english: Vision-Language-Action Model
abbreviation: VLA
category: foundation-models
type: technology
difficulty: intermediate
summary: 把视觉感知、语言理解与机器人动作输出连接起来的多模态模型，让机器人能按指令完成开放任务。
keywords:
  - VLA
  - 视觉语言动作
  - 具身智能
  - RT-2
related:
  - vlm
  - llm
  - diffusion-policy
status: published
updatedAt: '2026-12-27'
sources:
  - title: 'RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control'
    url: 'https://arxiv.org/abs/2307.15818'
    publisher: arXiv
    year: 2023
---
## 一句话认识

视觉语言动作模型（Vision-Language-Action，VLA）把**视觉感知、语言理解与机器人动作输出**连接起来，让机器人按自然语言指令完成开放任务。

## 通俗解释

传统机器人程序要针对每个任务单独写规则；VLA 则试图像大语言模型一样，把「看到什么」「听到什么指令」统一编码，再直接生成机械臂或底盘的动作序列。

## 生活中的例子

对机器人说「把桌上的红杯子放进抽屉」，它先看懂画面里的杯子与抽屉，再生成抓取与放置动作——相比固定脚本，能应对摆放位置变化。

## 核心原理

> **能力边界：** VLA 仍处于快速发展阶段，在长程任务、精度要求高的操作和真实安全可靠性和泛化上仍有明显挑战。

## 机器人中的应用

VLA 通常以 **VLM** 为视觉语言底座，接入动作 Token 或扩散策略头，在真实机械臂与双臂平台上完成整理桌面、拾取放置等通用操作任务。

## 容易混淆的概念

- **VLM**：只处理视觉与语言，输出文本回答，不直接控制机器人。
- **扩散策略**：专注于从观测生成动作序列，通常不含语言指令理解。

## 延伸阅读

- vlm
- llm
- diffusion-policy
