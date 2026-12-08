---
title: "第一篇：这个博客是怎么搭起来的"
date: 2026-12-08T10:20:00+08:00
tags: ["建站", "Hugo", "静态站点"]
summary: "从零说明这套博客的每个零件：为什么是静态站点、内容怎么存、构建做什么、页面最后落在哪里。"
toc: true
---

这篇文章既是一篇示例文章，也是这套博客的说明书。读完它，你就知道每个文件该改哪里。

## 整体结构

整个博客只有四层，从下往上：

1. **Git 仓库**：唯一的内容来源。文章是 Markdown，图片是普通文件，版式是模板。
2. **构建**：Hugo 把 `content/` 里的 Markdown 和你写的模板，编译成纯 HTML。
3. **产物**：一个 `public/` 目录，里面全是 `.html`、`.css` 和图片，没有任何需要服务端执行的东西。
4. **托管**：GitHub Pages 把这些文件放到 CDN 上，全球访问。

所以运行时不存在的依赖：**没有数据库、没有后台管理、没有服务器进程**。挂了只需要重新构建一次。

## 目录约定

```text
my-blog/
├── hugo.toml          站点配置：标题、导航、永久链接
├── content/           所有文章（Markdown）
│   ├── posts/         博客正文
│   ├── about.md       关于页
│   ├── archive.md     归档页（用自定义模板渲染）
│   └── search.md      搜索页
├── layouts/           模板：把数据变成 HTML
├── assets/css/        样式（会被压缩并加指纹）
├── static/            原样拷贝的文件：favicon、js
└── .github/workflows/ push 后自动构建部署
```

## 一篇文章的最小写法

在 `content/posts/` 里新建 `my-post.md`：

```markdown
---
title: "文章标题"
date: 2026-12-01T09:00:00+08:00
tags: ["标签一", "标签二"]
summary: "一句话摘要，首页列表和 RSS 都用它。"
draft: false
toc: true
---

正文从这里开始。
```

`toc: true` 会让左侧出现目录（有二级标题时才会显示），`draft: true` 的文章构建时会被跳过。

## 关于永久链接

`hugo.toml` 里这一行决定了所有文章的地址：

```toml
[permalinks]
  posts = "/posts/:year/:month/:slug/"
```

结果是 `/posts/2026/12/first-post/`。**这个地址一旦发出就不要再改**，改了就断链、搜索引擎收录全丢。要改名，宁可新增一篇并把旧文 301 跳转。

## 脚注怎么用

在需要标注的地方写 `[^note]`，文末集中定义[^1]。渲染出来是一个可点击的上标，不会打断正文节奏。

## 下一步

改 `hugo.toml` 里的 `title`、`params.author`、`baseURL`，这个博客就是你的了。具体部署步骤见 [关于](/about/) 页里的说明。

[^1]: 这是脚注的实际内容。知识点型博客里脚注比括号好用，因为它不把正文切成碎片。
