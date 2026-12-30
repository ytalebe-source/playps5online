(() => {
  'use strict';

  const SITE_ORIGIN = 'https://playps5.online';
  const SITE_NAME = 'Play PS5 Online';
  let routesData = null;
  let consoleByPath = new Map();
  let gameBySlug = new Map();
  let gameById = new Map();
  let dockEl = null;
  let viewEl = null;
  let currentPath = normalizePath(location.pathname);
  let lastNonGamePath = '/';
  let launchingFromSimulator = false;

  document.documentElement.classList.add('seo-hydrated');

  function normalizePath(p) {
    if (!p || p === '/') return '/';
    const clean = p.replace(/\/+$/, '');
    return clean || '/';
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setMetaTag(attr, key, content) {
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', String(content ?? ''));
  }

  function setCanonical(url) {
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  function setJsonLd(data) {
    let script = document.getElementById('ps-seo-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'ps-seo-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }

  function applyMeta(meta) {
    if (!meta) return;
    document.title = meta.title;
    setCanonical(meta.canonical);
    setMetaTag(
      'name',
      'robots',
      meta.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    setMetaTag('name', 'description', meta.description);
    setMetaTag('property', 'og:type', meta.ogType || 'website');
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', meta.canonical);
    setMetaTag('property', 'og:image', meta.image || `${SITE_ORIGIN}/media/ps5theme/ps5-preview.png`);
    setMetaTag('property', 'og:image:alt', meta.imageAlt || SITE_NAME);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);
    setMetaTag('name', 'twitter:image', meta.image || `${SITE_ORIGIN}/media/ps5theme/ps5-preview.png`);
    setMetaTag('name', 'twitter:image:alt', meta.imageAlt || SITE_NAME);
    if (meta.jsonLd) setJsonLd(meta.jsonLd);
  }

  function resolveRoute(pathname) {
    const clean = normalizePath(pathname);
    if (clean === '/') return { kind: 'home', path: '/', meta: routesData?.home };
    if (consoleByPath.has(clean)) {
      const hub = consoleByPath.get(clean);
      return { kind: 'console', path: clean, console: hub, meta: hub.meta };
    }
    const gameMatch = /^\/game\/([^/]+)$/.exec(clean);
    if (gameMatch) {
      let slug = gameMatch[1];
      try {
        slug = decodeURIComponent(slug);
      } catch {}
      const game = gameBySlug.get(slug.toLowerCase());
      if (game) {
        return { kind: 'game', path: clean, game, meta: game.meta };
      }
    }
    return {
      kind: 'notfound',
      path: clean,
      meta: {
        title: 'Page Not Found | PS Simulator',
        canonical: `${SITE_ORIGIN}${clean}`,
        robots: 'noindex, follow',
        description:
          'The requested page could not be found. Browse PS5, PS4, PS3, Xbox, and launcher theme hubs on PS Simulator.',
        ogType: 'website',
        image: `${SITE_ORIGIN}/media/ps5theme/ps5-preview.png`,
        imageAlt: 'PS Simulator',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [{ '@type': 'WebPage', name: 'Page Not Found | PS Simulator', url: `${SITE_ORIGIN}${clean}` }],
        },
      },
    };
  }

  function ensureDock() {
    if (dockEl || !routesData) return;
    dockEl = document.createElement('nav');
    dockEl.id = 'seo-dock';
    dockEl.setAttribute('aria-label', 'Console hubs');
    const links = routesData.consoles
      .map(c => `<a href="${escapeHtml(c.path)}" data-seo-link="1">${escapeHtml(c.shortLabel)}</a>`)
      .join('');
    dockEl.innerHTML = `<span class="seo-dock-label">Explore</span>${links}<a href="#seo-guide" data-scroll-guide="1">Guide &amp; FAQ</a>`;
    document.body.appendChild(dockEl);
  }

  function ensureView() {
    if (viewEl) return;
    viewEl = document.createElement('div');
    viewEl.id = 'seo-view';
    viewEl.setAttribute('role', 'region');
    viewEl.setAttribute('aria-label', 'Console and game catalog view');
    viewEl.hidden = true;
    document.body.appendChild(viewEl);
  }

  function renderTopbar(activePath) {
    const links = routesData.consoles
      .map(
        c =>
          `<a href="${escapeHtml(c.path)}" data-seo-link="1"${
            activePath === c.path ? ' aria-current="page"' : ''
          }>${escapeHtml(c.shortLabel)}</a>`
      )
      .join('');
    return `<header class="seo-topbar">
      <a class="seo-brand" href="/" data-seo-link="1">
        <span class="seo-brand-dot" aria-hidden="true"></span>
        <span>Play PS5 Online</span>
      </a>
      <nav class="seo-nav" aria-label="Main console navigation">
        <a href="/" data-seo-link="1">Launcher</a>
        ${links}
      </nav>
    </header>`;
  }

  function renderBreadcrumbs(items) {
    const parts = items
      .map((item, idx) => {
        const isLast = idx === items.length - 1;
        if (isLast) {
          return `<span class="seo-crumb-current" aria-current="page">${escapeHtml(item.label)}</span>`;
        }
        return `<a href="${escapeHtml(item.href)}" data-seo-link="1">${escapeHtml(item.label)}</a><span class="seo-crumb-sep" aria-hidden="true">&rsaquo;</span>`;
      })
      .join('');
    return `<nav class="seo-breadcrumbs" aria-label="Breadcrumb">${parts}</nav>`;
  }

  function renderGameCards(games) {
    if (!games.length) {
      return `<div class="seo-empty">No games matched your search. Try another title or clear the search box.</div>`;
    }
    return `<div class="seo-game-grid">${games
      .map(
        g => `<a class="seo-game-card" href="/game/${escapeHtml(g.slug)}" data-seo-link="1">
          <div class="seo-game-thumb">
            <img src="${escapeHtml(g.cover)}" alt="${escapeHtml(g.name)} cover art on ${escapeHtml(g.platformLabel)}" loading="lazy" decoding="async" width="320" height="320">
          </div>
          <div class="seo-game-info">
            <h3 class="seo-game-title">${escapeHtml(g.name)}</h3>
            <p class="seo-game-meta">${escapeHtml(g.platformLabel)} Simulator &amp; Guide</p>
          </div>
        </a>`
      )
      .join('')}</div>`;
  }

  function renderOtherConsoles(excludeKey) {
    const others = routesData.consoles.filter(c => c.key !== excludeKey);
    const label = excludeKey ? 'Other Consoles &amp; Launchers' : 'Other Consoles (PS4, PS3, Xbox, PS5)';
    return `<section class="seo-section" aria-labelledby="seo-other-consoles">
      <h2 class="seo-h2" id="seo-other-consoles">${label}</h2>
      <div class="seo-console-links">
        ${others
          .map(
            c => `<a class="seo-console-link" href="${escapeHtml(c.path)}" data-seo-link="1">
              <strong>${escapeHtml(c.name)}</strong>
              <span>${escapeHtml(c.badge)} &rarr;</span>
            </a>`
          )
          .join('')}
      </div>
    </section>`;
  }

  function renderFooter() {
    return `<footer class="seo-footer">
      <span>Play PS5 Online (playps5.online) — Independent browser PS5 simulator experience.</span>
      <span><a href="/" data-seo-link="1">Open Simulator</a> · <a href="/sitemap.xml">Sitemap</a></span>
    </footer>`;
  }

  async function applyThemeAndOpenLauncher(appearance) {
    try {
      if (window.api && typeof window.api.setSettings === 'function' && appearance) {
        await window.api.setSettings({ appearance });
      }
    } catch {}
    navigate('/', { replace: false });
  }

  async function launchGameById(gameId) {
    try {
      if (window.api && typeof window.api.launch === 'function') {
        await window.api.launch(gameId);
      }
    } catch {}
  }

  function renderConsolePage(hub, initialQuery) {
    const q = String(initialQuery || '').trim();
    const qLower = q.toLowerCase();
    const baseGames = hub.key === 'ps5' ? routesData.games : routesData.games.slice(0, 8);
    const filtered = qLower
      ? routesData.games.filter(g => g.name.toLowerCase().includes(qLower) || g.platformLabel.toLowerCase().includes(qLower))
      : baseGames;
    const isXbox = hub.key === 'xbox';
    const isLaunchers = hub.key === 'launchers';
    const canApplyTheme = ['ps5', 'ps4', 'ps3'].includes(hub.key);

    const mediaClass = isXbox ? 'seo-hero-media is-controller' : 'seo-hero-media';
    const primaryBtn = canApplyTheme
      ? `<button type="button" class="seo-btn primary" data-apply-theme="${escapeHtml(hub.appearance)}">Apply ${escapeHtml(hub.shortLabel)} Theme &amp; Open Simulator</button>`
      : `<a class="seo-btn primary" href="/" data-seo-link="1">Open PS Simulator</a>`;

    const featuresHtml = (hub.features || [])
      .map(f => `<div class="seo-spec"><dt>${escapeHtml(f.label)}</dt><dd>${escapeHtml(f.value)}</dd></div>`)
      .join('');

    const highlightsHtml = (hub.highlights || [])
      .map(item => `<li>${escapeHtml(item)}</li>`)
      .join('');

    const controlsHtml = hub.controls
      ? `<section class="seo-section" aria-labelledby="seo-controls-h">
          <h2 class="seo-h2" id="seo-controls-h">Xbox Controller &amp; Keyboard Mapping</h2>
          <table class="seo-controls-table">
            <tbody>
              ${hub.controls.map(c => `<tr><th scope="row">${escapeHtml(c.key)}</th><td>${escapeHtml(c.action)}</td></tr>`).join('')}
            </tbody>
          </table>
        </section>`
      : '';

    const themesSection = isLaunchers
      ? `<section class="seo-section" aria-labelledby="seo-themes-h">
          <h2 class="seo-h2" id="seo-themes-h">Included PlayStation Generation Themes</h2>
          <div class="seo-theme-grid">
            ${routesData.themes
              .map(
                t => `<article class="seo-theme-card">
                  <img src="${escapeHtml(t.preview)}" alt="${escapeHtml(t.previewAlt)}" loading="lazy" decoding="async" width="1000" height="562">
                  <div class="seo-theme-body">
                    <h3 class="seo-h3">${escapeHtml(t.label)} (${escapeHtml(t.shortLabel)})</h3>
                    <p>${escapeHtml(t.summary)}</p>
                    <div class="seo-theme-actions">
                      <button type="button" class="seo-btn accent" data-apply-theme="${escapeHtml(t.id)}">Use ${escapeHtml(t.shortLabel)} Theme</button>
                      ${t.route !== '/launchers' ? `<a class="seo-btn" href="${escapeHtml(t.route)}" data-seo-link="1">${escapeHtml(t.shortLabel)} Hub</a>` : ''}
                    </div>
                  </div>
                </article>`
              )
              .join('')}
          </div>
        </section>`
      : '';

    const gamesHeading =
      hub.key === 'ps5'
        ? `Top PS5 Games (${filtered.length})`
        : hub.key === 'launchers'
          ? 'Featured Catalog Titles'
          : 'Featured Catalog Highlights';

    viewEl.innerHTML = `${renderTopbar(hub.path)}
      <main class="seo-container">
        ${renderBreadcrumbs([
          { label: 'Home', href: '/' },
          { label: hub.shortLabel === 'Launchers' ? 'Launchers' : `${hub.shortLabel} Simulator`, href: hub.path },
        ])}
        <section class="seo-hero-banner">
          <img class="seo-hero-backdrop" src="${escapeHtml(hub.image)}" alt="" aria-hidden="true">
          <div class="seo-hero-scrim" aria-hidden="true"></div>
          <div class="seo-hero-content">
            <div>
              <p class="seo-kicker">${escapeHtml(hub.badge)}</p>
              <h1 class="seo-h1">${escapeHtml(hub.h1)}</h1>
              <p class="seo-lead">${escapeHtml(hub.intro)}</p>
              <div class="seo-actions">
                ${primaryBtn}
                ${hub.key !== 'ps5' ? '<a class="seo-btn" href="/ps5" data-seo-link="1">Browse 25 PS5 Games</a>' : '<a class="seo-btn" href="/launchers" data-seo-link="1">Compare All Themes</a>'}
              </div>
            </div>
            <div class="${mediaClass}">
              <img src="${escapeHtml(hub.image)}" alt="${escapeHtml(hub.imageAlt)}" width="${isXbox ? 1024 : 1000}" height="${isXbox ? 1024 : 562}" fetchpriority="high" decoding="async">
            </div>
          </div>
        </section>
        <dl class="seo-specs">${featuresHtml}</dl>
        <p class="seo-note">${escapeHtml(hub.notice)}</p>
        ${themesSection}
        ${controlsHtml}
        <section class="seo-section" aria-labelledby="seo-highlights-h">
          <h2 class="seo-h2" id="seo-highlights-h">Key Features</h2>
          <ul class="seo-list">${highlightsHtml}</ul>
        </section>
        <section class="seo-section" aria-labelledby="seo-games-h">
          <div class="seo-section-head">
            <h2 class="seo-h2" id="seo-games-h">${escapeHtml(gamesHeading)}</h2>
            ${
              hub.key === 'ps5'
                ? `<input type="search" class="seo-search" id="seo-game-search" placeholder="Search PS5 games..." aria-label="Search PS5 games" value="${escapeHtml(q)}">`
                : ''
            }
          </div>
          <div id="seo-game-results">${renderGameCards(filtered)}</div>
        </section>
        ${renderOtherConsoles(hub.key)}
        ${renderFooter()}
      </main>`;

    const searchInput = viewEl.querySelector('#seo-game-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const term = searchInput.value.trim();
        const matches = term
          ? routesData.games.filter(
              g => g.name.toLowerCase().includes(term.toLowerCase()) || g.platformLabel.toLowerCase().includes(term.toLowerCase())
            )
          : routesData.games;
        const resultsEl = viewEl.querySelector('#seo-game-results');
        const headingEl = viewEl.querySelector('#seo-games-h');
        if (resultsEl) resultsEl.innerHTML = renderGameCards(matches);
        if (headingEl) headingEl.textContent = term ? `Search Results (${matches.length})` : `Top PS5 Games (${matches.length})`;
        const url = new URL(location.href);
        if (term) url.searchParams.set('q', term);
        else url.searchParams.delete('q');
        history.replaceState(history.state, '', `${url.pathname}${url.search}`);
      });
    }
  }

  function renderGamePage(game) {
    const related = routesData.games.filter(g => g.slug !== game.slug).slice(0, 6);
    const consoleHub = consoleByPath.get(`/${game.platform}`) || routesData.consoles[0];
    const consolePath = consoleHub ? consoleHub.path : '/ps5';

    viewEl.innerHTML = `${renderTopbar(consolePath)}
      <main class="seo-container">
        ${renderBreadcrumbs([
          { label: 'Home', href: '/' },
          { label: game.platformLabel, href: consolePath },
          { label: game.name, href: `/game/${game.slug}` },
        ])}
        <section class="seo-hero-banner">
          <img class="seo-hero-backdrop" src="${escapeHtml(game.hero)}" alt="" aria-hidden="true">
          <div class="seo-hero-scrim" aria-hidden="true"></div>
          <div class="seo-hero-content">
            <div>
              <p class="seo-kicker">${escapeHtml(game.platformLabel)} Game Detail</p>
              <h1 class="seo-h1">${escapeHtml(game.meta.h1)}</h1>
              <p class="seo-lead">${escapeHtml(game.meta.description)}</p>
              <div class="seo-actions">
                <button type="button" class="seo-btn primary" data-launch-game="${escapeHtml(game.id)}">Launch in Simulator</button>
                <a class="seo-btn" href="${escapeHtml(consolePath)}" data-seo-link="1">Back to ${escapeHtml(game.platformLabel)} Hub</a>
              </div>
            </div>
            <div class="seo-hero-media is-square">
              <img src="${escapeHtml(game.cover)}" alt="${escapeHtml(game.name)} cover art on ${escapeHtml(game.platformLabel)}" width="400" height="400" fetchpriority="high" decoding="async">
            </div>
          </div>
        </section>
        <dl class="seo-specs">
          <div class="seo-spec"><dt>Title</dt><dd>${escapeHtml(game.name)}</dd></div>
          <div class="seo-spec"><dt>Platform</dt><dd>${escapeHtml(game.platformLabel === 'PS5' ? 'PlayStation 5' : game.platformLabel)}</dd></div>
          <div class="seo-spec"><dt>Supported Controls</dt><dd>DualSense, Xbox Controller, Keyboard &amp; Touch</dd></div>
          <div class="seo-spec"><dt>Mode</dt><dd>${game.guideOnly ? 'UI Preview &amp; Streaming Setup Guide' : 'Browser Launcher Entry'}</dd></div>
        </dl>
        ${game.sourceDescription ? `<p class="seo-note">${escapeHtml(game.sourceDescription)}</p>` : ''}
        <section class="seo-section" aria-labelledby="seo-controls-game-h">
          <h2 class="seo-h2" id="seo-controls-game-h">Controls &amp; Navigation</h2>
          <table class="seo-controls-table">
            <tbody>
              <tr><th scope="row">DualSense / Xbox D-Pad &amp; Stick</th><td>Browse cards, related games, and launcher rows</td></tr>
              <tr><th scope="row">Cross / A / Enter</th><td>Launch preview or open setup guide</td></tr>
              <tr><th scope="row">Circle / B / Escape</th><td>Close player/dialog and return to the game hub</td></tr>
            </tbody>
          </table>
        </section>
        <section class="seo-section" aria-labelledby="seo-related-h">
          <h2 class="seo-h2" id="seo-related-h">Related Games on ${escapeHtml(game.platformLabel)}</h2>
          ${renderGameCards(related)}
        </section>
        ${renderOtherConsoles(null)}
        ${renderFooter()}
      </main>`;
  }

  function renderNotFoundPage() {
    viewEl.innerHTML = `${renderTopbar('')}
      <main class="seo-container">
        ${renderBreadcrumbs([
          { label: 'Home', href: '/' },
          { label: 'Not Found', href: currentPath },
        ])}
        <section class="seo-hero-banner">
          <div class="seo-hero-scrim" aria-hidden="true"></div>
          <div class="seo-hero-content">
            <div>
              <p class="seo-kicker">404</p>
              <h1 class="seo-h1">Page Not Found</h1>
              <p class="seo-lead">That game or console page does not exist. Use the links below to jump back into the PS Simulator launcher or browse all console hubs.</p>
              <div class="seo-actions">
                <a class="seo-btn primary" href="/" data-seo-link="1">Open PS Simulator</a>
                <a class="seo-btn" href="/ps5" data-seo-link="1">Browse PS5 Games</a>
              </div>
            </div>
          </div>
        </section>
        ${renderOtherConsoles(null)}
        ${renderFooter()}
      </main>`;
  }

  function renderRoute(pathname, search) {
    if (!routesData) return;
    ensureDock();
    ensureView();
    currentPath = normalizePath(pathname);
    const resolved = resolveRoute(currentPath);
    if (resolved.meta) applyMeta(resolved.meta);

    if (resolved.kind === 'home') {
      lastNonGamePath = '/';
      document.documentElement.classList.remove('seo-route-open');
      document.documentElement.classList.add('seo-home-scroll');
      viewEl.hidden = true;
      dockEl.hidden = false;
      return;
    }

    document.documentElement.classList.remove('seo-home-scroll');
    if (resolved.kind === 'console') {
      lastNonGamePath = resolved.path;
      const params = new URLSearchParams(search || '');
      renderConsolePage(resolved.console, params.get('q') || '');
    } else if (resolved.kind === 'game') {
      renderGamePage(resolved.game);
    } else {
      renderNotFoundPage();
    }

    viewEl.hidden = false;
    dockEl.hidden = true;
    document.documentElement.classList.add('seo-route-open');
    viewEl.scrollTop = 0;
  }

  function navigate(targetUrl, { replace = false } = {}) {
    const url = new URL(targetUrl, location.origin);
    const nextFull = `${normalizePath(url.pathname)}${url.search}`;
    const currFull = `${normalizePath(location.pathname)}${location.search}`;
    if (nextFull !== currFull) {
      try {
        history[replace ? 'replaceState' : 'pushState']({ psSeo: 1 }, '', nextFull);
      } catch {}
    }
    renderRoute(url.pathname, url.search);
  }

  function syncSimulatorGameUrl(game) {
    if (!game || !routesData) return;
    const entry = gameById.get(game.id) || routesData.games.find(g => g.name.toLowerCase() === String(game.name || '').toLowerCase());
    if (!entry) return;
    const targetPath = `/game/${entry.slug}`;
    if (normalizePath(location.pathname) !== targetPath) {
      lastNonGamePath = normalizePath(location.pathname);
      try {
        history.pushState({ psSeo: 1, fromSimulator: true }, '', targetPath);
      } catch {}
      currentPath = targetPath;
      applyMeta(entry.meta);
    }
  }

  function installSimulatorHooks() {
    // Wrap launch hooks non-invasively so opening a game from the simulator updates the real URL to /game/<slug>.
    const wrapFn = name => {
      const orig = window[name];
      if (typeof orig !== 'function' || orig._seoWrapped) return;
      const wrapped = function (game) {
        if (game) {
          launchingFromSimulator = true;
          syncSimulatorGameUrl(game);
        }
        return orig.apply(this, arguments);
      };
      wrapped._seoWrapped = true;
      window[name] = wrapped;
    };
    wrapFn('showVerification');
    wrapFn('openOfferLocker');

    // Observe closing of offer-locker dialog or game player to restore the URL if launched from simulator.
    const mo = new MutationObserver(() => {
      if (!launchingFromSimulator) return;
      const lockerOpen = document.querySelector('.offer-locker[open]');
      const playerOpen = window.psGamePlayer && typeof window.psGamePlayer.isOpen === 'function' && window.psGamePlayer.isOpen();
      if (!lockerOpen && !playerOpen) {
        launchingFromSimulator = false;
        if (normalizePath(location.pathname).startsWith('/game/') && lastNonGamePath === '/') {
          try {
            history.replaceState({ psSeo: 1 }, '', '/');
          } catch {}
          currentPath = '/';
          if (routesData?.home) applyMeta(routesData.home);
        }
      }
    });
    mo.observe(document.body, { attributes: true, childList: true, subtree: true, attributeFilter: ['open', 'hidden'] });
  }

  // Intercept clicks on internal SEO links, smooth-scroll anchors, and action buttons.
  document.addEventListener('click', event => {
    const scrollGuideBtn = event.target.closest?.('[data-scroll-guide]');
    if (scrollGuideBtn) {
      event.preventDefault();
      const target = document.getElementById('seo-guide') || document.getElementById('seo-ssr-root');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const scrollTopBtn = event.target.closest?.('[data-scroll-top]');
    if (scrollTopBtn) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const themeBtn = event.target.closest?.('[data-apply-theme]');
    if (themeBtn) {
      event.preventDefault();
      applyThemeAndOpenLauncher(themeBtn.dataset.applyTheme);
      return;
    }
    const launchBtn = event.target.closest?.('[data-launch-game]');
    if (launchBtn) {
      event.preventDefault();
      launchGameById(launchBtn.dataset.launchGame);
      return;
    }
    const link = event.target.closest?.('a[data-seo-link], a[href^="/ps"], a[href^="/xbox"], a[href^="/launchers"], a[href^="/game/"]');
    if (!link) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('/')) return;
    if (link.hasAttribute('download') || link.target === '_blank') return;
    if (href === '/sitemap.xml' || href === '/robots.txt') return;
    event.preventDefault();
    navigate(href);
  });

  // Prevent background PS5 launcher keyboard shortcuts while SEO overlay view is active.
  window.addEventListener(
    'keydown',
    event => {
      if (!viewEl || viewEl.hidden) return;
      if (document.querySelector('dialog[open]') || (window.psGamePlayer && window.psGamePlayer.isOpen?.())) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        navigate(currentPath.startsWith('/game/') ? '/ps5' : '/');
        return;
      }
      // Keep native typing, tabbing, and scrolling inside #seo-view without triggering launcher audio.
      event.stopImmediatePropagation();
    },
    true
  );

  window.addEventListener('popstate', () => {
    if (!routesData) return;
    renderRoute(location.pathname, location.search);
  });

  function syncHead() {
    if (!routesData) return;
    const resolved = resolveRoute(location.pathname);
    if (resolved.meta) applyMeta(resolved.meta);
  }

  window.psSeo = Object.freeze({
    navigate,
    syncHead,
    getRoutes: () => routesData,
  });

  fetch('/seo-routes.json')
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data) return;
      routesData = data;
      consoleByPath = new Map(data.consoles.map(c => [c.path, c]));
      gameBySlug = new Map(data.games.map(g => [g.slug.toLowerCase(), g]));
      gameById = new Map(data.games.map(g => [g.id, g]));

      // Redirect /?q=term cleanly into /ps5?q=term if user came via homepage search query.
      const params = new URLSearchParams(location.search);
      if (normalizePath(location.pathname) === '/' && params.get('q')) {
        navigate(`/ps5?q=${encodeURIComponent(params.get('q'))}`, { replace: true });
      } else {
        renderRoute(location.pathname, location.search);
      }

      installSimulatorHooks();
      setTimeout(installSimulatorHooks, 1200);
    })
    .catch(() => {});
})();
