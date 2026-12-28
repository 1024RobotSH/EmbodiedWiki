/* ============================================================
   具知 Embodied Wiki · UI 设计稿交互逻辑
   覆盖 PRD 4.7 全部页面与 4.8 未发布策略，模拟真实跳转
   ============================================================ */
(function () {
  const D = window.DESIGN;
  const catMap = Object.fromEntries(D.categories.map(c => [c.id, c]));
  const itemMap = Object.fromEntries(D.items.map(i => [i[0], {
    id: i[0], title: i[1], english: i[2], abbreviation: i[3], category: i[4],
    type: i[5], difficulty: i[6], summary: i[7], published: !!i[8], keywords: i[9] || []
  }]));
  const publishedIds = D.items.filter(i => i[8]).map(i => i[0]);
  const pendingIds = D.items.filter(i => !i[8]).map(i => i[0]);

  const TYPE = { "basic-concept": "基础概念", "algorithm": "算法", "technology": "技术", "hardware": "硬件", "framework": "开发框架", "platform": "软件平台" };
  const DIFF = { beginner: "入门", intermediate: "进阶", advanced: "高级" };
  const GRADS = ["g1", "g2", "g3", "g4", "g5", "g6"];

  const state = {
    route: "home", param: "", query: "", viewport: "desktop",
    filterCat: "all", menuOpen: false, ddActive: -1, ddOpen: false,
    favorites: load("embodied-wiki-favorites", ["pid", "slam"]),
    recent: load("embodied-wiki-recent", [])
  };

  function load(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : fallback.slice(); }
    catch (e) { return fallback.slice(); }
  }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
  function validPub(id) { return itemMap[id] && itemMap[id].published; }
  function readingMinutes(id) {
    const a = D.articles[id];
    if (!a) return 3;
    const txt = [a.intro, ...(a.plain || []), ...(a.example || []), a.tip || "", ...(a.robot || []), ...(a.compare || []).flat()]
      .join("").replace(/<[^>]+>/g, "");
    return Math.max(3, Math.min(5, Math.ceil(txt.length / 150)));
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function hl(text, q) {
    const t = esc(text);
    if (!q) return t;
    const safe = esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return t.replace(new RegExp("(" + safe + ")", "gi"), '<mark class="hit">$1</mark>');
  }
  function gradFor(id, salt) {
    let h = salt || 0;
    for (let k = 0; k < id.length; k++) h = (h * 31 + id.charCodeAt(k)) % 997;
    return GRADS[h % GRADS.length];
  }
  function tagDiff(d) { return `<span class="tag ${d === 'beginner' ? 'tag-green' : d === 'intermediate' ? 'tag-brand' : 'tag-warm'}">${DIFF[d] || d}</span>`; }
  function tagStatus(pub) { return pub ? `<span class="tag tag-green">已发布</span>` : `<span class="tag tag-slate">待发布</span>`; }

  function navigate(route, param, query) {
    state.route = route; state.param = param || ""; state.query = query || "";
    state.menuOpen = false; state.ddOpen = false; state.ddActive = -1;
    if (route === "detail" && validPub(param)) {
      state.recent = [{ id: param, visitedAt: new Date().toISOString() }]
        .concat(state.recent.filter(r => r && r.id !== param)).slice(0, 10);
      save("embodied-wiki-recent", state.recent);
    }
    if (route === "all") state.filterCat = "all";
    render();
    document.querySelector(".canvas").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  window.__nav = navigate;

  /* ---------- 顶部导航 ---------- */
  function renderNav() {
    const r = state.route;
    const active = r === "detail" || r === "planned" ? "all" : r === "category" ? "categories" : r;
    const favCount = state.favorites.filter(validPub).length;
    const links = [
      ["home", "首页", "home"], ["categories", "知识分类", "categories"],
      ["all", "全部知识", "all"], ["favorites", "我的收藏", "favorites"]
    ];
    return `<header class="nav"><div class="nav-inner">
      <div class="brand" data-go="home">
        <div class="brand-mark"><svg viewBox="0 0 24 24" width="21" height="21" fill="none"><circle cx="12" cy="3.1" r="1.5" fill="#fff"/><path d="M12 4.7v2.3" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><rect x="4.3" y="7.1" width="15.4" height="12.8" rx="4.4" stroke="#fff" stroke-width="1.9"/><circle cx="9.4" cy="12.9" r="1.6" fill="#fff"/><circle cx="14.6" cy="12.9" r="1.6" fill="#fff"/><path d="M9.9 16.9h4.2" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/></svg></div>
        <span class="brand-cn nowrap">具知</span><span class="brand-en nowrap">EMBODIED WIKI</span>
      </div>
      <nav class="nav-links ${state.menuOpen ? 'open' : ''}">
        ${links.map(([key, label]) => `<a class="nowrap ${active === key ? 'on' : ''}" data-go="${key}">${label}${key === 'favorites' && favCount ? `<span class="nav-fav-count">${favCount}</span>` : ''}</a>`).join("")}
      </nav>
      <div class="nav-search">
        <svg class="search-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="nav-q" type="text" placeholder="搜索知识点…" value="${esc(state.query)}" autocomplete="off" aria-label="搜索知识点">
        ${state.ddOpen ? renderDropdown() : ''}
      </div>
      <button class="mobile-menu-btn" id="menu-btn" aria-label="菜单">☰</button>
    </div></header>`;
  }
  function matches(q) {
    q = (q || "").trim().toLowerCase();
    if (!q) return [];
    return D.items.map(i => itemMap[i[0]]).filter(it => it.published &&
      [it.title, it.english, it.abbreviation, it.keywords.join(" "), it.summary].join(" ").toLowerCase().includes(q)
    ).slice(0, 8);
  }
  function renderDropdown() {
    const q = state.query.trim();
    const list = matches(q);
    if (!q) return "";
    return `<div class="dropdown">
      <div class="dropdown-head">搜索建议 · ${list.length} 条匹配</div>
      ${list.length ? list.map((it, idx) => `<div class="dropdown-item ${idx === state.ddActive ? 'active' : ''}" data-go="detail" data-param="${it.id}">
        <span class="tag tag-brand">${esc(it.abbreviation || TYPE[it.type])}</span>
        <span class="di-title nowrap">${hl(it.title, q)}</span>
        <span class="di-cat">${esc(catMap[it.category].name)}</span>
      </div>`).join("") : `<div class="dropdown-item"><span style="font-size:13px;color:var(--ink-3)">没有匹配的知识点</span></div>`}
      <div class="dropdown-foot" data-go="search" data-query="${esc(q)}">查看全部结果 →</div>
    </div>`;
  }
  function renderFooter() {
    return `<footer class="footer"><div class="wrap footer-inner">
      <b>具知 Embodied Wiki</b><span>具身智能通识百科 · 让复杂的知识变得简单易懂</span>
      <span class="spacer"></span><span>12 个领域 · 60 个知识点 · 12 篇样板文章</span>
      <span>V1.0 · 浅色主题</span>
    </div></footer>`;
  }

  /* ---------- 组件：知识点卡片 ---------- */
  function itemCard(it, showCat) {
    const g = gradFor(it.id);
    return `<div class="card item-card ${g} click ${it.published ? '' : 'pending-card'}" data-go="${it.published ? 'detail' : 'planned'}" data-param="${it.id}">
      <div class="item-head">
        <span class="item-title nowrap">${esc(it.title)}</span>
        ${it.abbreviation ? `<span class="tag tag-brand">${esc(it.abbreviation)}</span>` : ''}
        ${tagStatus(it.published)}
      </div>
      <div class="item-en nowrap">${esc(it.english)}</div>
      <div class="item-sum">${esc(it.summary)}</div>
      ${it.published ? '' : '<div class="pending-cue">内容整理中 · 查看占位页 →</div>'}
      <div class="item-foot">
        <span class="tag ${it.type === 'hardware' ? 'tag-warm' : 'tag-brand'}">${TYPE[it.type]}</span>
        ${tagDiff(it.difficulty)}
        ${showCat ? `<span class="cat-name">${esc(catMap[it.category].name)}</span>` : ''}
      </div>
    </div>`;
  }

  /* ---------- 1. 首页 ---------- */
  function renderHome() {
    const rec = D.recommended.map(id => itemMap[id]).filter(Boolean);
    const recent = state.recent.map(r => itemMap[r && r.id]).filter(it => it && it.published).slice(0, 6);
    return `<div class="wrap">
      <section class="hero">
        <h1 class="nowrap">让复杂的具身智能知识变得简单易懂</h1>
        <p class="hero-sub">用<strong>一句话认识、通俗解释、生活实例</strong>，看懂技术概念及其在<strong>真实机器人</strong>中的用途。</p>
        <div class="search-lg">
          <svg class="search-ico" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input id="hero-q" type="text" placeholder="搜索知识点，例如：PID、VLA、SLAM" autocomplete="off">
          <button class="btn btn-primary" id="hero-go">搜索</button>
        </div>
        <div class="hero-quick"><b>热门搜索：</b>
          ${["PID", "VLA", "SLAM", "ROS 2", "相机距离"].map(t => `<button data-go="search" data-query="${t}">${t}</button>`).join("")}
        </div>
        <div class="hero-domains">
          ${D.categories.map(c => `<span class="domain-chip click" data-go="category" data-param="${c.id}"><span class="chip-dot ${c.grad}"></span>${c.name}</span>`).join("")}
        </div>
        <div class="hero-stats">
          <div class="stat"><b>12</b><span>知识领域</span></div>
          <div class="stat"><b>121</b><span>核心知识点</span></div>
          <div class="stat"><b>121</b><span>已发布文章</span></div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><span class="sec-num">01</span><h2 class="sec-title nowrap">知识领域</h2><span class="sec-en nowrap">Domains</span>
          <a class="sec-more" data-go="categories">浏览全部领域 →</a></div>
        <div class="grid-4">${D.categories.map(c => `<div class="card domain-card ${c.grad} click" data-go="category" data-param="${c.id}">
          <div class="domain-top"><div class="domain-icon">${domainIcon(c.id)}</div>
            <div style="min-width:0"><h3 class="nowrap">${c.name}</h3><div class="domain-en nowrap">${c.en}</div></div></div>
          <div class="domain-desc">${c.desc}</div>
          <div class="domain-foot"><span>5 个知识点 · <b>${D.items.filter(i => i[4] === c.id && i[8]).length} 篇已发布</b></span><span>→</span></div>
        </div>`).join("")}</div>
      </section>

      <section class="section">
        <div class="section-head"><span class="sec-num">02</span><h2 class="sec-title nowrap">编辑推荐</h2><span class="sec-en nowrap">Start Here</span>
          <a class="sec-more" data-go="all">查看全部知识 →</a></div>
        <div class="grid-3">${rec.map(it => itemCard(it, true)).join("")}</div>
      </section>

      <section class="section">
        <div class="section-head"><span class="sec-num">03</span><h2 class="sec-title nowrap">最近浏览</h2><span class="sec-en nowrap">Recently Viewed</span></div>
        ${recent.length ? `<div class="grid-3">${recent.map(it => itemCard(it, true)).join("")}</div>`
          : `<div class="empty-box"><div class="big">0</div><h2 class="nowrap">还没有浏览记录</h2><p>打开任意一篇知识详情，这里会按访问时间记录最近 10 条。</p><button class="btn btn-primary" data-go="detail" data-param="pid">从「PID 控制」开始阅读</button></div>`}
      </section>
    </div>`;
  }

  /* ---------- 2. 知识分类总览 ---------- */
  function renderCategories() {
    return `<div class="wrap">
      <div class="page-head">
        <h1 class="nowrap">知识分类</h1>
        <p>按<strong>12 个一级领域</strong>组织具身智能知识体系；每个领域收录 5 个核心知识点，点击卡片进入该领域列表。</p>
        <div class="head-tags"><span class="tag tag-brand">12 个领域</span><span class="tag tag-green">60 个知识点目录</span><span class="tag tag-warm">12 篇已发布样板</span></div>
      </div>
      <div class="grid-4">${D.categories.map(c => {
        const pub = D.items.filter(i => i[4] === c.id && i[8]).length;
        return `<div class="card domain-card ${c.grad} click" data-go="category" data-param="${c.id}">
          <div class="domain-top"><div class="domain-icon">${domainIcon(c.id)}</div>
            <div style="min-width:0"><h3 class="nowrap">${String(c.order).padStart(2, '0')} · ${c.name}</h3><div class="domain-en nowrap">${c.en}</div></div></div>
          <div class="domain-desc">${c.desc}</div>
          <div class="domain-foot"><span>目录 5 个 · <b>已发布 ${pub}</b></span><span>进入领域 →</span></div>
        </div>`;
      }).join("")}</div>
    </div>`;
  }

  /* ---------- 3. 领域知识列表 ---------- */
  function renderCategory(id) {
    const c = catMap[id];
    if (!c) return render404();
    const list = D.items.filter(i => i[4] === id).map(i => itemMap[i[0]]);
    const pub = list.filter(i => i.published).length;
    return `<div class="wrap">
      <div class="crumb"><a data-go="home">首页</a><span class="sep">/</span><a data-go="categories">知识分类</a><span class="sep">/</span><span class="cur">${c.name}</span></div>
      <div class="page-head ${c.grad}">
        <div style="display:flex;align-items:center;gap:12px"><div class="domain-icon">${domainIcon(c.id)}</div><h1 class="nowrap">${c.name}</h1></div>
        <p>${c.desc}</p>
        <div class="head-tags"><span class="tag tag-brand">${c.en}</span><span class="tag tag-green">已发布 ${pub} / 目录 5</span><span class="tag tag-slate">待发布 ${5 - pub}</span></div>
      </div>
      <div class="section" style="padding-top:8px">
        <div class="section-head"><span class="sec-num">${String(c.order).padStart(2, '0')}</span><h2 class="sec-title nowrap">领域知识点</h2><span class="sec-en nowrap">Knowledge Points</span>
          <a class="sec-more" data-go="all">查看全部知识 →</a></div>
        <div class="grid-3">${list.map(it => itemCard(it, false)).join("")}</div>
        <div class="spec-note" style="margin-top:18px">${'<strong>状态说明：</strong>标记「待发布」的目录条目可预览名称与简介，但暂不提供详情跳转；对应文章发布后自动变为可点击。'}</div>
      </div>
    </div>`;
  }

  /* ---------- 4. 全部知识 ---------- */
  function renderAll() {
    const f = state.filterCat;
    const list = D.items.map(i => itemMap[i[0]]).filter(it => f === "all" || it.category === f);
    return `<div class="wrap">
      <div class="crumb"><a data-go="home">首页</a><span class="sep">/</span><span class="cur">全部知识</span></div>
      <div class="page-head">
        <h1 class="nowrap">全部知识</h1>
        <p>跨领域浏览全部 <strong>60 个知识点目录</strong>。已发布文章可直接阅读，待发布条目可进入各自的内容占位页，发布后自动切换为完整文章。</p>
        <div class="head-tags"><span class="tag tag-green">已发布 ${publishedIds.length}</span><span class="tag tag-slate">待发布 ${pendingIds.length}</span></div>
        <div style="margin-top:14px"><button class="btn btn-soft" data-go="planned-index">浏览全部 ${pendingIds.length} 个待发布占位页 →</button></div>
      </div>
      <div class="filter-bar">
        <button class="filter-pill ${f === 'all' ? 'on' : ''}" data-filter="all">全部 60</button>
        ${D.categories.map(c => `<button class="filter-pill ${f === c.id ? 'on' : ''}" data-filter="${c.id}">${c.name} · 5</button>`).join("")}
      </div>
      <div class="grid-4">${list.map(it => itemCard(it, true)).join("")}</div>
    </div>`;
  }

  /* ---------- 5. 知识详情 ---------- */
  function renderDetail(id) {
    const it = itemMap[id];
    if (!it || !it.published) return it ? renderPlanned(id) : render404();
    const a = D.articles[id];
    const c = catMap[it.category];
    const fav = state.favorites.includes(id);
    const rel = (a && a.related ? a.related : []).map(rid => itemMap[rid]).filter(Boolean);
    const secs = [];
    if (a) {
      secs.push({ t: "一句话认识", html: `<div class="callout-intro"><div class="label">一句话认识 · IN ONE SENTENCE</div><p>${a.intro}</p></div>` });
      secs.push({ t: "通俗解释", html: a.plain.map(p => `<p>${p}</p>`).join("") });
      if (a.example) secs.push({ t: "生活中的例子", html: a.example.map(p => `<p>${p}</p>`).join("") });
      if (a.formula) secs.push({ t: "核心原理", html: `<p>其基本关系可表示为：</p><div class="formula-box">${a.formula}</div><div class="var-list">${a.vars.map(v => `<div class="var-row"><code>${v[0]}</code>${v[1]}</div>`).join("")}</div>${a.tip ? `<div class="callout-tip">${a.tip}</div>` : ''}` });
      else if (a.tip) secs.push({ t: "核心原理", html: `<div class="callout-tip">${a.tip}</div>` });
      secs.push({ t: "机器人中的应用", html: a.robot.map(p => `<p>${p}</p>`).join("") });
      if (a.compare) secs.push({ t: "容易混淆的概念", html: `<div class="compare-box">${a.compare.map(p => `<div class="compare-item"><b>${p[0]}</b><span>${p[1]}</span></div>`).join("")}</div>` });
      secs.push({ t: "延伸阅读", html: `<div class="related-links">${rel.length ? rel.map(r => `<span class="related-chip ${r.published ? '' : 'pending'}" ${r.published ? `data-go="detail" data-param="${r.id}"` : `data-go="planned" data-param="${r.id}"`}>${esc(r.title)}${r.published ? ' →' : ' · 待发布'}</span>`).join("") : '<span style="color:var(--ink-3)">暂无</span>'}</div>` });
    } else {
      secs.push({ t: "一句话认识", html: `<div class="callout-intro"><div class="label">一句话认识</div><p>${esc(it.summary)}</p></div>` });
    }
    return `<div class="wrap">
      <div class="crumb"><a data-go="home">首页</a><span class="sep">/</span><a data-go="categories">知识分类</a><span class="sep">/</span><a data-go="category" data-param="${c.id}">${c.name}</a><span class="sep">/</span><span class="cur">${it.title}</span></div>
      <div class="detail-layout">
        <article class="card article-card ${c.grad}">
          <div class="article-title-row">
            <div style="min-width:0;flex:1">
              <h1 class="article-title nowrap">${esc(it.title)}</h1>
              <div class="article-en nowrap">${esc(it.english)}${it.abbreviation ? ' · ' + esc(it.abbreviation) : ''}</div>
            </div>
            <button class="btn btn-fav ${fav ? 'active' : ''}" data-fav="${id}">${fav ? '★ 已收藏' : '☆ 收藏'}</button>
          </div>
          <div class="article-meta"><span class="tag tag-brand">${c.name}</span><span class="tag ${it.type === 'hardware' ? 'tag-warm' : 'tag-brand'}">${TYPE[it.type]}</span>${tagDiff(it.difficulty)}<span class="tag tag-green">已发布</span></div>
          <div class="article-tagline">最近更新 <b>2026-12-25</b> · <b>${readingMinutes(id)} 分钟</b>阅读 · <b>内容状态：已审核</b></div>
          ${secs.map(s => `<section class="article-sec" id="sec-${secs.indexOf(s)}"><h2 class="nowrap">${s.t}</h2>${s.html}</section>`).join("")}
        </article>
        <aside class="sidebar">
          <div class="card side-card ${c.grad}"><div class="side-title">本页目录</div>
            <div class="toc-list">${secs.map((s, idx) => `<a href="#sec-${idx}">${s.t}</a>`).join("")}</div></div>
          <div class="card side-card ${c.grad}"><div class="side-title">知识档案</div>
            <div class="meta-row"><span>英文名称</span><b>${esc(it.english)}</b></div>
            <div class="meta-row"><span>常用缩写</span><b>${esc(it.abbreviation || '—')}</b></div>
            <div class="meta-row"><span>所属领域</span><b>${c.name}</b></div>
            <div class="meta-row"><span>知识类型</span><b>${TYPE[it.type]}</b></div>
            <div class="meta-row"><span>难度等级</span><b>${DIFF[it.difficulty]}</b></div>
            <div class="meta-row"><span>更新时间</span><b>2026-12-25</b></div>
          </div>
        </aside>
      </div>
    </div>`;
  }

  /* ---------- 6. 搜索结果 ---------- */
  function renderSearch(q) {
    const list = D.items.map(i => itemMap[i[0]]).filter(it => {
      if (!q) return false;
      const s = q.toLowerCase();
      return [it.title, it.english, it.abbreviation, it.keywords.join(" "), it.summary].join(" ").toLowerCase().includes(s);
    });
    const pub = list.filter(i => i.published);
    return `<div class="wrap">
      <div class="crumb"><a data-go="home">首页</a><span class="sep">/</span><span class="cur">搜索结果</span></div>
      <div class="page-head">
        <h1 class="nowrap">知识搜索</h1>
        <p>支持<strong>中文名称、英文名称、缩写、关键词与简介</strong>本地模糊搜索，结果按相关性排序。</p>
        <div class="inline-search" style="margin-top:16px">
          <svg class="search-ico" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input id="result-q" type="text" value="${esc(q)}" placeholder="输入关键词…">
        </div>
      </div>
      <div class="result-meta">关键词 <b>「${esc(q)}」</b> · 匹配 <b>${pub.length}</b> 篇已发布文章${list.length - pub.length ? `（另有 ${list.length - pub.length} 个待发布目录未纳入结果）` : ''}</div>
      ${pub.length ? `<div class="result-list">${pub.map(it => `<div class="card result-card ${gradFor(it.id)} click" data-go="detail" data-param="${it.id}">
        <h3 class="nowrap">${hl(it.title, q)}<span class="r-en">${hl(it.english, q)}</span></h3>
        <p>${hl(it.summary, q)}</p>
        <div class="r-foot"><span class="tag tag-brand">${esc(catMap[it.category].name)}</span>${it.abbreviation ? `<span class="tag tag-warm">${hl(it.abbreviation, q)}</span>` : ''}<span class="tag ${it.type === 'hardware' ? 'tag-warm' : 'tag-brand'}">${TYPE[it.type]}</span>${tagDiff(it.difficulty)}</div>
      </div>`).join("")}</div>`
        : `<div class="empty-box"><div class="big">∅</div><h2 class="nowrap">没有找到匹配的知识</h2><p>试试英文名称、常用缩写（如 FOC、SLAM、VLA），或浏览知识分类。</p><div style="display:flex;gap:10px;justify-content:center"><button class="btn btn-primary" data-go="categories">浏览 12 个领域</button><button class="btn btn-soft" data-go="home">返回首页</button></div></div>`}
    </div>`;
  }

  /* ---------- 7. 我的收藏 ---------- */
  function renderFavorites() {
    const list = state.favorites.filter(validPub).map(id => itemMap[id]);
    return `<div class="wrap">
      <div class="crumb"><a data-go="home">首页</a><span class="sep">/</span><span class="cur">我的收藏</span></div>
      <div class="page-head">
        <h1 class="nowrap">我的收藏</h1>
        <p>保存感兴趣的知识，收藏状态仅保存在<strong>浏览器本地</strong>，无需登录，刷新后仍然存在。</p>
        <div class="head-tags"><span class="tag tag-red">已收藏 ${list.length} 篇</span></div>
      </div>
      ${list.length ? `<div class="grid-3">${list.map(it => `<div style="position:relative">
        ${itemCard(it, true)}
        <button class="btn btn-fav active" data-fav="${it.id}" style="position:absolute;top:12px;right:12px;height:30px;padding:0 9px;font-size:11.5px">★ 取消</button>
      </div>`).join("")}</div>`
        : `<div class="empty-box"><div class="big">☆</div><h2 class="nowrap">还没有收藏任何知识</h2><p>在知识详情页点击「收藏」，即可把内容保存到这里。</p><button class="btn btn-primary" data-go="detail" data-param="pid">去看看 PID 控制</button></div>`}
    </div>`;
  }

  /* ---------- 8. 待发布占位页（PRD 4.8） ---------- */
  function renderPlanned(id) {
    const it = itemMap[id];
    if (!it) return render404();
    const c = catMap[it.category];
    const idx = pendingIds.indexOf(id);
    const prev = idx > 0 ? pendingIds[idx - 1] : null;
    const next = idx >= 0 && idx < pendingIds.length - 1 ? pendingIds[idx + 1] : null;
    return `<div class="wrap">
      <div class="crumb"><a data-go="home">首页</a><span class="sep">/</span><a data-go="categories">知识分类</a><span class="sep">/</span><a data-go="category" data-param="${c.id}">${c.name}</a><span class="sep">/</span><span class="cur">${it.title}</span></div>
      <div class="state-box">
        <div class="code">✎</div>
        <h1 class="nowrap">${esc(it.title)}</h1>
        <p style="font-family:var(--font-en);color:var(--ink-3);font-size:12.5px">${esc(it.english)}</p>
        <div style="display:flex;gap:8px;justify-content:center;margin-bottom:16px"><span class="tag tag-slate">待发布</span><span class="tag tag-brand">${c.name}</span><span class="tag tag-slate">占位页 ${String(idx + 1).padStart(2, '0')} / ${pendingIds.length}</span></div>
        <p><strong>内容整理中。</strong>该知识点已收录于目录，完整百科文章正在编写与审核中；发布后将自动开放阅读、搜索与收藏。</p>
        <p style="font-size:12.5px;color:var(--ink-3)">简介：${esc(it.summary)}</p>
        <div style="display:flex;gap:10px;justify-content:center"><button class="btn btn-primary" data-go="category" data-param="${c.id}">返回「${c.name}」</button><button class="btn btn-soft" data-go="planned-index">全部待发布目录</button><button class="btn btn-soft" data-go="home">回到首页</button></div>
        <div class="planned-pager">
          ${prev ? `<button class="btn btn-soft" data-go="planned" data-param="${prev}">← 上一个：${esc(itemMap[prev].title)}</button>` : '<span></span>'}
          ${next ? `<button class="btn btn-soft" data-go="planned" data-param="${next}">下一个：${esc(itemMap[next].title)} →</button>` : ''}
        </div>
      </div>
    </div>`;
  }

  /* ---------- 8b. 待发布目录总览（48 个占位页快捷入口） ---------- */
  function renderPlannedIndex() {
    return `<div class="wrap">
      <div class="crumb"><a data-go="home">首页</a><span class="sep">/</span><a data-go="all">全部知识</a><span class="sep">/</span><span class="cur">待发布目录</span></div>
      <div class="page-head">
        <h1 class="nowrap">待发布目录 · 48 个占位页</h1>
        <p>60 个核心知识点中已有 12 篇样板文章发布，其余 <strong>48 个目录条目</strong>均可点击进入各自的内容占位页；发布后自动切换为完整文章并进入搜索索引。</p>
        <div class="head-tags"><span class="tag tag-slate">48 个可跳转占位页</span><span class="tag tag-brand">12 个领域 × 4 篇</span><span class="tag tag-green">12 篇已发布</span></div>
      </div>
      <div class="grid-3">${D.categories.map(c => {
        const pend = D.items.filter(i => i[4] === c.id && !i[8]);
        return `<div class="card planned-group ${c.grad}">
          <div class="domain-top"><div class="domain-icon">${domainIcon(c.id)}</div>
            <div style="min-width:0"><h3 class="nowrap">${esc(c.name)}</h3><div class="domain-en nowrap">${esc(c.en)}</div></div></div>
          <div class="planned-links">${pend.map(i => `<button class="planned-link" data-go="planned" data-param="${i[0]}"><span class="nowrap">${esc(i[1])}</span><span class="planned-arrow">占位页 →</span></button>`).join("")}</div>
          <div class="domain-foot"><span>待发布 <b>${pend.length}</b> / 目录 5</span><span data-go="category" data-param="${c.id}" style="cursor:pointer">查看领域 →</span></div>
        </div>`;
      }).join("")}</div>
    </div>`;
  }

  /* ---------- 9. 404 ---------- */
  function render404() {
    return `<div class="wrap"><div class="state-box">
      <div class="code">404</div>
      <h1 class="nowrap">这个页面不存在</h1>
      <p>可能链接有误，或对应的知识点不在 60 个核心目录内。可以从首页重新查找。</p>
      <div style="display:flex;gap:10px;justify-content:center"><button class="btn btn-primary" data-go="home">返回首页</button><button class="btn btn-soft" data-go="search" data-query="PID">搜索知识</button></div>
    </div></div>`;
  }

  /* ---------- 10. 设计规范与跳转图（全部为唯一确定值） ---------- */
  function renderDesignSystem() {
    const colors = [
      ["页面背景", "#EEF2F9"], ["页面渐变起点", "#F3F6FC"], ["页面渐变终点", "#E8EDF7"],
      ["主文字 / 标题", "#161D2E"], ["正文次级", "#4C5770"], ["辅助说明", "#7C879D"],
      ["主强调", "#4558E8"], ["渐变末端", "#7356E6"], ["重点加粗文字", "#2F3FC4"],
      ["推荐 / 进阶", "#B8651B"], ["已发布 / 入门", "#1C7F5C"], ["待发布", "#6B7690"],
      ["收藏激活 / 错误", "#C13C4A"], ["分割线", "#D8E0EE"], ["搜索命中高亮", "#FFE7A8"]
    ];
    const grads = [
      ["--grad-card-1", "#F3F7FF → #E3ECFF", "数学基础 / 机器视觉与感知 / 仿真与训练"],
      ["--grad-card-2", "#F6F4FF → #EAE5FF", "机械与机器人 / 运动规划与控制"],
      ["--grad-card-3", "#F0F9FF → #E0F1FF", "电子与嵌入式 / 定位与导航"],
      ["--grad-card-4", "#FAF4FF → #F1E6FF", "电机与驱动 / 人工智能"],
      ["--grad-card-5", "#F2FAF7 → #E1F3EC", "传感器 / 机器人开发"],
      ["--grad-card-6", "#FFF7F0 → #FFE9D8", "大模型与具身模型"]
    ];
    const typeRows = [
      ["首页 Hero H1", "34px / 800", "强制单行", "--fs-h1"],
      ["内页页头 H1", "28px / 800", "强制单行", "page-head h1"],
      ["详情标题", "30px / 800", "强制单行", ".article-title"],
      ["区块 H2", "22px / 800", "强制单行", "--fs-h2"],
      ["详情章节 H2", "19px / 800", "强制单行", ".article-sec h2"],
      ["卡片标题", "16px / 800", "强制单行，超出省略", "--fs-title"],
      ["搜索结果标题", "17px / 800", "强制单行，超出省略", ".result-card h3"],
      ["一句话认识", "16px / 700", "多行，行高 1.7", ".callout-intro p"],
      ["正文段落", "15px / 400", "多行，行高 1.85，限宽 820px", ".article-sec p"],
      ["辅助 / 标签", "11.5px / 700", "强制单行", ".tag"]
    ];
    const routes = [
      ["/", "首页", "搜索 Hero、12 领域卡、编辑推荐、最近浏览"],
      ["/categories", "知识分类", "12 个领域卡（4 列 × 3 行）"],
      ["/category/:categoryId", "领域知识列表", "5 个知识点目录卡（3 列）"],
      ["/all", "全部知识", "60 个目录卡（4 列）+ 12 领域筛选"],
      ["/knowledge/:id", "知识详情（已发布）", "12 篇样板文章完整正文"],
      ["/search?q=", "搜索结果", "已发布文章命中高亮 + 相关性排序"],
      ["/favorites", "我的收藏", "LocalStorage 收藏卡 + 空状态"],
      ["/planned", "待发布目录", "48 个待发布条目的占位页快捷入口"],
      ["/knowledge/:id（待发布）", "待发布占位页", "48 个目录条目各自的内容整理中占位页"],
      ["/404", "404 页面", "无效 ID / 未匹配路径"]
    ];
    return `<div class="wrap">
      <div class="page-head">
        <h1 class="nowrap">设计系统与页面跳转图</h1>
        <p>交付给 <strong>Figma 搭建与前端实现</strong>的唯一确定规格：单一浅色主题、固定色值与渐变 token、单行标题规则、8pt 栅格与完整路由清单。</p>
        <div class="head-tags"><span class="tag tag-brand">画布 1440 / 768 / 390</span><span class="tag tag-green">仅浅色模式</span><span class="tag tag-warm">卡片全渐变</span></div>
      </div>

      <section class="section">
        <div class="section-head"><span class="sec-num">01</span><h2 class="sec-title nowrap">色彩与渐变 Token</h2><span class="sec-en nowrap">Color & Gradient</span></div>
        <div class="spec-grid">
          <div class="card spec-card g1"><h3 class="nowrap">基础色板（固定 HEX）</h3>
            ${colors.map(([name, hex]) => `<div class="swatch-row"><div class="swatch" style="background:${hex}"></div><code>${hex}</code><span>${name}</span></div>`).join("")}
          </div>
          <div class="card spec-card g2"><h3 class="nowrap">卡片渐变规格（禁止纯白）</h3>
            <table class="spec-table"><thead><tr><th>Token</th><th>135° 起止色</th><th>对应领域</th></tr></thead><tbody>
              ${grads.map(([tok, hex, domain]) => `<tr><td><code>${tok}</code></td><td><b>${hex}</b></td><td>${domain}</td></tr>`).join("")}
            </tbody></table>
            <p class="spec-note"><strong>整体背景：</strong><code>linear-gradient(178deg, #F3F6FC 0%, #EEF2F9 52%, #E8EDF7 100%)</code>。<strong>结构：</strong>冷蓝灰底 + 135° 渐变卡 + 1px <code>#D8E0EE</code> 72% 边框 + <code>0 2px 6px rgba(41,55,110,.05)</code> 阴影。所有卡片一律渐变，不使用纯白卡片。</p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><span class="sec-num">02</span><h2 class="sec-title nowrap">字号、标题与强调规则</h2><span class="sec-en nowrap">Typography</span></div>
        <div class="spec-grid">
          <div class="card spec-card g3"><h3 class="nowrap">字号层级（唯一值）</h3>
            <table class="spec-table"><thead><tr><th>角色</th><th>字号 / 字重</th><th>换行规则</th><th>CSS</th></tr></thead><tbody>
              ${typeRows.map(([role, size, wrap, css]) => `<tr><td>${role}</td><td><b>${size}</b></td><td>${wrap}</td><td><code>${css}</code></td></tr>`).join("")}
            </tbody></table>
            <p class="spec-note"><strong>字体：</strong>中文 <code>Microsoft YaHei</code>，英文与数字 <code>Inter</code>。<strong>通用规则：</strong>全部标题、标签、按钮强制单行 <code>nowrap + 省略号</code>；仅真实正文内容允许多行。</p>
          </div>
          <div class="card spec-card g4"><h3 class="nowrap">重点内容与颜色区分</h3>
            <p class="spec-note"><strong>核心定义加粗：</strong>「一句话认识」使用 <b>16px / 700</b> + 左侧 <b>4px</b> 主色竖条 + <code>#ECEFFF → #F3ECFF</code> 渐变底。<br>
            <strong>关键术语：</strong><span class="txt-brand">#2F3FC4 蓝紫加粗</span>（如 <span class="keyword">SLAM</span>、<span class="keyword">PWM</span>）；一般强调使用 <span class="txt-strong">#161D2E 近黑加粗</span>。<br>
            <strong>标签语义色：</strong><span class="tag tag-green">#1C7F5C 已发布 / 入门</span> <span class="tag tag-brand">#2F3FC4 领域 / 算法</span> <span class="tag tag-warm">#B8651B 硬件 / 进阶</span> <span class="tag tag-slate">#6B7690 待发布</span> <span class="tag tag-red">#C13C4A 已收藏</span>。<br>
            <strong>搜索命中：</strong><mark class="hit">#FFE7A8 底 + #7A4700 加粗</mark>。<br>
            <strong>阅读时长：</strong>按正文字符数 ÷ 150 向上取整，最小 3 分钟、最大 5 分钟，每篇文章仅显示一个确定整数。</p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><span class="sec-num">03</span><h2 class="sec-title nowrap">完整页面跳转图</h2><span class="sec-en nowrap">Sitemap & Flow</span></div>
        <div class="card spec-card g5" style="padding:20px">
          <svg class="sitemap-svg" viewBox="0 0 1120 470" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="nb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8edff"/><stop offset="100%" stop-color="#dfe6ff"/></linearGradient>
              <linearGradient id="nv" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f1ebff"/><stop offset="100%" stop-color="#e7e4ff"/></linearGradient>
              <marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#8d9ac4"/></marker>
            </defs>
            <g font-family="Microsoft YaHei, Inter, sans-serif" font-size="13" fill="#161d2e" text-anchor="middle">
              <rect x="30" y="30" width="170" height="56" rx="12" fill="url(#nb)" stroke="#4558e8" stroke-width="1.5"/><text x="115" y="55" font-weight="700">首页  /</text><text x="115" y="73" font-size="11" fill="#7c879d">搜索 · 领域 · 推荐 · 最近</text>
              <rect x="250" y="30" width="170" height="56" rx="12" fill="url(#nb)" stroke="#c3cee8"/><text x="335" y="55" font-weight="700">知识分类  /categories</text><text x="335" y="73" font-size="11" fill="#7c879d">12 个领域入口</text>
              <rect x="470" y="30" width="180" height="56" rx="12" fill="url(#nb)" stroke="#c3cee8"/><text x="560" y="55" font-weight="700">全部知识  /all</text><text x="560" y="73" font-size="11" fill="#7c879d">60 目录 · 12 领域筛选</text>
              <rect x="700" y="30" width="170" height="56" rx="12" fill="url(#nv)" stroke="#c3cee8"/><text x="785" y="55" font-weight="700">我的收藏  /favorites</text><text x="785" y="73" font-size="11" fill="#7c879d">LocalStorage · 空状态</text>
              <rect x="920" y="30" width="170" height="56" rx="12" fill="url(#nb)" stroke="#c3cee8"/><text x="1005" y="55" font-weight="700">搜索结果  /search?q=</text><text x="1005" y="73" font-size="11" fill="#7c879d">高亮 · 相关性排序</text>
              <rect x="250" y="170" width="190" height="56" rx="12" fill="url(#nb)" stroke="#c3cee8"/><text x="345" y="195" font-weight="700">领域知识列表</text><text x="345" y="213" font-size="11" fill="#7c879d">/category/:categoryId</text>
              <rect x="500" y="170" width="200" height="68" rx="12" fill="url(#nv)" stroke="#4558e8" stroke-width="2"/><text x="600" y="197" font-weight="700" fill="#2f3fc4">知识详情  /knowledge/:id</text><text x="600" y="215" font-size="11" fill="#7c879d">12 篇已发布样板文章</text>
              <rect x="770" y="170" width="180" height="56" rx="12" fill="url(#nb)" stroke="#c3cee8" stroke-dasharray="4 3"/><text x="860" y="195" font-weight="700">待发布占位页</text><text x="860" y="213" font-size="11" fill="#7c879d">48 个 /knowledge/:id</text>
              <rect x="30" y="310" width="200" height="56" rx="12" fill="url(#nb)" stroke="#c3cee8"/><text x="130" y="335" font-weight="700">待发布目录  /planned</text><text x="130" y="353" font-size="11" fill="#7c879d">48 个占位页快捷入口</text>
              <rect x="500" y="310" width="200" height="56" rx="12" fill="url(#nb)" stroke="#c3cee8"/><text x="600" y="335" font-weight="700">404 页面  /404</text><text x="600" y="353" font-size="11" fill="#7c879d">无效 ID · 未匹配路径</text>
              <rect x="770" y="310" width="320" height="56" rx="12" fill="url(#nb)" stroke="#c3cee8"/><text x="930" y="335" font-weight="700">搜索下拉建议（全局）</text><text x="930" y="353" font-size="11" fill="#7c879d">200ms 防抖 · 仅已发布 · 最多 8 条</text>
              <g stroke="#8d9ac4" stroke-width="1.6" fill="none" marker-end="url(#ar)">
                <path d="M200 58 L246 58"/><path d="M420 58 L466 58"/><path d="M650 58 L696 58"/><path d="M870 58 L916 58"/>
                <path d="M335 86 L335 166"/>
                <path d="M440 198 L496 198"/>
                <path d="M440 212 L766 212" stroke-dasharray="4 3"/>
                <path d="M600 238 L600 306"/>
                <path d="M230 310 L230 260 L860 260 L860 232"/>
                <path d="M560 86 L560 130 L130 130 L130 306"/>
                <path d="M115 86 L115 130 L345 130 L345 166" opacity="0.5"/>
                <path d="M1005 86 L1005 130 L680 130 L680 166"/>
                <path d="M785 86 L785 140 L660 140 L660 166"/>
              </g>
            </g>
          </svg>
          <p class="spec-note"><strong>跳转关系：</strong>顶部导航常驻 4 个主入口（首页、知识分类、全部知识、我的收藏）；首页领域卡片 → 领域知识列表 → 知识详情；搜索下拉建议只直达已发布详情，返回键进入搜索结果页；详情页收藏按钮 → 我的收藏；待发布条目与待发布目录 → 对应待发布占位页；无效 ID → 404。全部 10 条站内路由见下表，无未定义路径。</p>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><span class="sec-num">04</span><h2 class="sec-title nowrap">路由清单、断点与交互状态</h2><span class="sec-en nowrap">Handoff</span></div>
        <div class="spec-grid">
          <div class="card spec-card g6"><h3 class="nowrap">10 条唯一站内路由</h3>
            <table class="spec-table"><thead><tr><th>路由</th><th>页面</th><th>内容</th></tr></thead><tbody>
              ${routes.map(([path, name, desc]) => `<tr><td><code>${path}</code></td><td><b>${name}</b></td><td>${desc}</td></tr>`).join("")}
            </tbody></table>
          </div>
          <div class="card spec-card g1"><h3 class="nowrap">断点、间距与组件规格</h3>
            <table class="spec-table"><thead><tr><th>断点</th><th>Frame</th><th>内容区 / 列数</th></tr></thead><tbody>
              <tr><td>Desktop</td><td><b>1440 × 900</b></td><td>1360（实际 1296 / 左右留白 72）/ 4 列</td></tr>
              <tr><td>Tablet</td><td><b>768 × 1024</b></td><td>704 / 2 列</td></tr>
              <tr><td>Mobile</td><td><b>390 × 844</b></td><td>358 / 1 列</td></tr>
            </tbody></table>
            <p class="spec-note"><strong>8pt 间距：</strong>8 / 16 / 24 / 32 / 48 / 64px，卡片间距 16px。<strong>圆角：</strong>卡片 16px、Hero / 页头 / 空状态 22px、输入框 / 公式块 12px、按钮 / 图标底 10px、标签 7px。<strong>内边距：</strong>领域卡 20px、知识点卡 18px 20px、Hero 40px 44px、页头 30px 34px。<strong>导航高：</strong>桌面 64px、移动 58px。<strong>阴影颜色：</strong>统一 <code>#29376E</code>（sm 5% / md 16% / lg 22%）。</p>
          </div>
        </div>
        <div class="card spec-card g2" style="margin-top:16px"><h3 class="nowrap">交互状态清单（唯一表现）</h3>
          <table class="spec-table"><thead><tr><th>状态</th><th>唯一表现</th></tr></thead><tbody>
            <tr><td>卡片 Hover</td><td><b>上浮 3px + 阴影 md + 边框 rgba(69,88,232,.42)</b>，动效 0.18s ease</td></tr>
            <tr><td>收藏激活</td><td><b>红色浅底 #FFE8EB + ★ 已收藏</b>，导航计数同步</td></tr>
            <tr><td>待发布条目</td><td><b>92% 不透明度 + #6B7690 灰标签 + 「查看占位页 →」提示</b>，点击进入对应占位页</td></tr>
            <tr><td>搜索下拉建议</td><td><b>200ms 防抖 + 仅索引已发布文章 + 最多 8 条</b>，↑↓ 选中态为 --grad-card-1 渐变底</td></tr>
            <tr><td>搜索无结果</td><td><b>空状态符号 ∅ + 「浏览 12 个领域」与「返回首页」按钮</b></td></tr>
            <tr><td>无收藏</td><td><b>空状态符号 ☆ + 「去看看 PID 控制」按钮</b></td></tr>
            <tr><td>主题</td><td><b>仅浅色模式</b>，无深色切换入口</td></tr>
          </tbody></table>
        </div>
      </section>
    </div>`;
  }

  /* ---------- 渲染入口 ---------- */
  function render() {
    const body = ({
      home: renderHome, categories: renderCategories, category: () => renderCategory(state.param),
      all: renderAll, detail: () => renderDetail(state.param), search: () => renderSearch(state.query),
      favorites: renderFavorites, planned: () => renderPlanned(state.param), "planned-index": renderPlannedIndex,
      notfound: render404, design: renderDesignSystem
    }[state.route] || render404)();
    document.getElementById("app").innerHTML = renderNav() + body + renderFooter();
    updateStudio();
    bindSearch();
  }
  function updateStudio() {
    document.querySelectorAll(".studio-tabs button").forEach(b => b.classList.toggle("on", b.dataset.screen === state.route));
    const map = {
      home: "/", categories: "/categories", category: "/category/" + state.param,
      all: "/all", detail: "/knowledge/" + state.param,
      search: "/search?q=" + encodeURIComponent(state.query),
      favorites: "/favorites", planned: "/knowledge/" + state.param + "（待发布）",
      "planned-index": "/planned（48 个待发布占位页）",
      notfound: "/404", design: "设计规范"
    };
    document.getElementById("studio-route").textContent = map[state.route] || "/";
  }

  /* ---------- 搜索框绑定 ---------- */
  let timer;
  function bindSearch() {
    const navQ = document.getElementById("nav-q");
    if (navQ) {
      navQ.addEventListener("input", () => {
        state.query = navQ.value; state.ddOpen = !!navQ.value.trim(); state.ddActive = -1;
        clearTimeout(timer);
        timer = setTimeout(() => {
          const box = navQ.parentElement;
          const old = box.querySelector(".dropdown"); if (old) old.remove();
          if (state.ddOpen) box.insertAdjacentHTML("beforeend", renderDropdown());
        }, 200);
      });
      navQ.addEventListener("keydown", e => {
        const list = matches(state.query);
        if (e.key === "ArrowDown") { e.preventDefault(); state.ddActive = Math.min(state.ddActive + 1, list.length - 1); refreshDD(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); state.ddActive = Math.max(state.ddActive - 1, 0); refreshDD(); }
        else if (e.key === "Escape") { state.ddOpen = false; refreshDD(); }
        else if (e.key === "Enter") {
          e.preventDefault();
          if (state.ddActive >= 0 && list[state.ddActive]) navigate("detail", list[state.ddActive].id);
          else navigate("search", "", state.query.trim());
        }
      });
      navQ.addEventListener("blur", () => setTimeout(() => { state.ddOpen = false; refreshDD(); }, 180));
    }
    const heroQ = document.getElementById("hero-q");
    const heroGo = document.getElementById("hero-go");
    if (heroQ && heroGo) {
      const go = () => navigate("search", "", heroQ.value.trim());
      heroGo.addEventListener("click", go);
      heroQ.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
    }
    const resultQ = document.getElementById("result-q");
    if (resultQ) resultQ.addEventListener("keydown", e => { if (e.key === "Enter") navigate("search", "", resultQ.value.trim()); });
    const menuBtn = document.getElementById("menu-btn");
    if (menuBtn) menuBtn.addEventListener("click", () => { state.menuOpen = !state.menuOpen; render(); });
  }
  function refreshDD() {
    const navQ = document.getElementById("nav-q");
    if (!navQ) return;
    const box = navQ.parentElement, old = box.querySelector(".dropdown");
    if (old) old.remove();
    if (state.ddOpen) box.insertAdjacentHTML("beforeend", renderDropdown());
  }

  /* ---------- 全局事件委托 ---------- */
  document.addEventListener("click", e => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const id = fav.dataset.fav;
      state.favorites = state.favorites.includes(id) ? state.favorites.filter(x => x !== id) : state.favorites.concat(id);
      save("embodied-wiki-favorites", state.favorites);
      render(); return;
    }
    const filter = e.target.closest("[data-filter]");
    if (filter) { state.filterCat = filter.dataset.filter; render(); return; }
    const go = e.target.closest("[data-go]");
    if (go) {
      e.preventDefault();
      navigate(go.dataset.go, go.dataset.param, go.dataset.query);
      return;
    }
    if (e.target.closest(".dropdown-item")) return;
    if (!e.target.closest(".nav-search")) { state.ddOpen = false; refreshDD(); }
  });

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".studio-tabs button").forEach(b => b.addEventListener("click", () => {
      const s = b.dataset.screen;
      if (s === "home" || s === "categories" || s === "all" || s === "favorites" || s === "notfound" || s === "design" || s === "planned-index") navigate(s);
      else if (s === "category") navigate("category", "control");
      else if (s === "detail") navigate("detail", "pid");
      else if (s === "search") navigate("search", "", "SLAM");
      else if (s === "planned") navigate("planned", "mpc");
    }));
    document.querySelectorAll(".studio-vp button").forEach(b => b.addEventListener("click", () => {
      state.viewport = b.dataset.vp;
      document.getElementById("canvas").className = "canvas " + (state.viewport === "desktop" ? "" : state.viewport);
      document.querySelectorAll(".studio-vp button").forEach(x => x.classList.toggle("on", x === b));
    }));
    render();
  });
})();
