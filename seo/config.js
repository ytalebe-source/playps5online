export const SITE_ORIGIN = 'https://playps5.online';
export const SITE_NAME = 'Play PS5 Online';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/media/ps5theme/ps5-preview.png`;
export const DEFAULT_OG_IMAGE_ALT = 'Play PS5 Online — Free browser-based PS5 simulator interface preview';
export const ROBOTS_INDEX =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const HOME_FAQS = [
  {
    question: 'How can I play PS5 online in my browser?',
    answer:
      'Open playps5.online in any modern desktop or mobile browser and start exploring right away with zero downloads. Navigate the interactive PS5 home screen using your mouse, touch screen, keyboard arrow keys, or a connected DualSense or Xbox controller.',
  },
  {
    question: 'Is it free to play PS5 online with this simulator?',
    answer:
      'Yes, Play PS5 Online is completely free to use in your browser with no installation or paid subscription required. You can browse all 25 PS5 game hubs, switch between PS1, PS2, PS3, PS4, and PS5 themes, and customize your launcher layout freely.',
  },
  {
    question: 'Does this Play PS5 Online simulator run real PS5 games inside the browser?',
    answer:
      'No. Play PS5 Online is an independent browser-based PS5 UI simulator and launcher experience—it does not emulate the PS5 console or execute commercial PS5 games in the browser. Selected titles include interactive media previews and setup guides for streaming from your own PS5 console via Remote Play.',
  },
  {
    question: 'Can I use a DualSense or Xbox controller to play PS5 online here?',
    answer:
      'Yes. Connect a PlayStation DualSense, DualShock, or Xbox controller via USB or Bluetooth and use it directly through the browser Gamepad API. Prompts update automatically for PlayStation or Xbox buttons, with vibration feedback where supported.',
  },
  {
    question: 'What console themes are included in the Play PS5 Online simulator?',
    answer:
      'The simulator includes five built-in appearance presets inspired by PlayStation 5, PlayStation 4, PlayStation 3, PlayStation 2, and the original PlayStation. You can switch themes in one click from the Launchers hub or inside settings, and your preference saves locally in your browser.',
  },
];

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function slugify(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildGameSlug(game, usedSlugs = new Set()) {
  const platform = slugify(game.platform || 'ps5') || 'ps5';
  const baseTitle = slugify(game.name || game.id || 'game');
  const candidate = baseTitle.endsWith(`-${platform}`) ? baseTitle : `${baseTitle}-${platform}`;
  let slug = candidate;
  let counter = 2;
  while (usedSlugs.has(slug)) {
    slug = `${candidate}-${counter}`;
    counter += 1;
  }
  usedSlugs.add(slug);
  return slug;
}

export function absUrl(pathOrUrl) {
  if (!pathOrUrl) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_ORIGIN}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

export function clampDescription(text, max = 160) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const sliced = clean.slice(0, max - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;.\-–—\s]+$/, '')}.`;
}

