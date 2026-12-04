# MXiPOS 官网静态版

这是根据客户提供的《网页设计要求》、产品图片和演示视频整理设计的静态官网。可直接部署到任何静态网站服务器，不需要构建工具或后端服务。

## 页面

- `index.html`：品牌首页、产品与服务、核心能力、硬件、六语菜单体验、行业与规模解决方案。
- `guide.html`：操作说明，包含上线准备、门店设置、日常经营、演示视频和后续资料预留位。
- `contact.html`：商务咨询表单、官方邮箱、Zalo 和公司地址。
- `downloads.html`：MxiPOS、MxiBoss、MxiPAD、MxiWaiter、MxiKDS 和 ViPrinter 的软件下载入口。

## 已实现

- 中、英、越、韩、日、泰六语切换。
- 顶部导航统一为“首页、产品与服务、硬件、解决方案、软件下载、联系我们”，并随页面滚动和点击同步高亮。
- 设备区提供常驻快捷目录，六个设备模块均可直达，并可通过“咨询此设备”带到对应设备的咨询表单。
- 首页按“产品与服务—核心能力—硬件—六语菜单体验—解决方案”组织购买路径。
- “解决方案”按餐厅类型和单店、全服务餐厅、连锁三类配置给出选型建议。
- 首页首次访问促销弹窗，同一次浏览器会话内关闭后不再重复弹出。
- 桌面端、平板和手机端响应式布局。
- 联系表单会整理内容并打开本地邮件客户端，发送至 `mxipos6868@gmail.com`。
- 邮箱和 Zalo 号码一键复制。
- 联系页提供手机号 `0392096189`、微信 `Luke-薛` 二维码和复制功能。
- 全站页脚提供 Facebook、TikTok、小红书官方入口。
- 演示视频点击播放。
- 键盘焦点、减少动态效果设置和基础无障碍支持。

## 本地预览

在本目录运行：

```powershell
python -m http.server 4173
```

然后打开 `http://127.0.0.1:4173/`。

## 后续替换素材

- 首页菜品主图：`assets/images/menu-hero.webp`
- 收银机：`assets/images/pos-single-main.webp`、`assets/images/pos-dual-main.webp`
- 票据打印机：`assets/images/label-printer.webp`（客户现有文件名，文件内容为票据打印机）
- 标签打印机：`assets/images/receipt-printer.webp`（客户现有文件名，文件内容为标签打印机）
- 钱箱：`assets/images/drawer-4.webp`、`assets/images/drawer-10.webp`
- 演示视频：`assets/video/mxipos-menu-demo.mp4`
- 演示视频封面：`assets/images/menu-demo-poster.jpg`

标签打印机当前按客户要求保留图片位，在 `index.html` 的 `product--placeholder` 卡片中。拿到实拍图后，将占位内容替换成图片即可。

## 文案与翻译

六语文案集中在 `assets/js/translations.js`。页面默认展示中文，浏览器也会优先读取上次选择的语言。

## 字体

页面按语言使用本地字体，不依赖访问者电脑上的系统字体：

- 中文标题：Noto Serif SC，中文正文：Noto Sans SC
- 英文标题：Bricolage Grotesque，英文正文：Be Vietnam Pro
- 越南语：Be Vietnam Pro
- 韩语：IBM Plex Sans KR
- 日语：Zen Kaku Gothic New
- 泰语：IBM Plex Sans Thai

中日韩泰字体已按当前页面实际字符进行子集化，文件位于 `assets/fonts`。如果后续增加大量新文案，建议重新生成对应语言的字体子集。

如果后续确认正式域名、隐私政策、支付平台名单、售后条款或资料下载文件，建议同步补充到对应页面。
