---
title: "Hugo 速查：每天会用到的十条命令"
date: 2026-10-03T08:40:00+08:00
tags: ["Hugo", "工具"]
summary: "本地预览、新建文章、构建发布、清理缓存，以及出问题时最该先看的几个地方。"
toc: true
---

日常写博客其实只用得上十来条命令。把它们贴在顺手的地方，比背文档有用。

## 1. 本地预览

```bash
hugo server -D
```

`-D` 表示连草稿一起渲染，访问 `http://localhost:1313`。改文件会自动刷新，不用重启。

## 2. 新建一篇文章

```bash
hugo new content posts/my-new-post.md
```

会按 `archetypes/` 里的模板生成 front matter，你只填正文。

## 3. 正式构建

```bash
hugo --minify --gc
```

产物在 `public/`。`--minify` 压缩 HTML/CSS/JS，`--gc` 清理没用的缓存文件。

## 4. 只构建不发布，检查报错

```bash
hugo --printPathWarnings --logLevel warn
```

模板写错、短代码缺参数、链接指向不存在的页面，都会在这一步暴露。

## 5. 生成新主题的语法高亮样式

```bash
hugo gen chromastyles --style=github > assets/css/chroma-light.css
hugo gen chromastyles --style=github-dark > assets/css/chroma-dark.css
```

本博客的代码配色就是这两条命令生成的，明暗两套靠 `<link media="...">` 切换。

## 6. 列出所有页面（排查漏构建）

```bash
hugo list all
```

## 7. 检查草稿与过期文章

```bash
hugo list drafts
hugo list future
hugo list expired
```

## 8. 清理缓存

```bash
hugo --gc
rm -rf resources/_gen
```

改了模板但页面没变化时，先删 `resources/`。

## 9. 用指定环境构建

```bash
hugo --environment production
```

CI 里通常会自动设置，本地想模拟线上效果时用。

## 10. 看版本与内置能力

```bash
hugo version
hugo env
```

`hugo version` 输出里的 `extended` 很重要：用 SCSS 或需要图片处理时，必须装 extended 版本。

## 出问题的排查顺序

1. 看构建输出里的 `ERROR`，Hugo 的报错通常直接给了文件和行号
2. 确认模板文件名与类型匹配（`single.html`、`list.html`、`index.json`）
3. 确认 `baseURL` 与部署地址一致，否则 CSS 和图片会 404
4. 清缓存再构建一次