export const CONSOLE_HUBS = [
  {
    key: 'ps5',
    path: '/ps5',
    shortLabel: 'PS5',
    name: 'PlayStation 5',
    appearance: 'ps5',
    badge: 'PS5 Hub',
    h1: 'PS5 Simulator & Game Launcher',
    title: 'PS5 Simulator & Game Launcher — PlayStation 5 UI | PS Simulator',
    description:
      'Explore the PS5 simulator dashboard with 25 featured titles, animated hero art, DualSense & Xbox controller support, and instant browser navigation.',
    intro:
      'Browse the complete PlayStation 5 catalog inside PS Simulator. Each game card opens a dedicated detail page with controls overview, high-resolution artwork, related PS5 titles, and direct launcher access.',
    image: '/media/ps5theme/ps5-preview.png',
    imageAlt: 'PlayStation 5 launcher theme preview inside PS Simulator',
    features: [
      { label: 'Catalog Titles', value: '25 PS5 Games' },
      { label: 'Controls', value: 'DualSense, Xbox & Keyboard' },
      { label: 'Theme Mode', value: 'Built-in PS5 UI' },
      { label: 'Audio', value: 'Authentic PS5 UI SFX & Ambient' },
    ],
    highlights: [
      'Animated full-bleed hero backgrounds with adaptive scrims for every featured title.',
      'Full keyboard, mouse, touch, DualSense, and Xbox gamepad navigation across the home row.',
      'Dedicated game detail pages with setup guides for streaming from your own PS5 console.',
    ],
    notice:
      'PS Simulator is an independent browser launcher UI. Games do not execute inside the browser; launch actions open the interactive preview or setup steps for streaming from your own console.',
  },
  {
    key: 'ps4',
    path: '/ps4',
    shortLabel: 'PS4',
    name: 'PlayStation 4',
    appearance: 'ps4',
    badge: 'PS4 Theme',
    h1: 'PS4 Simulator & Classic Blue Launcher Theme',
    title: 'PS4 Simulator & Launcher UI Theme — Browser Hub | PS Simulator',
    description:
      'Switch PS Simulator to the classic PlayStation 4 launcher theme. Explore PS4 UI previews, controller navigation tips, and browse compatible titles.',
    intro:
      'Experience the iconic PlayStation 4 interface style directly inside PS Simulator. Activate the built-in PS4 appearance theme to restyle the home dashboard with classic PS4 accents, icons, and ambient presentation.',
    image: '/media/ps5theme/ps4-preview.png',
    imageAlt: 'PlayStation 4 launcher theme preview inside PS Simulator',
    icon: '/assets/ps4-logo.png',
    features: [
      { label: 'Theme Style', value: 'Built-in PS4 Appearance' },
      { label: 'Controls', value: 'DualShock, DualSense, Xbox & Keys' },
      { label: 'Header & Banner', value: 'Classic PS4 Visual Pack' },
      { label: 'Catalog', value: 'Shared Cross-Gen Highlights' },
    ],
    highlights: [
      'One-click switch to the built-in PlayStation 4 appearance preset inside the launcher settings.',
      'Retains full game library browsing, favorites, custom artwork, and smooth sound effects.',
      'Ideal for revisiting PS4-era dashboard styling alongside modern PS5 catalog titles.',
    ],
    notice:
      'All catalog entries below are currently sourced from the PS5 catalog snapshot and can be browsed while the PS4 launcher theme is active. No separate PS4-only game ROMs are hosted here.',
  },
  {
    key: 'ps3',
    path: '/ps3',
    shortLabel: 'PS3',
    name: 'PlayStation 3',
    appearance: 'ps3',
    badge: 'PS3 Theme',
    h1: 'PS3 Simulator & Retro Launcher Theme',
    title: 'PS3 Simulator & XMB-Inspired Launcher Theme | PS Simulator',
    description:
      'Try the PlayStation 3 theme inside PS Simulator. Preview PS3 visual assets, apply the retro appearance preset, and navigate with any controller.',
    intro:
      'Bring back the PlayStation 3 era look with our built-in PS3 visual theme pack. Preview the header and bottom artwork, switch the launcher appearance in one click, and browse games with keyboard or gamepad.',
    image: '/media/ps5theme/ps3-preview.png',
    imageAlt: 'PlayStation 3 launcher theme preview inside PS Simulator',
    icon: '/assets/ps3-icon.png',
    features: [
      { label: 'Theme Style', value: 'Built-in PS3 Appearance' },
      { label: 'Controls', value: 'Gamepad, Keyboard & Touch' },
      { label: 'Visual Assets', value: 'PS3 Header, Top & Bottom Pack' },
      { label: 'Switcher', value: 'Live Appearance Toggle' },
    ],
    highlights: [
      'Built-in PS3 visual skin packaged directly with the launcher theme selector.',
      'Works seamlessly across desktop, landscape mobile, and portrait mobile layouts.',
      'Pair the retro visual pack with ambient UI audio and controller vibration feedback.',
    ],
    notice:
      'The PS3 hub showcases the built-in PS3 theme pack and cross-links to the live catalog snapshot. PS3 games are not emulated inside the browser.',
  },
  {
    key: 'xbox',
    path: '/xbox',
    shortLabel: 'Xbox',
    name: 'Xbox Controller Support',
    appearance: 'ps5',
    badge: 'Xbox Guide',
    h1: 'Xbox Controller & Launcher Guide for PS Simulator',
    title: 'Xbox Controller Support & Launcher Simulator Guide | PS Simulator',
    description:
      'Use an Xbox controller with PS Simulator. Learn button mappings, auto-prompt detection, haptic rumble support, and explore the game launcher hub.',
    intro:
      'PS Simulator works natively with Xbox controllers through the browser Gamepad API. Plug in over USB or pair via Bluetooth to navigate the console dashboard, inspect game pages, and trigger haptic feedback.',
    image: '/assets/controllers/xbox.png',
    imageAlt: 'Xbox wireless controller supported in PS Simulator',
    features: [
      { label: 'Gamepad API', value: 'Native USB & Bluetooth' },
      { label: 'Button Prompts', value: 'Auto-Detect Xbox / PS Icons' },
      { label: 'Rumble', value: 'Dual-Rumble Haptic Support' },
      { label: 'Navigation', value: 'D-Pad, Stick, A/B Confirm & Back' },
    ],
    highlights: [
      'Automatic button prompt detection switches neatly between PlayStation and Xbox glyphs.',
      'Full D-pad and left analog stick support across carousels, dialogs, and hub routes.',
      'Dual-rumble vibration feedback via compatible Xbox controllers when supported by your browser.',
    ],
    controls: [
      { key: 'D-Pad / Left Stick', action: 'Move between game tiles and hub cards' },
      { key: 'A Button', action: 'Confirm selection / Open game detail or launch' },
      { key: 'B Button', action: 'Go back / Close dialogs and overlays' },
      { key: 'Arrow Keys / Enter / Esc', action: 'Full keyboard fallback matching controller layout' },
    ],
    notice:
      'This Xbox hub covers real Xbox controller support and browser gamepad integration inside PS Simulator. It does not emulate Xbox consoles or run Xbox games in the browser.',
  },
  {
    key: 'launchers',
    path: '/launchers',
    shortLabel: 'Launchers',
    name: 'All Launchers & Themes',
    appearance: 'ps5',
    badge: 'Themes',
    h1: 'PS Launcher Simulator — All Console Themes (PS1–PS5)',
    title: 'PS Launcher Simulator — PS5, PS4, PS3, PS2 & PS1 Themes',
    description:
      'Compare every console launcher theme built into PS Simulator—PS5, PS4, PS3, PS2, and PS1. Switch themes in one click and navigate with any gamepad.',
    intro:
      'PS Simulator includes five built-in PlayStation generation appearance presets—from the original PS1 and PS2 eras to PS3, PS4, and PS5. Preview each style below and apply any theme directly to the live launcher.',
    image: '/media/ps5theme/ps5-preview.png',
    imageAlt: 'PS Launcher Simulator theme gallery comparing PS1 through PS5',
    features: [
      { label: 'Included Themes', value: 'PS1, PS2, PS3, PS4, PS5' },
      { label: 'Live Switching', value: 'Persisted in Local Storage' },
      { label: 'Controllers', value: 'DualSense & Xbox Ready' },
      { label: 'Zero Install', value: 'Runs in Modern Browsers' },
    ],
    highlights: [
      'Instant switching between all five bundled PlayStation generation visual packs.',
      'Preferences save automatically in your browser so your chosen theme returns next visit.',
      'Combine any console launcher skin with your favorite ambient sound and UI scale settings.',
    ],
    notice:
      'Every theme listed on this page is bundled inside the app using real assets from /media/ps5theme/.',
  },
];

