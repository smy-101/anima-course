---
name_zh: UltralyticsDetectorProvider
category: 社区节点
first_level: L6
sources:
  - { badge: 社区, url: https://github.com/ltdrdata/ComfyUI-Impact-Subpack, note: "Impact Subpack 1.3.6 只提供这一个节点；界面名就是英文" }
verified: 2026-12-08
inputs: []
params:
  - { name: model_name, default: "bbox/face_yolov8m.pt", range: "bbox/face_yolov8m.pt / bbox/hand_yolov8s.pt / segm/person_yolov8m-seg.pt", desc: "脸用 face，手用 hand（分割 person 用不上）。检测模型只认安装目录的 models\\ultralytics\\ 文件夹，Desktop 共享模型目录里的同名文件看不见" }
outputs:
  - { name: BBOX_DETECTOR, type: BBOX_DETECTOR, desc: "接 FaceDetailer 的 bbox_detector，或 BboxDetectorSEGS 的 bbox_detector" }
  - { name: SEGM_DETECTOR, type: SEGM_DETECTOR, desc: "分割检测器（本课用不上）" }
---

给 [FaceDetailer](/nodes/FaceDetailer/) 或 [BboxDetectorSEGS](/nodes/BboxDetectorSEGS/) 提供检测模型。修手用 `bbox/hand_yolov8s.pt`（再放一个本节点）。

节点在 Impact Subpack 里，不在 Impact Pack 里：两个包都要装，只装 Pack 在节点库里找不到它。检测模型放安装目录的 `ComfyUI\models\ultralytics\bbox\`（Desktop 的共享模型目录它看不见），可由 Manager 下载。连线与安装步骤见课程 [扩画布，自动修脸和手](/lessons/04-03-l6-outpaint/)。
