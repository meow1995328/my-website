# 项目待办

## 待办清单（用户已确认、尚未开工）

| 项目 | 要点 |
|------|------|
| 浅色模式（简化版） | **只改**页面背景为浅色 + 标题类文字与边框适配 + 导航加 🌙/☀️ 切换按钮（localStorage 记忆）。**不要动** 14 个 `--fh-card-*` 地平线6板块彩色卡片，用户明确排除。参考起点：`:root` 已有 20+ 变量，但还有大量硬编码 `rgba(13,13,13,…)`、`#0d0d0d`、`rgba(255,255,255,0.55)` 需先变量化 |
| SEO 基础优化 | 28 页 `<title>` 与导航文案已不一致处对齐；补 `<meta name="description">`、Open Graph 标签；新增 `sitemap.xml` / `robots.txt` |
| Cloudflare CDN | 域名 NS 改到 Cloudflare 加速国内访问，零备案。注意与 GitHub Pages 的自定义域 `CNAME` 共存配置 |
| 移动端子页面入口 | 现在只能「先进板块首页再进子页」。可选方案：板块首页顶部快捷条 / 长按展开（提示性差）。用户目前选择**暂不动** |
| 付费内容 / 后端 | 手写笔记付费下载。结论：先走爱发电等平台（零开发、抽成 10%），不租服务器；等做内容矩阵时再上后端 + 国内服务器 + 备案 |

### ✅ 已完成

| 项目 | 完成日期 |
|------|------|
| 图片懒加载 `loading="lazy"` | 2026-11-17 — 全站 33 张实际内容图已加（7 个 modal src="" 占位符跳过，2 个 JS 模板已自带） |
| 荣誉证书数据 | 2026-11-29 — v0.5.11-alpha 已接入 6 张真实奖状（`honorsData` 现有 6 条，字段为 `id / categories / title / date / school / desc / image`），支持按学段与奖项类型筛选、全屏查看大图 |

## SEO 优化清单

### 第一层：改动小、收益直接

| 项目 | 要点 |
|------|------|
| 补 `meta description` | 28 页各补唯一描述；素材来自 search-index.json 中每页现成的简介，扩写为 80–160 字，避免套模板重复 |
| 补 `canonical` | 28 页统一绝对地址 `https://www.xuexue.site/...`；首页固定一种形式（建议 `/`），站内链接统一 |
| 每页唯一 H1 | 与 title/栏目名一致；about、creation 等从 h3 起步的页面先补 h2 层级 |
| 新增基础文件 | `sitemap.xml`（含 28 个 URL）、`robots.txt`（含 Sitemap 声明）、自定义 `404.html` |
| 占位薄页 noindex | creation-articles.html、creation-videos.html 在补真实内容前加 `<meta name="robots" content="noindex">` 并排除出 sitemap |
| title 统一规范 | 统一为「页面主题 - 站点名」，长度 20–30 字；品牌名固定一种（现在有薛大侠/XueXue/XueXue喵/XueXue的小窝/无品牌 5 种写法）；9 页标题与导航叫法不一致需对齐：about-growth、about-honors、about-interests、about-career、about、resources-free、resources-opensource、resources-paid、site-info-subscribe |

### 第二层：需要设计与额外素材

| 项目 | 要点 |
|------|------|
| Open Graph / Twitter 卡片 | `og:type/title/description/url/image/site_name`、`twitter:card`，准备 1200×630 分享图 |
| JSON-LD 结构化数据 | 首页 WebSite + Person，列表页 CollectionPage/ItemList，文章页 Article，碎碎拍 ImageGallery，读书/观影 Book/Movie，全站 BreadcrumbList |
| 补动态图 alt | creation-moments.html 的 6 张照片目前全为空 alt；各弹窗大图打开时同步设置 alt；静态图 alt 补充场景化描述 |
| PJAX 同步元信息 | 换页后同步更新 `document.title` 与 `meta description`（现在切页后标题仍停在上一个页面） |

### 第三层：结构性问题，决定 SEO 上限

| 项目 | 要点 |
|------|------|
| 空壳页面静态预渲染 | 5 个页面正文完全依赖 JS 渲染、初始 HTML 为空壳：about-growth、about-honors、creation-thoughts、creation-quotes、creation-moments；改为静态预渲染，JS 只做增强 |
| 内容条目缺独立 URL | 随想、语录、碎碎拍、观影、读书、荣誉、兴趣、成长故事都藏在弹窗里，全站仅 28 个可索引 URL；需为条目生成可抓取页面或路由，列表页输出真实 `<a href>` |
| 卡片改真实链接 | 首页 4 个精选卡片及观影、读书卡片用 `div` + JS 弹窗实现，改为真实链接 |
| 遗留小问题 | 首页 `https://github.com/暂不公开`、订阅页 `https://example.com/feed.xml` 与无 action 的订阅表单；`<html lang="zh">` 改 `zh-CN`；logo「XueXue」与页脚「薛大侠」品牌不统一；resources-tools、about-collection 内部入口偏少；16 页 title 以 emoji 开头（可选处理） |

## 图片与性能

- **碎碎拍图片懒加载**：现状是碎碎拍图片由 JS 模板渲染，自 v0.4.9 起就已带 `loading="lazy"`，静态 HTML 里搜不到不代表没做；列表与弹窗共用同一张 2560 宽原图，沉浸态只是 CSS 放大，不会额外请求另一张。缺口是原计划的「缩略图 `_thumb.jpg` + 点开再加载原图」在 `0a163e0` 中随懒加载标记完成被移除，最终只落地了原生懒加载，现在滚动到某条就会拉整张原图（单条最多约 3.7MB），没有小图兜底。计划等图片数量增多后再做缩略图与沉浸态按需加载，暂不处理。