export const BUILTIN_THEMES = [
  {
    id: 'ps5',
    label: 'PlayStation 5',
    shortLabel: 'PS5',
    route: '/ps5',
    preview: '/media/ps5theme/ps5-preview.png',
    previewAlt: 'PlayStation 5 theme preview in PS Simulator',
    summary: 'Modern translucent glass dashboard with animated hero backdrops and clean icon rows.',
  },
  {
    id: 'ps4',
    label: 'PlayStation 4',
    shortLabel: 'PS4',
    route: '/ps4',
    preview: '/media/ps5theme/ps4-preview.png',
    previewAlt: 'PlayStation 4 theme preview in PS Simulator',
    summary: 'Classic PlayStation 4 blue header and banner accents with bold console typography.',
  },
  {
    id: 'ps3',
    label: 'PlayStation 3',
    shortLabel: 'PS3',
    route: '/ps3',
    preview: '/media/ps5theme/ps3-preview.png',
    previewAlt: 'PlayStation 3 theme preview in PS Simulator',
    summary: 'Sleek PS3-inspired dark chrome atmosphere echoing the seventh-generation era.',
  },
  {
    id: 'ps2',
    label: 'PlayStation 2',
    shortLabel: 'PS2',
    route: '/launchers',
    preview: '/media/ps5theme/ps2-preview.png',
    previewAlt: 'PlayStation 2 theme preview in PS Simulator',
    summary: 'Deep midnight blue visual treatment inspired by the classic PlayStation 2 menu.',
  },
  {
    id: 'ps1',
    label: 'PlayStation',
    shortLabel: 'PS1',
    route: '/launchers',
    preview: '/media/ps5theme/ps1-preview.png',
    previewAlt: 'Original PlayStation 1 theme preview in PS Simulator',
    summary: 'Retro slate-gray styling paying tribute to the original PlayStation anniversary look.',
  },
];

