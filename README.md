# Christmas Letters · 圣诞来信

愿这个冬天，无人因孤独而寒冷。

写一封信，在纸面上实时预览，选择火漆，再把生成的链接分享出去。收信人可以拆开信封、读完来信、点亮烛光，或写一封回信。首页也提供创作者 typos 的冬日公开信。

## 本地运行

需要 Node.js 22（22.12 起）或 Node.js 24 及以上。

```sh
npm ci
npm run dev
```

用终端显示的地址打开网页。可用以下命令检查和预览发布版本。

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

浏览器端到端测试默认使用本机 Google Chrome 和 Playwright WebKit。

```sh
npx playwright install chrome webkit
npm run test:e2e
```

## 发布

推送到 `main` 后，GitHub Actions 会以 `/christmas-letters/` 为基础路径构建站点，等待单元和浏览器测试通过，再部署到 GitHub Pages。 [打开圣诞来信](https://typosprovidence-netizen.github.io/christmas-letters/)

本地验证 GitHub Pages 的发布路径时，使用与 CI 相同的基础路径。

```sh
CHRISTMAS_LETTERS_BASE=/christmas-letters/ npm run test:e2e
```

构建产物无需环境变量、数据库或路径重写。请从正式域名生成来信链接，分享后用另一个浏览器打开验证。链接中包含当前域名和子目录，所以正式出信后宜保留同一地址。

## 分享与隐私

- 新信件使用 v1 格式，将纯文本、烫金选项和火漆图案压缩到 URL 的 `#letter=` 片段。浏览器直接读取片段，站点服务器无需接收正文。项目没有账号、信件存储或第三方分析。
- 获得链接的人可以读信。数据可被解码，也可能随复制、浏览器历史或收信人转发而保留。新信件默认无过期时间。
- 正文上限为 4,000 个 Unicode 码点，称呼各为 80 个。片段上限为 7,600 个字符。压缩后仍超长时，页面会提示删减或分信，原文仍可继续编辑。
- 草稿在本次打开的页面中保留，刷新或关闭会清空。写信完成前如需保留，请自行复制正文。
- 支持系统“减少动态效果”设置。分享页始终提供复制入口，剪贴板权限受限时会保留已选中的链接供手动复制。

## 验收与后续

- 像素头像保留原始图像数据，公开文件仅保留 PNG 图像所需的区块。工作区没有可核实的小红书主页地址，作者页提供昵称复制。
- 已覆盖 Chrome 和 WebKit 的浏览器测试。真实微信内置浏览器、系统分享菜单和聊天平台对长片段的保留情况需要在发布后做真机联调。
- 二维码、分享图片、更多信纸与火漆、材质光影细化、声音和匿名传播数据属于后续版本。
- [技术选型与参考记录](docs/research.md) · [测试与验收记录](docs/verification.md)
