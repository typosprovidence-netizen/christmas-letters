# 技术选型与参考记录

| 参考 | 实现与许可核查 | 用在本项目的设计决定 |
| --- | --- | --- |
| Tiny Letter | GitHub 元数据没有识别到许可证。实际脚本用 URL-safe Base64 编码并从查询字符串读取，正文通过 `textContent` 写入。 [项目](https://github.com/knhash/tinyletter) · [脚本](https://github.com/knhash/tinyletter/blob/main/script.js) | 保留无账户的写信与收信路径。采用版本化、压缩的 URL 片段。 |
| 3D Love Letter | MIT。样式使用透视距离、翻盖旋转和纸张位移营造层次。 [样式](https://github.com/yuktrium/3D-Love-Letter/blob/main/style.css) · [许可](https://github.com/yuktrium/3D-Love-Letter/blob/main/LICENSE) | 为信封、口袋、封盖和折纸建立独立层次，由 CSS 统一推进开合。 |
| Paperlab | Apache-2.0。原演示地址返回 403。公开源码中的 letter-fold 行为按顺序叠加两道折痕。 [项目](https://github.com/NourMtir0722/Paperlab) · [折纸行为](https://github.com/NourMtir0722/Paperlab/blob/main/packages/paperlab/src/behaviors/letter-fold.ts) | 用轻量折面模拟弯曲。最终纸面使用普通网页文本以适应长正文。 |
| RIVEN 2024 | 作品支持在浏览器内定制、发送互动贺卡，使用实时 3D。页面交付脚本为打包后的 Next.js 资源，可见页面和脚本入口未发现明确复用许可。 [2024 作品](https://christmas-2024.riven.ch/) · [创作者说明](https://riven.ch/en/news/a-new-award-for-riven) | 将贺卡的个性化缩到一次选择。用户挑选火漆图案后即可完成封信。 |
| Gold Foil Text Effect | 页面公开 CSS，并标注 MIT。它使用文字裁切、多色金属渐变、移动高光和压印阴影。 [效果及实现](https://text-effects.colorion.co/effects/gold-text-effect/) | 深背景标题使用亮金，信纸正文使用深金。指针和触摸位置驱动高光。 |

参考仅用于研究机制。站内摄影画面来自原创图像生成，SVG 图案和交互实现均为本项目编写。作者页头像使用工作区提供的原图。

## 架构

- React、TypeScript 和 Vite 负责页面状态、组件和静态构建。路由都在片段中，同一个入口可部署在根目录或子目录。
- 动画时长在 `src/motion.ts` 集中配置，`src/animation.css` 管理折叠、抽纸、拆信和烛光。Canvas 2D 雪景根据视口和可用核心数调节密度，后台标签页暂停。
- `fflate` 负责 zlib 压缩，无需依赖原生压缩 API。链接限制与解压缓冲区限制分别控制分享长度和读取开销。Adler-32 用于检查数据损坏。
- 首页使用 WebP，纸张纹理来自小尺寸 SVG。英文 Cormorant Garamond 和中文标题宋体子集随站点部署，正文使用设备宋体。中文标题字体遵循 SIL OFL。 [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc)