export function buildHomeMeta() {
  const title = 'Play PS5 Online – Free Browser PS5 Simulator | playps5.online';
  const description =
    'Play PS5 online free in your browser with this interactive PS5 simulator. Browse 25 game hubs, use DualSense or Xbox controllers, and switch PS1–PS5 themes.';
  return {
    path: '/',
    canonical: `${SITE_ORIGIN}/`,
    title,
    description,
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    h1: 'Play PS5 Online — Free Browser PS5 Simulator',
    robots: ROBOTS_INDEX,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_ORIGIN}/#organization`,
          name: SITE_NAME,
          url: `${SITE_ORIGIN}/`,
          logo: `${SITE_ORIGIN}/favicon.png`,
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_ORIGIN}/#website`,
          name: SITE_NAME,
          alternateName: ['PS5 Online Simulator', 'Play PS5 Online Free', 'PS Launcher Simulator'],
          url: `${SITE_ORIGIN}/`,
          publisher: { '@id': `${SITE_ORIGIN}/#organization` },
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${SITE_ORIGIN}/ps5?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@type': 'WebApplication',
          '@id': `${SITE_ORIGIN}/#webapp`,
          name: 'Play PS5 Online',
          url: `${SITE_ORIGIN}/`,
          applicationCategory: 'GameApplication',
          operatingSystem: 'Web Browser',
          browserRequirements: 'Requires JavaScript. Works in modern desktop and mobile browsers.',
          image: DEFAULT_OG_IMAGE,
          description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
          '@type': 'FAQPage',
          '@id': `${SITE_ORIGIN}/#faq`,
          mainEntity: HOME_FAQS.map(item => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
      ],
    },
  };
}

