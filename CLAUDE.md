# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在此仓库中处理代码时提供指引。

## 项目简介

本项目是 DCloud 的 `hello-uniapp` 演示项目（uni-app，Vue 3），并在其基础上增加了自定义的健身训练功能。`pages/API`、`pages/component`、`pages/extUI`、`pages/template` 和 `platforms/` 中的大部分内容是上游演示代码；项目自有代码是下文所述的健身功能。代码注释和界面文案均使用中文。

## 构建、运行与测试

这是一个 **HBuilderX 项目，不是 CLI 项目**。项目没有 npm 依赖，也没有 dev/build/lint 脚本，`npm test` 只是一个以状态码 1 退出的占位脚本。README 中的 `npm run dev:h5` 命令只适用于通过 vue-cli 生成的项目，不适用于当前代码。

- 通过 HBuilderX 图形界面运行和构建（“运行”/“发行”菜单）。H5 开发服务器端口为 8099，路由使用 history 模式（见 `manifest.json`）。
- `package.json` → `uni-app.scripts` 额外定义了两个 HBuilderX 目标：`mp-dingtalk`（定义 `MP-DINGTALK`）和 `hello-uniapp-demo`（定义 `H5-DEMO`）。
- 测试文件为 `pages/**/*.test.js`，由 `jest.config.js` 匹配。它们是端到端测试，依赖 uni-automator 注入的全局变量 `program`，因此没有该环境时直接运行 `jest` 会失败。此处未安装 jest 和 uni-automator，请通过 HBuilderX 的 uni-app 自动化测试功能运行。健身功能目前没有测试。

## 多端兼容要求（每次写代码都必须遵守）

本项目需要同时兼容 App（Android、iOS）、H5 和各种小程序（微信、支付宝、百度、抖音、京东、快手、飞书、QQ、钉钉等）。新增或修改任何代码时，都要考虑所有这些平台，不能只满足其中一端。

- **优先跨端写法。** 使用 `uni.*` API 和 uni-app 内置组件；不要在公共代码中直接使用 `window`、`document`、`plus.*`、`wx.*` 等单一平台对象。
- **差异用条件编译处理。** 某个 API、组件、生命周期或样式只有部分平台支持时，用 `#ifdef` / `#ifndef` 隔离，并为其余平台提供替代方案或合理降级，不能让功能在这些平台上报错或静默缺失。
- **使用前确认支持情况。** 查看 uni-app 文档中的平台兼容性说明；引入 `uni_modules` 组件时，查看该组件的平台支持说明。不确定时要说明，不要假定支持。
- **样式。** 只使用各端都支持的选择器和属性；处理好状态栏、``底部安全区和小程序胶囊按钮的位置``；不要依赖 `scoped` 样式能直接穿透到子组件内部。
- **H5 注意事项。** 手机浏览器和电脑宽屏（768px 以上会显示左侧窗口和顶部窗口）都要能正常显示和操作；接口请求要考虑浏览器跨域；页面要能通过网址直接打开或刷新，不能假定一定有上一页可返回。
- **说明兼容情况。** 完成后说明各平台的处理方式、已知差异，以及哪些平台没有实际运行验证过。

## 架构

**条件编译。** 同一套代码面向 App（Android/iOS）、H5 和多种小程序。`// #ifdef PLATFORM … // #endif` 代码块会出现在 JS、模板、CSS 和 `pages.json` 中，它们是编译期指令，不是普通注释，必须保留。因此 `pages.json` 不是严格的 JSON（含有注释，以及位于条件块内的逗号），不要用 JSON 工具解析或重新格式化它。`main.js` 和 `store/index.js` 同时包含 Vue 2 和 Vue 3 分支；`manifest.json` 设置了 `vueVersion: "3"`，因此只有 `VUE3` 分支生效。

