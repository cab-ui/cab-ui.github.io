<?xml version="1.0" encoding="utf-8"?>
<!--
  让浏览器把 /rss.xml 渲染成人能看的页面。
  只影响"人用浏览器点开"的场景，阅读器读取的仍然是原始 RSS。
-->
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <xsl:output method="html" version="5.0" encoding="utf-8" indent="yes"/>

  <xsl:template match="/rss/channel">
    <html lang="zh-cn">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title><xsl:value-of select="title"/> · RSS 订阅</title>
        <style>
          :root { --bg:#fff; --bg-soft:#fafaf9; --fg:#1c1c1a; --fg-soft:#44443f; --muted:#77776f; --border:#e6e4df; --accent:#2f5d9e; }
          @media (prefers-color-scheme: dark) {
            :root { --bg:#111312; --bg-soft:#16181a; --fg:#e7e6e1; --fg-soft:#c2c1ba; --muted:#8f8e87; --border:#2a2d2b; --accent:#86a9dd; }
          }
          body { margin:0; background:var(--bg); color:var(--fg); font:17px/1.75 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif; }
          .wrap { max-width:44rem; margin:0 auto; padding:2.5rem 1.25rem 4rem; }
          h1 { font-size:1.6rem; margin:0 0 .4rem; }
          .lead { color:var(--muted); font-size:.9rem; margin:0 0 1.8rem; }
          .box { border:1px solid var(--border); background:var(--bg-soft); border-radius:6px; padding:1rem 1.15rem; margin-bottom:2rem; }
          .box p { margin:0 0 .6rem; font-size:.9rem; color:var(--fg-soft); }
          .url { display:block; width:100%; box-sizing:border-box; font:13px/1.5 ui-monospace,Consolas,monospace; padding:.5rem .6rem; border:1px solid var(--border); border-radius:4px; background:var(--bg); color:var(--fg); margin-bottom:.6rem; }
          button { font:inherit; font-size:.85rem; padding:.45rem .85rem; border-radius:4px; border:1px solid var(--accent); background:var(--accent); color:#fff; cursor:pointer; }
          ul.items { list-style:none; padding:0; margin:0; }
          ul.items li { padding:1rem 0; border-bottom:1px solid var(--border); }
          ul.items a { color:var(--fg); font-weight:600; text-decoration:none; }
          ul.items a:hover { color:var(--accent); }
          .meta { font-size:.8rem; color:var(--muted); margin:.2rem 0 .35rem; }
          .desc { font-size:.92rem; color:var(--fg-soft); margin:0; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <h1><xsl:value-of select="title"/> · 订阅</h1>
          <p class="lead">这是 RSS 源。用阅读器订阅后，新文章会自动出现，不需要留邮箱。</p>

          <div class="box">
            <p>订阅地址（复制后粘贴到任意 RSS 阅读器）：</p>
            <code class="url" id="feed-url"><xsl:value-of select="atom:link/@href"/></code>
            <button id="copy" type="button">复制订阅地址</button>
            <p style="margin-top:.7rem">
              常用的：
              <a href="https://feedly.com/i/subscription/feed/{atom:link/@href}" target="_blank" rel="noopener">Feedly</a> ·
              <a href="https://www.inoreader.com/" target="_blank" rel="noopener">Inoreader</a> ·
              <a href="https://netnewswire.com/" target="_blank" rel="noopener">NetNewsWire</a> ·
              <a href="https://reederapp.com/" target="_blank" rel="noopener">Reeder</a>
            </p>
          </div>

          <ul class="items">
            <xsl:for-each select="item">
              <li>
                <a href="{link}"><xsl:value-of select="title"/></a>
                <div class="meta"><xsl:value-of select="pubDate"/></div>
                <p class="desc"><xsl:value-of select="description"/></p>
              </li>
            </xsl:for-each>
          </ul>
        </div>

        <script>
          //<![CDATA[
          (function () {
            var btn = document.getElementById('copy');
            var el = document.getElementById('feed-url');
            if (!btn || !el) return;
            btn.addEventListener('click', function () {
              var text = el.textContent.trim();
              var done = function () {
                btn.textContent = '已复制';
                setTimeout(function () { btn.textContent = '复制订阅地址'; }, 1600);
              };
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done, function () { window.prompt('手动复制：', text); });
              } else {
                window.prompt('手动复制：', text);
              }
            });
          })();
          //]]>
        </script>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
