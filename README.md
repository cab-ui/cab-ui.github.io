# 纸上谈 · 个人知识博客

一个可以直接开始写的静态博客骨架：Hugo 构建、纯静态产物、GitHub Pages 托管。
无数据库、无后台、无服务器进程，写文章 = 新建一个 Markdown 文件 + `git push`。

## 已经包含什么

| 能力 | 实现方式 | 需要后端吗 |
| --- | --- | --- |
| 文章 | Markdown + front matter | 否 |
| 分类 | 标签（tag）自动生成索引与标签页 | 否 |
| 归档 | 按年份分组，自动汇总全部文章 | 否 |
| 搜索 | 构建期生成 `search.json`，浏览器端原生 JS 检索 | 否 |
| RSS | `/rss.xml` | 否 |
| Sitemap / robots.txt | 构建时自动生成 | 否 |
| 目录（TOC） | 文章有二级标题时自动出现 | 否 |
| 代码高亮 | Chroma 构建期高亮，明暗两套配色 | 否 |
| 脚注 / 表格 / 引用 | Goldmark 原生支持 | 否 |
| 数学公式 | 文章 front matter 写 `math: true` 才加载 KaTeX | 否 |
| 评论 | Giscus（默认关闭，三步开通） | 否 |
| 明暗模式 | 跟随系统，纯 CSS | 否 |
| 自动部署 | GitHub Actions，push 即发布 | 否 |

## 三步跑起来

前提：安装 Hugo **extended** 版（本项目在仓库内放了 Windows 版，见 `.tools/`）。

```bash
# 1. 本地预览（含草稿），浏览器打开 http://localhost:1313
hugo server -D

# 2. 构建
hugo --minify --gc

# 3. 产物在 public/，任何静态托管都能直接扔上去
```

Windows 上如果全局没装 Hugo，用仓库自带的：

```powershell
.\.tools\hugo\hugo.exe server -D
```

## 写一篇新文章

```bash
hugo new content posts/my-post.md
```

然后填写 front matter：

```yaml
---
title: "文章标题"
date: 2026-12-01T09:00:00+08:00
tags: ["Hugo", "建站"]
summary: "一句话摘要，首页列表和 RSS 都用它。"
draft: false
toc: true
math: false
---
```

**文件名决定永久链接**：`my-post.md` → `/posts/2026/12/my-post/`。
所以文件名一旦发文就不要再改（改了等于换地址，外部引用会断）。

## 改成一个属于你的博客

只需要三个文件：

1. `hugo.toml`
   - `baseURL`：改成 `https://<用户名>.github.io/<仓库名>/`，或你的自定义域名
   - `title` / `params.author` / `params.description` / `params.intro`
   - `[[menus.main]]`：导航项，默认是 文章 / 归档 / 标签 / 搜索 / 关于
2. `content/about.md`：自我介绍
3. `assets/css/main.css`：整站观感（配色变量在文件顶部，改 `--accent` 就换主色）

## 部署到 GitHub Pages

1. 新建 GitHub 仓库，把本项目推上去（分支必须是 `main`）：

   ```bash
   git init
   git add .
   git commit -m "init blog"
   git branch -M main
   git remote add origin https://github.com/<用户名>/<仓库名>.git
   git push -u origin main
   ```

2. 不需要手动开 Pages：workflow 里的 `actions/configure-pages` 带了 `enablement: true`，首次运行会自动为仓库开启 Pages。
   如果因为权限/组织策略没自动开，再去 **Settings → Pages → Source 选 `GitHub Actions`** 手动开一次，然后重跑 workflow。
3. 推送后 Actions 会自动构建并发布，地址形如 `https://<用户名>.github.io/<仓库名>/`。

`baseURL` 不用手动改：workflow 里用 `actions/configure-pages` 取到的真实地址覆盖了它。

**自定义域名**：Pages 设置里填域名 → 域名商加 CNAME 指向 `<用户名>.github.io` → 勾选 Enforce HTTPS。
同时在 `static/` 放一个 `CNAME` 文件，内容是你的域名（这样重新部署不会丢）。

## 开通评论（Giscus）

1. 仓库 Settings → General → Features 勾选 **Discussions**。
2. 打开 <https://giscus.app>，填仓库名，选择 Discussion 分类，拿到 `repoId` 和 `categoryId`。
3. 把它们填进 `hugo.toml` 的 `[params.giscus]`，并把 `enabled` 改成 `true`。

## 目录结构

```text
.
├── hugo.toml                 站点配置（唯一需要读懂的文件）
├── content/
│   ├── posts/                文章，每篇一个 .md
│   │   └── _index.md         文章列表页的标题与说明
│   ├── about.md              关于
│   ├── archive.md            归档（用 archive 模板渲染）
│   └── search.md             搜索页
├── layouts/
│   ├── _default/
│   │   ├── baseof.html       页面骨架
│   │   ├── single.html       文章页
│   │   ├── list.html         列表页（section）
│   │   ├── index.html        首页
│   │   ├── archive.html      归档页
│   │   ├── terms.html        标签总览
│   │   ├── term.html         单个标签
│   │   └── search.html       搜索页
│   ├── index.json            搜索索引模板（构建成 /search.json）
│   ├── 404.html              404 页
│   └── partials/             head / header / footer / 文章列表 / 标签 / 分页
├── assets/css/
│   ├── main.css              全站样式
│   ├── chroma-light.css      代码高亮的浅色配色（生成产物）
│   └── chroma-dark.css       代码高亮的深色配色
├── static/
│   ├── favicon.svg
│   └── js/search.js          站内搜索（约 200 行原生 JS）
└── .github/workflows/deploy.yml
```

## 常用命令

| 目的 | 命令 |
| --- | --- |
| 本地预览（含草稿） | `hugo server -D` |
| 构建 | `hugo --minify --gc` |
| 新建文章 | `hugo new content posts/文件名.md` |
| 看草稿列表 | `hugo list drafts` |
| 清理缓存（改了模板没生效时） | 删除 `resources/` 后重新构建 |
| 重新生成代码配色 | `hugo gen chromastyles --style=github > assets/css/chroma-light.css` |

## 常见问题

**页面能打开但 CSS 没样式 / 图片 404**
`baseURL` 与真实访问地址不一致。GitHub Pages 部署时以 workflow 传入的为准，本地预览则会自动用 localhost。

**搜索提示「索引加载失败」**
`search.json` 只在 `hugo` 构建后生成，`hugo server` 下也能访问；如果 404，检查主页输出格式是否包含 `SearchIndex`（见 `hugo.toml` 的 `[outputs]`）。

**中文标签的 URL 是一串 `%E5%…`**
这是正常的百分号编码，能正常访问。想要干净的英文 URL，就用英文标签或英文文件名。

**想换主题观感**
只改 `assets/css/main.css` 顶部变量和排版规则即可。不建议引入 UI 框架——那会把首屏体积和复杂度都拉上去。

**想换生成器**
文章是纯 Markdown，front matter 也是通用字段，迁到 Astro / Hexo / 11ty 只差模板层。
