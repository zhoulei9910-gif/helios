# 日迹 HELIOS

[打开太阳系模拟器](https://zhoulei9910-gif.github.io/helios/)

从土星环上方出发，驾驶飞船探访太阳、八大行星、冥王星与卫星。切换到轨道总览，从黄道面上下观察公转，也可以飞到柯伊伯带以外。

## 飞行操作

- 拖动视野，滚轮或双指缩放。W / S 前进后退，A / D 平移，R / F 升降，空格刹停。
- 在底栏选择目标，按 C 对准。按 M 切换总览，按 P 暂停天体运行，按 H 隐藏仪表。
- 试试在木星观测记录里定位大红斑，或在火星、月球和土卫六上着陆。

## 科学说明

模拟从设备时间开始，以 UTC 显示。行星、冥王星、月球和伽利略卫星的位置采用 [Astronomy Engine](https://github.com/cosinekitty/astronomy) 计算。其余卫星主要用 [JPL 平均轨道根数](https://ssd.jpl.nasa.gov/sats/elem/) 近似。总览中的定位点便于识别天体，不代表直径。地形、天气、太阳活动及小天体带为示意。飞船支持压缩航程，未模拟真实推进和燃料消耗。

右上角的「飞行手册」列出模型限制、数据来源和授权。太阳、行星和月球的部分贴图取自 [Solar System Scope](https://www.solarsystemscope.com/textures/)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权，经过投影与色调调整。其他素材的署名和许可请看飞行手册及随附的许可文件。

## 本地运行

在仓库根目录执行 `python3 -m http.server 8080 --bind 127.0.0.1`，浏览器打开 <http://127.0.0.1:8080/>。本站为纯静态应用，无需安装前端依赖。