**路由。** 页面必须在 `pages.json` 中注册；`pages` 的第一项是启动页（登录页 `pages/login/login`），H5 上它的路由路径是 `/`。登录页和健身页面位于主 `pages` 数组中，API/extUI/template 演示页面则位于 `subPackages` 中。`tabBar.list` 最多 5 项（小程序和 App 的限制），现已用满：训练、三个演示 tab、我的；演示页 `tabBar/template` 已不是 tab。调整 tab 顺序时要同步修改 `windows/top-window.vue` 中的 `selected`。训练 tab 排第一，登录成功或已登录时由登录页跳转过去。

**`.vue` 与 `.nvue`。** `.nvue` 页面在 App 端采用原生渲染，只支持部分 CSS（flex 布局、类选择器）。四个演示页面（`tabBar/` 下的 component、API、extUI、template）是 `.nvue`，健身页面是 `.vue`。

**H5 宽屏布局。** `windows/left-window.vue` 和 `top-window.vue` 仅在 H5 端且宽度足够时渲染（断点为 768px）。左侧窗口将四个演示 tab 页面作为组件引入，并通过 Vuex（`active`、`leftWinActive`、`noMatchLeftWindow`）与它们协调。训练 tab 未接入左侧窗口。

**状态管理。** Vuex（`store/index.js`）是主 store；另外还安装了 Pinia（`store/counter.js`），用于演示。健身功能两者都不使用。

**组件。** `uni_modules/` 存放随项目引入的 DCloud 插件源码，其组件由 easycom 自动引入（无需 import 语句）。需要调整样式时，请在使用组件的页面中通过 props 或 CSS 覆盖实现，不要修改插件源码。`wxcomponents/vant` 是随项目引入的第三方微信小程序组件库。

## 健身功能

- `common/fitness-courses.js`：共用的静态课程/动作数据（示例数据，计划以后由接口替换）以及 `getCourseById`。
- `pages/tabBar/train/train.vue`：带分类筛选的课程列表。`categories` 和 `tagColors` 在此处硬编码，必须与数据文件中的 `category` 值保持同步。
- `common/request.ts`：统一请求封装，自动带 `tenant-id` 和 token，失败抛出带 `code` 的 `ApiError`。新接口都应通过它调用；需要登录的接口遇到 `code` 为 401 时调用 `backToLogin()`。
- `pages/tabBar/mine/mine.vue`、`common/user.ts`：“我的”页面（用户信息、退出登录）及用户信息接口。
- `pages/login/login.vue`、`common/auth.ts`、`common/config.ts`（TypeScript）：登录页、登录接口与登录状态判断（`isLoggedIn`）、后端地址配置。登录信息保存在本地存储的 `authInfo` 中。
- `pages/train-play/train-play.vue`：训练跟练页，通过 `?id=<courseId>` 打开。完成的训练保存在本地存储的 `trainRecords` 中（最新的在前，最多 50 条）；目前应用中还没有任何地方读取这些记录。

两个页面都使用 `<script setup>`，并各自在本地重复定义了相同的深色主题 SCSS 变量（`$bg`、`$card-bg`、`$accent` 等），因此修改主题时两处都要改。

`train-play.vue` 中有以下不易察觉的行为，修改时需要保留：

- 倒计时根据结束时间戳（`endAt`）计算，而不是累计定时器的触发次数；并且会在 `onHide` 中暂停，因为 iOS 会在后台挂起 JS 定时器。
- `finishSet` 会先收起键盘并等待 120ms 再读取数值，因为 `uni-number-box` 只在失去焦点时才提交键入的内容。
- 训练中途离开时，会通过 `onBackPress` 弹出确认。iOS 侧滑返回不会触发该钩子，因此在 `pages.json` 中用 `popGesture: none` 禁用了侧滑返回。
- 页面使用自定义导航栏（`navigationStyle: custom`），自行计算状态栏和小程序胶囊按钮的间距。

## 仓库说明

- `.gitignore` 已忽略 `unpackage/`（`unpackage/res/` 除外）、`.hbuilderx/`、证书和安装包等。`unpackage/` 是 HBuilderX 的构建产物。搜索时请排除该目录，不要编辑其中的内容，也不要把其中的变动包含在提交里。