export function buildConsoleMeta(hub, gameCount) {
  const canonical = `${SITE_ORIGIN}${hub.path}`;
  const image = absUrl(hub.image);
  const title = hub.title;
  const description = clampDescription(hub.description);
  const breadcrumbs = [
    { name: 'Home', url: `${SITE_ORIGIN}/` },
    { name: hub.shortLabel === 'Launchers' ? 'Launchers' : `${hub.shortLabel} Simulator`, url: canonical },
  ];

  return {
    path: hub.path,
    canonical,
    title,
    description,
    ogType: 'website',
    image,
    imageAlt: hub.imageAlt,
    h1: hub.h1,
    robots: ROBOTS_INDEX,
    breadcrumbs,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${canonical}#webpage`,
          name: hub.h1,
          url: canonical,
          description,
          isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: image,
          },
          about: {
            '@type': 'Thing',
            name: hub.name,
          },
          ...(hub.key === 'ps5' ? { numberOfItems: gameCount } : {}),
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: breadcrumbs.map((crumb, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: crumb.name,
            item: crumb.url,
          })),
        },
      ],
    },
  };
}

export function buildGameMeta(game, slug) {
  const platformUpper = String(game.platform || 'ps5').toUpperCase();
  const consolePath = `/${slugify(game.platform || 'ps5') || 'ps5'}`;
  const canonical = `${SITE_ORIGIN}/game/${slug}`;
  const cover = game.fastArt?.cover || game.fastArt?.card || game.fastArt?.hero || '/media/ps5theme/ps5-preview.png';
  const hero = game.fastArt?.hero || cover;
  const image = absUrl(hero);
  const title =
    game.name.length > 34
      ? `${game.name} (${platformUpper}) | PS Simulator`
      : `${game.name} — ${platformUpper} Simulator & Guide | PS Simulator`;
  const description = clampDescription(
    `Preview ${game.name} on ${platformUpper} in PS Simulator. Full controller & keyboard navigation, high-res artwork, related ${platformUpper} titles, and console streaming setup.`
  );
  const breadcrumbs = [
    { name: 'Home', url: `${SITE_ORIGIN}/` },
    { name: platformUpper, url: `${SITE_ORIGIN}${consolePath}` },
    { name: game.name, url: canonical },
  ];

  const videoGameSchema = {
    '@type': 'VideoGame',
    '@id': `${canonical}#game`,
    name: game.name,
    url: canonical,
    image: absUrl(cover),
    gamePlatform: platformUpper === 'PS5' ? 'PlayStation 5' : platformUpper,
    applicationCategory: 'Game',
    operatingSystem: 'Web browser (launcher UI preview & Remote Play guide)',
    description: clampDescription(
      game.meta?.description
        ? `${game.name} on ${platformUpper} in PS Simulator. ${game.meta.description}`
        : description,
      260
    ),
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
  };

  return {
    path: `/game/${slug}`,
    slug,
    consolePath,
    platform: game.platform || 'ps5',
    platformLabel: platformUpper,
    canonical,
    title,
    description,
    ogType: 'article',
    image,
    imageAlt: `${game.name} hero artwork on ${platformUpper} inside PS Simulator`,
    h1: `${game.name} — ${platformUpper} Simulator & Guide`,
    robots: ROBOTS_INDEX,
    breadcrumbs,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        videoGameSchema,
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: breadcrumbs.map((crumb, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: crumb.name,
            item: crumb.url,
          })),
        },
      ],
    },
  };
}

export function buildNotFoundMeta(badPath) {
  const canonical = `${SITE_ORIGIN}${badPath || '/'}`;
  return {
    path: badPath || '/404',
    canonical,
    title: 'Page Not Found | PS Simulator',
    description:
      'The requested game or console page could not be found. Browse the PS5, PS4, PS3, Xbox, and launcher theme hubs on PS Simulator.',
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    h1: 'Page Not Found',
    robots: 'noindex, follow',
    isNotFound: true,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: 'Page Not Found | PS Simulator',
          url: canonical,
        },
      ],
    },
  };
}

