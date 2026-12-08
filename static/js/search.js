/* ============================================================
   站内搜索：读取构建期生成的 search.json，纯前端匹配
   无第三方服务、无后端、无依赖
   ============================================================ */
(function () {
  'use strict';

  var root = document.getElementById('search-root');
  if (!root) return;

  var input = document.getElementById('search-input');
  var listEl = document.getElementById('search-results');
  var statusEl = document.getElementById('search-status');
  var indexUrl = root.getAttribute('data-index');

  var docs = null;
  var pending = null;
  var timer = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function mark(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (!t) return;
      out = out.replace(new RegExp('(' + escRe(esc(t)) + ')', 'gi'), '<mark>$1</mark>');
    });
    return out;
  }

  function loadIndex() {
    if (docs) return Promise.resolve(docs);
    if (pending) return pending;
    pending = fetch(indexUrl, { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('索引加载失败（HTTP ' + r.status + '）');
        return r.json();
      })
      .then(function (data) {
        docs = (data || []).map(function (d) {
          d._title = (d.title || '').toLowerCase();
          d._tags = ((d.tags || []).join(' ') || '').toLowerCase();
          d._content = (d.content || '').toLowerCase();
          return d;
        });
        return docs;
      })
      .catch(function (err) {
        pending = null;
        throw err;
      });
    return pending;
  }

  function snippet(doc, term) {
    var body = doc.content || doc.summary || '';
    if (!term) return body.slice(0, 110);
    var pos = body.toLowerCase().indexOf(term.toLowerCase());
    if (pos < 0) return body.slice(0, 110);
    var start = Math.max(0, pos - 40);
    var text = body.slice(start, start + 130);
    return (start > 0 ? '…' : '') + text + (start + 130 < body.length ? '…' : '');
  }

  function search(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(function (t) { return t.length > 0; });
    if (!terms.length) return [];

    var hits = [];
    docs.forEach(function (d) {
      var score = 0;
      var matched = 0;

      terms.forEach(function (t) {
        var s = 0;
        if (d._title.indexOf(t) >= 0) s += 12;
        if (d._tags.indexOf(t) >= 0) s += 6;
        var from = 0, count = 0, at;
        while ((at = d._content.indexOf(t, from)) >= 0 && count < 5) {
          count++;
          from = at + t.length;
        }
        s += count;
        if (s > 0) matched++;
        score += s;
      });

      if (matched > 0) {
        if (matched === terms.length) score *= 1.8;
        hits.push({ doc: d, score: score });
      }
    });

    hits.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return (b.doc.date || '').localeCompare(a.doc.date || '');
    });

    return hits.slice(0, 20);
  }

  function render(q) {
    if (!docs) return;
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);

    if (!terms.length) {
      listEl.innerHTML = '';
      statusEl.textContent = '输入关键词开始，空格分隔多个词。';
      return;
    }

    var hits = search(q);
    if (!hits.length) {
      listEl.innerHTML = '';
      statusEl.textContent = '没有找到匹配的文章，换个词试试。';
      return;
    }

    statusEl.textContent = '找到 ' + hits.length + ' 篇' + (hits.length >= 20 ? '（仅显示前 20 篇）' : '');

    listEl.innerHTML = hits.map(function (h) {
      var d = h.doc;
      return '<li>'
        + '<a href="' + esc(d.url) + '"><span class="hit-title">' + mark(d.title || '', terms) + '</span></a>'
        + '<div class="hit-snippet">' + mark(snippet(d, terms[0]), terms) + '</div>'
        + '</li>';
    }).join('');
  }

  function schedule(q) {
    clearTimeout(timer);
    timer = setTimeout(function () { render(q); }, 90);
  }

  function start(q) {
    if (!q.trim()) {
      render('');
      return;
    }
    statusEl.textContent = '正在加载索引…';
    loadIndex().then(function () {
      render(q);
    }).catch(function (err) {
      statusEl.textContent = err.message + '：请确认已执行 hugo 构建，且 search.json 位于站点根目录。';
    });
  }

  input.addEventListener('input', function () {
    var q = input.value;
    if (!docs && q.trim()) {
      statusEl.textContent = '正在加载索引…';
      loadIndex().then(function () { schedule(q); }).catch(function (err) {
        statusEl.textContent = err.message;
      });
    } else {
      schedule(q);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      input.focus();
    }
  });

  if (input.value) start(input.value);

  // 支持 /search/?q=关键词 直接带查询进入（方便分享与外部链接）
  try {
    var q0 = new URLSearchParams(window.location.search).get('q');
    if (q0) {
      input.value = q0;
      start(q0);
    }
  } catch (e) { /* 老浏览器忽略 */ }
})();
