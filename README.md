# 暖桌

附近约饭组局演示。发现饭局、开一桌、加入匹配、查看详情、管理自己的局。

这是同一产品品类的原创实现：品牌、界面、文案和配图都是新做的，没有使用第三方约饭产品的名称、商标或素材。

仓库原先是一套原生微信商城小程序「来农去卖」。旧代码完整保留在 [`legacy/wechat-shop/`](legacy/wechat-shop/)，说明见 [`legacy/README.md`](legacy/README.md)。

## 结构

```text
backend/                 Koa REST API + SQLite 种子数据
frontend/                uni-app Vue3 前端
frontend/dist/build/mp-weixin   微信小程序编译产物（编译后出现）
legacy/wechat-shop/      旧的原生商城小程序
docs/                    产品决策与微信开发者工具说明
```

## 启动后端

需要 Node.js 22.13+（本仓库使用内置 `node:sqlite`）。

```bash
npm --prefix backend install
npm --prefix backend start
```

健康检查：<http://127.0.0.1:3780/api/health>

重置演示数据：

```bash
npm --prefix backend run seed
```

## 启动前端 H5

```bash
npm --prefix frontend install
npm --prefix frontend run dev:h5
```

浏览器打开终端里给出的本地地址，默认是 <http://127.0.0.1:5173>。H5 会把 `/api` 代理到后端。

## 编译微信小程序

```bash
npm --prefix frontend run build:mp-weixin
```

然后用微信开发者工具导入：

```text
frontend/dist/build/mp-weixin
```

更完整的打开步骤和本环境限制见 [`docs/wechat-devtools.md`](docs/wechat-devtools.md)。

## 演示账号

启动后会自动以「暖暖」进入。可在「我的 → 切换演示账号」里换成阿茶、小林、米粒、周周、阿南，或新建昵称。不需要真实微信登录凭证。

## 主要接口

- `POST /api/auth/demo` 演示登录
- `GET /api/gatherings` 发现饭局
- `GET /api/gatherings/match` 匹配一桌
- `POST /api/gatherings` 开桌
- `POST /api/gatherings/:id/join` 加入
- `GET /api/me/gatherings` 我的局