export function buildRoutesData(catalog, lastmod) {
  const usedSlugs = new Set();
  const games = catalog
    .filter(item => item && item.id && item.name && !item.hidden)
    .map((game, index) => {
      const slug = buildGameSlug(game, usedSlugs);
      const meta = buildGameMeta(game, slug);
      return {
        id: game.id,
        slug,
        name: game.name,
        platform: game.platform || 'ps5',
        platformLabel: String(game.platform || 'ps5').toUpperCase(),
        favorite: Boolean(game.favorite),
        rank: index,
        cover: game.fastArt?.cover || game.fastArt?.card || '/media/ps5theme/ps5-preview.png',
        card: game.fastArt?.card || game.fastArt?.cover || '/media/ps5theme/ps5-preview.png',
        hero: game.fastArt?.hero || game.fastArt?.cover || '/media/ps5theme/ps5-preview.png',
        logo: game.fastArt?.logo || null,
        sourceDescription: game.meta?.description || '',
        guideOnly: Boolean(game.guideOnly),
        meta,
      };
    });

  const consoles = CONSOLE_HUBS.map(hub => ({
    ...hub,
    gameCount: hub.key === 'ps5' ? games.length : 0,
    meta: buildConsoleMeta(hub, games.length),
  }));

  return {
    siteOrigin: SITE_ORIGIN,
    siteName: SITE_NAME,
    lastmod,
    home: buildHomeMeta(),
    homeFaqs: HOME_FAQS,
    consoles,
    themes: BUILTIN_THEMES,
    games,
  };
}

export function renderMetaHead(meta) {
  const json = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}">`,
    `<meta name="robots" content="${escapeHtml(meta.robots || ROBOTS_INDEX)}">`,
    `<meta name="description" content="${escapeHtml(meta.description)}">`,
    `<meta property="og:type" content="${escapeHtml(meta.ogType || 'website')}">`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}">`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}">`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}">`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(meta.image || DEFAULT_OG_IMAGE)}">`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt || DEFAULT_OG_IMAGE_ALT)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image || DEFAULT_OG_IMAGE)}">`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt || DEFAULT_OG_IMAGE_ALT)}">`,
    `<script id="ps-seo-jsonld" type="application/ld+json">${json}</script>`,
  ].join('\n  ');
}

