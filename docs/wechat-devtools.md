# 用微信开发者工具打开暖桌

## 编译产物

先启动后端，再编译小程序：

```bash
npm --prefix backend install
npm --prefix frontend install
npm --prefix backend start
npm --prefix frontend run build:mp-weixin
```

编译完成后，用微信开发者工具导入这个目录：

```text
frontend/dist/build/mp-weixin
```

该目录内会生成微信小程序可用的 `project.config.json`。演示使用 `touristappid`，并关闭了域名校验（`urlCheck: false`），因此本地 `http://127.0.0.1:3780` 可以在开发者工具里访问。

## 本地调试注意

1. 后端必须先运行在 `3780` 端口。
2. 开发者工具里如仍提示不校验合法域名，保持「不校验合法域名」开启。
3. 真机预览时，手机访问 `127.0.0.1` 会指向手机自身。真机需要把 `frontend/src/config.js` 里的非 H5 地址改成电脑局域网 IP，并保证手机与电脑在同一网络。

## 本环境限制

当前 Linux 云主机没有安装微信开发者工具。微信官方开发者工具主要提供 Windows / macOS 版本，因此这里完成了 `mp-weixin` 编译和接口 / H5 验证，但无法在本机 GUI 里真正打开开发者工具。请在自己的 Windows 或 macOS 电脑上按上面的目录导入。
