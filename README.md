# 喷泉实验台 · 落点与采样误差

本包是一道中等难度的 Visual Coding 题。发题时仅提供 brief.md 与 inputs/。将 reference/、评分表与证据保留给验收者。

## 从空目录复验

1. 解压后在本目录运行 node check.mjs --manifest。manifest.json 是完整性索引，清单文件本身不自哈希。
2. 使用 Node.js 24 运行 node --test。核对报告中失败数为 0。无需 npm 安装或外部服务。
3. 运行 node server.mjs，用 Edge 打开 http://127.0.0.1:4173/ 。按 Ctrl+C 停止。若端口已占用，PowerShell 先执行 $env:PORT=4174 再启动。
4. 对照 matrix.csv 的操作顺序与 rubric.csv 的独立断言。浏览器宽度使用 390 和 1280 CSS 像素。原始截图、测量记录见 evidence/。重新运行不会改写交付时的证据。

具体运行方式见 reference/README.md。输入均为虚构数据，权益说明见 RIGHTS.md。