export function renderSsrContent(routeData, routeInfo) {
  if (!routeInfo || routeInfo.kind === 'home') {
    const links = routeData.consoles
      .map(c => `<a href="${escapeHtml(c.path)}" data-seo-link="1">${escapeHtml(c.shortLabel)}</a>`)
      .join('');
    const topGames = routeData.games
      .slice(0, 8)
      .map(
        g =>
          `<a class="seo-game-card" href="/game/${escapeHtml(g.slug)}" data-seo-link="1">
            <div class="seo-game-thumb">
              <img src="${escapeHtml(g.cover)}" alt="${escapeHtml(g.name)} cover art in the Play PS5 Online simulator" width="320" height="320" loading="lazy" decoding="async">
            </div>
            <div class="seo-game-info">
              <h3 class="seo-game-title">${escapeHtml(g.name)}</h3>
              <p class="seo-game-meta">${escapeHtml(g.platformLabel)} Simulator Hub</p>
            </div>
          </a>`
      )
      .join('');
    const faqItems = (routeData.homeFaqs || HOME_FAQS)
      .map(
        item => `<details class="seo-faq-item">
          <summary>${escapeHtml(item.question)}</summary>
          <p>${escapeHtml(item.answer)}</p>
        </details>`
      )
      .join('');
    return `<div id="seo-guide" class="seo-home-wrap">
      <header class="seo-home-header">
        <div class="seo-home-header-inner">
          <p class="seo-kicker">playps5.online · Free Browser Experience</p>
          <h1 class="seo-h1">Play PS5 Online — Free Browser PS5 Simulator</h1>
          <p class="seo-lead">${escapeHtml(routeData.home.description)}</p>
          <div class="seo-actions">
            <a class="seo-btn primary" href="#app" data-scroll-top="1">Back to Simulator &uarr;</a>
            <a class="seo-btn accent" href="/ps5" data-seo-link="1">Browse 25 PS5 Game Hubs</a>
          </div>
          <nav class="seo-home-nav" aria-label="Console hubs and themes">${links}</nav>
        </div>
      </header>
      <main class="seo-home-main">
        <section class="seo-section" aria-labelledby="how-to-play-ps5-online">
          <h2 class="seo-h2" id="how-to-play-ps5-online">How to Play PS5 Online in Your Browser</h2>
          <p class="seo-section-intro">Use this independent browser-based PS5 simulator instantly without installing software or creating an account. It mirrors the look, navigation, and sound design of the console dashboard while keeping things transparent: commercial PS5 games do not execute inside your browser.</p>
          <div class="seo-steps-grid">
            <article class="seo-step-card">
              <span class="seo-step-num" aria-hidden="true">01</span>
              <h3 class="seo-h3">Launch the Simulator Above</h3>
              <p>Scroll up to the full-screen interactive dashboard. Everything loads directly inside modern desktop, tablet, and mobile browsers with zero downloads.</p>
            </article>
            <article class="seo-step-card">
              <span class="seo-step-num" aria-hidden="true">02</span>
              <h3 class="seo-h3">Pick Your Controls</h3>
              <p>Navigate with your mouse, touch screen, keyboard arrow keys, or plug in a DualSense or Xbox controller for native Gamepad API support and automatic button icons.</p>
            </article>
            <article class="seo-step-card">
              <span class="seo-step-num" aria-hidden="true">03</span>
              <h3 class="seo-h3">Explore Hubs, Themes &amp; Guides</h3>
              <p>Open any of the 25 PS5 game hubs, switch between PS1–PS5 appearance themes, or follow Remote Play setup steps to stream from your own PlayStation 5 console.</p>
            </article>
          </div>
        </section>

        <section class="seo-section" aria-labelledby="ps5-simulator-features">
          <h2 class="seo-h2" id="ps5-simulator-features">PS5 Online Simulator Features &amp; Controls</h2>
          <div class="seo-features-split">
            <div class="seo-features-media">
              <img src="/media/ps5theme/ps5-preview.png" alt="Play PS5 Online browser simulator dashboard showing PS5 theme and game row" width="1000" height="562" loading="lazy" decoding="async">
            </div>
            <ul class="seo-list">
              <li><strong>Authentic Console UI:</strong> Translucent glass dashboard, animated hero backdrops, and optional PS5-inspired sound effects.</li>
              <li><strong>5 Generation Themes:</strong> Instant switching between PS5, PS4, PS3, PS2, and PS1 visual presets stored locally in your browser.</li>
              <li><strong>Universal Input Support:</strong> Works seamlessly with DualSense, DualShock, Xbox controllers, keyboards, mice, and touchscreens.</li>
              <li><strong>25 Featured Game Hubs:</strong> Dedicated artwork, navigation guides, media previews for selected titles, and Remote Play streaming setup tips.</li>
            </ul>
          </div>
          <h3 class="seo-h3 seo-subhead">Keyboard &amp; Controller Mapping</h3>
          <table class="seo-controls-table">
            <tbody>
              <tr><th scope="row">Arrow Keys / D-Pad / Left Stick</th><td>Move across the PS5 game row, settings, and console hubs</td></tr>
              <tr><th scope="row">Enter / Cross / A Button</th><td>Select a game hub, apply a theme, or launch a preview</td></tr>
              <tr><th scope="row">Escape / Circle / B Button</th><td>Close overlays, exit the video player, or return to the previous screen</td></tr>
              <tr><th scope="row">M Key</th><td>Toggle audio mute while playing full-screen game intro previews</td></tr>
            </tbody>
          </table>
        </section>

        <section class="seo-section" aria-labelledby="featured-ps5-hubs">
          <div class="seo-section-head">
            <h2 class="seo-h2" id="featured-ps5-hubs">Featured PS5 Game Hubs</h2>
            <a class="seo-btn" href="/ps5" data-seo-link="1">View All 25 Games &rarr;</a>
          </div>
          <div class="seo-game-grid">${topGames}</div>
        </section>

        <section class="seo-section" aria-labelledby="faq">
          <h2 class="seo-h2" id="faq">Frequently Asked Questions</h2>
          <div class="seo-faq-list">${faqItems}</div>
        </section>

        <p class="seo-note"><strong>Honesty &amp; Disclaimer:</strong> Play PS5 Online (playps5.online) is an independent browser-based simulator and launcher UI showcase. It is not affiliated with Sony Interactive Entertainment. Games do not execute in the browser; streaming setup guides require your own PS5 console and owned games.</p>
      </main>
      <footer class="seo-home-footer">
        <span>&copy; Play PS5 Online (playps5.online) — Free browser PS5 simulator experience.</span>
        <nav aria-label="Footer navigation">
          <a href="#app" data-scroll-top="1">Simulator</a>
          <a href="/ps5" data-seo-link="1">PS5 Hub</a>
          <a href="/launchers" data-seo-link="1">All Themes</a>
          <a href="/xbox" data-seo-link="1">Xbox Controller</a>
          <a href="/sitemap.xml">Sitemap</a>
        </nav>
      </footer>
    </div>`;
  }

  if (routeInfo.kind === 'console') {
    const hub = routeInfo.console;
    const otherConsoles = routeData.consoles
      .filter(c => c.key !== hub.key)
      .map(c => `<li><a href="${escapeHtml(c.path)}">${escapeHtml(c.name)}</a></li>`)
      .join('');
    const gameList = routeData.games
      .slice(0, hub.key === 'ps5' ? routeData.games.length : 8)
      .map(
        g =>
          `<li><a href="/game/${escapeHtml(g.slug)}">${escapeHtml(g.name)} — ${escapeHtml(g.platformLabel)}</a></li>`
      )
      .join('');
    return `<article class="seo-ssr-fallback">
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <span>${escapeHtml(hub.shortLabel)}</span></nav>
      <h1>${escapeHtml(hub.h1)}</h1>
      <p>${escapeHtml(hub.intro)}</p>
      <h2>${hub.key === 'ps5' ? 'All PS5 Games in Catalog' : 'Featured Catalog Highlights'}</h2>
      <ul>${gameList}</ul>
      <h2>Other Consoles &amp; Launchers</h2>
      <ul>${otherConsoles}</ul>
    </article>`;
  }

  if (routeInfo.kind === 'game') {
    const game = routeInfo.game;
    const related = routeData.games
      .filter(g => g.slug !== game.slug)
      .slice(0, 6)
      .map(g => `<li><a href="/game/${escapeHtml(g.slug)}">${escapeHtml(g.name)}</a></li>`)
      .join('');
    const otherConsoles = routeData.consoles
      .map(c => `<li><a href="${escapeHtml(c.path)}">${escapeHtml(c.shortLabel)} Hub</a></li>`)
      .join('');
    return `<article class="seo-ssr-fallback">
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/ps5">${escapeHtml(game.platformLabel)}</a> &rsaquo; <span>${escapeHtml(game.name)}</span></nav>
      <h1>${escapeHtml(game.meta.h1)}</h1>
      <p>${escapeHtml(game.meta.description)}</p>
      <img src="${escapeHtml(game.cover)}" alt="${escapeHtml(game.name)} cover art on ${escapeHtml(game.platformLabel)}" width="320" height="320">
      <h2>Related Games on ${escapeHtml(game.platformLabel)}</h2>
      <ul>${related}</ul>
      <h2>Other Consoles (PS4, PS3, Xbox, PS5)</h2>
      <ul>${otherConsoles}</ul>
    </article>`;
  }

  return `<article class="seo-ssr-fallback">
    <h1>Page Not Found</h1>
    <p>Return to <a href="/">PS Simulator</a> or explore <a href="/ps5">PS5</a>, <a href="/ps4">PS4</a>, <a href="/ps3">PS3</a>, <a href="/xbox">Xbox</a>, and <a href="/launchers">all launcher themes</a>.</p>
  </article>`;
}
