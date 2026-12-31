# Taco Home · 智能家庭中枢

[打开 GitHub Pages 演示](https://xxgalt.github.io/taco-home/)

演示包含四个房间与十台模拟设备，无需登录。点「观影」会调暗落地灯、合上纱帘并开启音响。点图标快速开关，点卡片打开控制面板。中枢页可切换壁纸、恢复演示状态。

## 发布范围

`gh-pages` 分支仅放演示静态文件，全部资源通过相对路径加载，不使用外部字体、远程服务、家庭网络地址或真实账号。不要在 Pages 构建中配置 Home Assistant。家庭版仅限私网自托管，需单独验收。

## 本地工程
首版默认为演示数据。工程包含 React、TypeScript 入口和 Home Assistant 连接层，交互与适配逻辑采用可独立测试的 JavaScript。

## 本地验收
使用 Node.js 22.12 或更高版本。在项目目录依次运行 npm install、npm test、npm run check 和 npm run build。
npm run dev 启动仅限回环地址的开发服务器。npm run preview 用于预览 dist 静态构建。仅生产构建注册 Service Worker，发布新版本时同步更新缓存版本。
尚未在本机安装依赖、编译或测试浏览器，不包含锁文件。首次成功安装后保留 package-lock.json。

## 连接前检查
只在验收通过后使用 .env.local 设置 VITE_HA_URL 为自有 HA 的 HTTPS 源地址，不带路径。开发时也接受本机回环 HTTP。留空时不显示登录入口。环境变量是公开构建参数，不要放入任何凭证。顶部按钮跳转至 HA 授权，令牌只保存在运行内存，刷新后重新登录。
默认 VITE_HA_CONTROL=disabled，前端禁止发送服务指令。HA 账户权限才是服务端权限边界。首次联调使用最低必要权限的账户。房间注册表无权访问时显示未分配。设 VITE_POWER_ENTITY 为真实总功率传感器的 entity_id，仅接受 W 或 kW。
状态、房间和指令映射需与实际实体逐项核验。VITE_HA_CONTROL=enabled 会打开真实设备控制，仅在验证通过后启用。修改环境变量后须重新构建。保持 HA 和本项目分开部署，仅通过私有网络访问。
## 验收范围
可以检查手机与横屏布局、场景、设备面板、收藏、自动化与能耗图表。收藏和外观只在当前会话有效。历史统计、主机遥测及网络检测尚未连接。未提供自动部署脚本，不会启动 OrbStack 或改写 HA 配置。

## 静态演示构建

执行 `node demo/build.mjs` 直接生成 `dist-demo/`。本命令无需第三方依赖。部署仅同步该目录到 `gh-pages` 的根目录，切勿同步 `.env.local` 或私网版构建产物。
