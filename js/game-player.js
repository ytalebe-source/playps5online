(() => {
  'use strict';

  const GTA_VI_DIRECT_VIDEO_URL =
    '/public/assets/aistudio/GTA_6_Loading_Screen__FULL____First_Look__36e9e3e2.mp4';
  const UFC_6_DIRECT_VIDEO_URL =
    '/public/assets/aistudio/IMG_7135_cdde1135.MP4';
  const SPIDER_MAN_2_DIRECT_VIDEO_URL =
    '/public/assets/aistudio/IMG_7137_fdeb1b0a.MP4';
  const TLOU2_DIRECT_VIDEO_URL =
    '/public/assets/aistudio/IMG_7139_1125822e.MP4';
  const HUD_HIDE_MS = 2200;
  const MAX_PREBUFFER_WAIT_MS = 12000;

  const ICON_SOUND_ON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>' +
    '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>' +
    '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>' +
    '</svg>';

  const ICON_SOUND_OFF =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>' +
    '<line x1="23" y1="9" x2="17" y2="15"/>' +
    '<line x1="17" y1="9" x2="23" y2="15"/>' +
    '</svg>';

  let root = null;
  let videoWrap = null;
  let intro = null;
  let introLogo = null;
  let introTitle = null;
  let introBar = null;
  let introFill = null;
  let shield = null;
  let endOverlay = null;
  let endLogo = null;
  let endTitle = null;
  let verifyBtn = null;
  let hud = null;
  let muteBtn = null;
  let soundPromptBtn = null;
  let exitBtn = null;
  let videoEl = null;

  let isOpen = false;
  let isEnded = false;
  let isMuted = false;
  let activeGame = null;
  let activeGameId = null;
  let prevFocus = null;
  let wasAmbientPlaying = false;
  let hasRevealed = false;
  let startTriggered = false;
  let origShowVerification = null;
  let origOpenOfferLocker = null;
  let bypassGtaIntercept = false;

  let hudTimer = 0;
  let prebufferCapTimer = 0;
  let revealTimer = 0;
  let closeTimer = 0;
  let hudHovered = false;
  let sessionId = 0;

  function isGtaVi(game) {
    if (!game) return false;
    if (game.id === 'browser-grand-theft-auto-vi') return true;
    return /^grand theft auto vi$/i.test(String(game.name || '').trim());
  }

  function isUfc6(game) {
    if (!game) return false;
    if (game.id === 'browser-ufc-6') return true;
    return /\bufc\s*6\b/i.test(String(game.name || '').trim());
  }

  function isSpiderMan2(game) {
    if (!game) return false;
    if (game.id === 'browser-marvels-spider-man-2') return true;
    return /spider[-\s]*man\s*2\b/i.test(String(game.name || '').trim());
  }

  function isLastOfUsPart2(game) {
    if (!game) return false;
    if (game.id === 'browser-the-last-of-us-part-ii-remastered') return true;
    return /the last of us part (ii|2)\b/i.test(String(game.name || '').trim());
  }

  function getVideoUrlForGame(game) {
    if (isUfc6(game)) return UFC_6_DIRECT_VIDEO_URL;
    if (isSpiderMan2(game)) return SPIDER_MAN_2_DIRECT_VIDEO_URL;
    if (isLastOfUsPart2(game)) return TLOU2_DIRECT_VIDEO_URL;
    if (isGtaVi(game)) return GTA_VI_DIRECT_VIDEO_URL;
    return '';
  }

  function ensureDom() {
    if (root) return;

    root = document.createElement('div');
    root.id = 'ps-game-player';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Game player');
    root.hidden = true;

    videoWrap = document.createElement('div');
    videoWrap.className = 'gp-video-wrap';

    intro = document.createElement('div');
    intro.className = 'gp-intro';
    const introInner = document.createElement('div');
    introInner.className = 'gp-intro-inner';

    introLogo = document.createElement('img');
    introLogo.className = 'gp-intro-logo';
    introLogo.alt = '';
    introLogo.hidden = true;

    introTitle = document.createElement('h2');
    introTitle.className = 'gp-intro-title';
    introTitle.hidden = true;

    introBar = document.createElement('div');
    introBar.className = 'gp-intro-bar is-indeterminate';
    introBar.setAttribute('aria-hidden', 'true');

    introFill = document.createElement('div');
    introFill.className = 'gp-intro-fill';
    introBar.append(introFill);

    introInner.append(introLogo, introTitle, introBar);
    intro.append(introInner);

    // Transparent interaction layer blocks right-click/clicks on the video element.
    // If autoplay had to fall back to muted, clicking anywhere unmutes immediately.
    shield = document.createElement('div');
    shield.className = 'gp-shield';
    shield.setAttribute('aria-hidden', 'true');
    shield.addEventListener('pointerdown', () => {
      if (isMuted) {
        enableSoundAndPlay();
      } else {
        wakeHud();
      }
    });
    shield.addEventListener('dblclick', e => e.preventDefault());
    shield.addEventListener('contextmenu', e => e.preventDefault());

    endOverlay = document.createElement('div');
    endOverlay.className = 'gp-end-overlay';
    endOverlay.hidden = true;

    const endCard = document.createElement('div');
    endCard.className = 'gp-end-card';

    endLogo = document.createElement('img');
    endLogo.className = 'gp-end-logo';
    endLogo.alt = '';
    endLogo.hidden = true;

    endTitle = document.createElement('h2');
    endTitle.className = 'gp-end-title';
    endTitle.hidden = true;

    verifyBtn = document.createElement('button');
    verifyBtn.type = 'button';
    verifyBtn.className = 'gp-verify-btn';
    verifyBtn.textContent = 'Kindly complete verification to continue playing';
    verifyBtn.addEventListener('click', openVerification);

    endCard.append(endLogo, endTitle, verifyBtn);
    endOverlay.append(endCard);

    hud = document.createElement('div');
    hud.className = 'gp-hud';

    soundPromptBtn = document.createElement('button');
    soundPromptBtn.type = 'button';
    soundPromptBtn.className = 'gp-btn gp-sound-prompt';
    soundPromptBtn.innerHTML = `${ICON_SOUND_OFF}<span>Tap for Sound</span>`;
    soundPromptBtn.setAttribute('aria-label', 'Turn on sound');
    soundPromptBtn.addEventListener('click', enableSoundAndPlay);

    muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'gp-btn gp-mute';
    muteBtn.addEventListener('click', toggleMute);

    exitBtn = document.createElement('button');
    exitBtn.type = 'button';
    exitBtn.className = 'gp-btn gp-exit';
    exitBtn.setAttribute('aria-label', 'Exit game');
    exitBtn.innerHTML = '<kbd>ESC</kbd><span>Exit Game</span>';
    exitBtn.addEventListener('click', close);

    hud.append(soundPromptBtn, muteBtn, exitBtn);
    hud.addEventListener('pointerenter', () => {
      hudHovered = true;
      clearTimeout(hudTimer);
      root.classList.add('is-hud-visible');
      root.classList.remove('is-idle');
    });
    hud.addEventListener('pointerleave', () => {
      hudHovered = false;
      scheduleHideHud();
    });

    root.append(videoWrap, intro, shield, endOverlay, hud);
    root.addEventListener('mousemove', wakeHud, { passive: true });
    root.addEventListener('touchstart', wakeHud, { passive: true });
    root.addEventListener('focusin', () => wakeHud());

    document.body.append(root);
    paintAudioUi();
  }

  function paintAudioUi() {
    if (!muteBtn || !soundPromptBtn) return;
    muteBtn.innerHTML = isMuted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    muteBtn.setAttribute('aria-label', isMuted ? 'Unmute audio' : 'Mute audio');
    muteBtn.setAttribute('aria-pressed', String(isMuted));
    muteBtn.title = isMuted ? 'Unmute (M)' : 'Mute (M)';
    muteBtn.hidden = isMuted;
    soundPromptBtn.hidden = !isMuted;
    if (root) {
      root.classList.toggle('is-muted', isMuted);
    }
  }

  function setBufferProgress(current, target) {
    if (!introBar || !introFill) return;
    const pct = target > 0 ? Math.max(0, Math.min(100, Math.round((current / target) * 100))) : 0;
    if (pct > 0) {
      introBar.classList.remove('is-indeterminate');
      introFill.style.setProperty('--gp-progress', `${pct}%`);
    } else {
      introBar.classList.add('is-indeterminate');
      introFill.style.setProperty('--gp-progress', '0%');
    }
  }

  function showCurtain() {
    clearTimeout(revealTimer);
    revealTimer = 0;
    if (!intro || !videoEl) return;
    intro.classList.remove('is-hidden');
    videoEl.classList.remove('is-ready');
  }

  function revealVideo() {
    clearTimeout(revealTimer);
    clearTimeout(prebufferCapTimer);
    revealTimer = 0;
    prebufferCapTimer = 0;
    if (!isOpen || !intro || !videoEl) return;
    hasRevealed = true;
    videoEl.classList.add('is-ready');
    intro.classList.add('is-hidden');
    scheduleHideHud();
  }

  function attemptPlay(video, currentSession) {
    if (currentSession !== sessionId || !isOpen || videoEl !== video) return;
    video.muted = isMuted;
    video.volume = 1;
    const promise = video.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          if (currentSession !== sessionId || !isOpen) return;
          revealTimer = setTimeout(() => {
            if (currentSession === sessionId && isOpen && !video.paused) {
              revealVideo();
            }
          }, 120);
        })
        .catch(() => {
          if (currentSession !== sessionId || !isOpen) return;
          // Autoplay with audio blocked -> retry muted and show Tap for Sound
          if (!isMuted) {
            isMuted = true;
            paintAudioUi();
            video.muted = true;
            video
              .play()
              .then(() => {
                if (currentSession === sessionId && isOpen) revealVideo();
              })
              .catch(() => {});
          }
        });
    } else {
      revealVideo();
    }
  }

  function enableSoundAndPlay() {
    isMuted = false;
    paintAudioUi();
    if (videoEl) {
      videoEl.muted = false;
      videoEl.volume = 1;
      videoEl.play().catch(() => {});
    }
    wakeHud();
  }

  function toggleMute() {
    if (isMuted) {
      enableSoundAndPlay();
      return;
    }
    isMuted = true;
    paintAudioUi();
    if (videoEl) {
      videoEl.muted = true;
    }
    wakeHud();
  }

  function showEndOverlay() {
    if (!isOpen || !endOverlay || !root) return;
    isEnded = true;
    clearTimeout(hudTimer);
    if (videoEl) {
      try { videoEl.pause(); } catch {}
    }
    const logoUrl = activeGame?.fastArt?.logo || (isGtaVi(activeGame) ? '/assets/ps5/grand-theft-auto-vi/logo.webp' : '');
    const title = activeGame?.name || 'Grand Theft Auto VI';
    if (endLogo && endTitle) {
      if (logoUrl) {
        endLogo.src = logoUrl;
        endLogo.alt = title;
        endLogo.hidden = false;
        endTitle.hidden = true;
      } else {
        endLogo.hidden = true;
        endLogo.removeAttribute('src');
        endTitle.textContent = title;
        endTitle.hidden = false;
      }
    }
    root.classList.add('is-ended', 'is-hud-visible');
    root.classList.remove('is-idle');
    endOverlay.hidden = false;
    void endOverlay.offsetWidth;
    endOverlay.classList.add('is-visible');
    try { verifyBtn?.focus({ preventScroll: true }); } catch {}
  }

  function hideEndOverlay() {
    isEnded = false;
    if (root) root.classList.remove('is-ended');
    if (endOverlay) {
      endOverlay.classList.remove('is-visible');
      endOverlay.hidden = true;
    }
  }

  function openVerification() {
    const game = activeGame || {
      id: 'browser-grand-theft-auto-vi',
      name: 'Grand Theft Auto VI',
      guideOnly: true,
      art: { grid: 'cover' },
      fastArt: { cover: '/assets/ps5/grand-theft-auto-vi/cover.webp' },
    };
    const fallbackCover = isUfc6(game)
      ? '/assets/ps5/ufc-6/cover.webp'
      : isSpiderMan2(game)
        ? '/assets/ps5/marvels-spider-man-2/cover.webp'
        : isLastOfUsPart2(game)
          ? '/assets/ps5/the-last-of-us-part-ii-remastered/cover.webp'
          : '/assets/ps5/grand-theft-auto-vi/cover.webp';
    const payload = {
      ...game,
      guideOnly: true,
      art: game.art?.grid ? game.art : { grid: 'cover' },
      fastArt: game.fastArt?.[game.art?.grid || 'cover']
        ? game.fastArt
        : { ...(game.fastArt || {}), cover: fallbackCover },
    };
    close();
    bypassGtaIntercept = true;
    try {
      if (typeof origOpenOfferLocker === 'function') {
        origOpenOfferLocker(payload);
      } else if (typeof origShowVerification === 'function') {
        origShowVerification(payload);
      }
    } finally {
      bypassGtaIntercept = false;
    }
  }

  function scheduleHideHud() {
    clearTimeout(hudTimer);
    if (!isOpen || hudHovered || isEnded) return;
    hudTimer = setTimeout(() => {
      if (!isOpen || hudHovered || isEnded) return;
      if (hud && hud.contains(document.activeElement)) {
        document.activeElement.blur?.();
      }
      root.classList.remove('is-hud-visible');
      root.classList.add('is-idle');
    }, HUD_HIDE_MS);
  }

  function wakeHud() {
    if (!isOpen || !root) return;
    root.classList.add('is-hud-visible');
    root.classList.remove('is-idle');
    scheduleHideHud();
  }

  async function pauseLauncherAudio() {
    try {
      const sound = await window.launcherModules?.sound;
      if (!sound) return;
      const session = sound.homeSession?.();
      wasAmbientPlaying = Boolean(session?.active && session?.status === 'Playing');
      sound.pauseTheme?.();
      if (wasAmbientPlaying) sound.setAmbient?.(false);
    } catch {}
  }

  async function resumeLauncherAudio() {
    try {
      const sound = await window.launcherModules?.sound;
      if (!sound) return;
      if (wasAmbientPlaying) {
        sound.setAmbient?.(true);
      }
      wasAmbientPlaying = false;
    } catch {}
  }

  function clearTimers() {
    clearTimeout(prebufferCapTimer);
    clearTimeout(revealTimer);
    prebufferCapTimer = 0;
    revealTimer = 0;
  }

  function destroyVideo() {
    clearTimers();
    if (!videoEl) return;
    const old = videoEl;
    videoEl = null;
    try {
      old.pause();
      old.removeAttribute('src');
      old.load();
    } catch {}
    old.remove();
  }

  function setIntroContent(game) {
    const logoUrl = game?.fastArt?.logo || '';
    const title = game?.name || 'Grand Theft Auto VI';
    if (logoUrl) {
      introLogo.src = logoUrl;
      introLogo.alt = title;
      introLogo.hidden = false;
      introTitle.hidden = true;
    } else {
      introLogo.hidden = true;
      introTitle.textContent = title;
      introTitle.hidden = false;
    }
    setBufferProgress(0, 1);
    intro.classList.remove('is-hidden');
  }

  function mountVideo(url, currentSession) {
    destroyVideo();
    hasRevealed = false;
    startTriggered = false;

    const video = document.createElement('video');
    video.className = 'gp-frame gp-native-video';
    video.src = url;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.loop = false;
    video.preload = 'auto';
    video.controls = false;
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;
    video.setAttribute('controlsList', 'nodownload noplaybackrate noremoteplayback');
    video.setAttribute('aria-hidden', 'true');

    const startWhenBuffered = () => {
      if (currentSession !== sessionId || !isOpen || startTriggered) return;
      startTriggered = true;
      setBufferProgress(1, 1);
      attemptPlay(video, currentSession);
    };

    const updateBuffer = () => {
      if (currentSession !== sessionId || !isOpen || hasRevealed || startTriggered) return;
      if (video.duration > 0 && video.buffered.length > 0) {
        const end = video.buffered.end(video.buffered.length - 1);
        // Pre-buffer at least ~6s (or 15% of video) so playback runs smoothly without stalling
        const targetSec = Math.min(video.duration, Math.max(6, video.duration * 0.15));
        setBufferProgress(end, targetSec);
        if (end >= targetSec) {
          startWhenBuffered();
        }
      }
    };

    video.addEventListener('loadedmetadata', updateBuffer);
    video.addEventListener('progress', updateBuffer);
    video.addEventListener('canplaythrough', startWhenBuffered);
    video.addEventListener('waiting', () => {
      if (currentSession !== sessionId || !isOpen || isEnded) return;
      showCurtain();
      setBufferProgress(0, 1);
    });
    video.addEventListener('playing', () => {
      if (currentSession !== sessionId || !isOpen || isEnded) return;
      if (hasRevealed || startTriggered) {
        revealVideo();
      }
    });
    video.addEventListener('ended', () => {
      if (currentSession !== sessionId || !isOpen) return;
      showEndOverlay();
    });

    // On very slow connections, begin playing after cap timeout instead of waiting forever
    prebufferCapTimer = setTimeout(() => {
      if (currentSession !== sessionId || !isOpen || hasRevealed) return;
      startWhenBuffered();
    }, MAX_PREBUFFER_WAIT_MS);

    videoEl = video;
    videoWrap.append(video);
    video.load();
  }

  function open(game, source) {
    const url =
      (source && typeof source === 'object' ? source.url : '') ||
      (typeof source === 'string' && /\.(mp4|webm|ogg)(\?|$)/i.test(source) ? source : '') ||
      getVideoUrlForGame(game) ||
      GTA_VI_DIRECT_VIDEO_URL;
    if (!url) return;

    ensureDom();
    clearTimeout(closeTimer);
    clearTimers();
    clearTimeout(hudTimer);

    const currentSession = ++sessionId;
    isOpen = true;
    hideEndOverlay();
    // Try starting with sound directly from the Play click gesture; auto-fallback to muted if blocked
    isMuted = false;
    hudHovered = false;
    activeGame = game || {
      id: 'browser-grand-theft-auto-vi',
      name: 'Grand Theft Auto VI',
      guideOnly: true,
    };
    activeGameId = activeGame.id || 'browser-grand-theft-auto-vi';
    prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    paintAudioUi();
    setIntroContent(activeGame);
    root.setAttribute('aria-label', `${activeGame.name || 'Game'} player`);

    window.browserGameSession = {
      active: true,
      running: () => (activeGameId ? [{ id: activeGameId }] : []),
    };

    pauseLauncherAudio();
    mountVideo(url, currentSession);

    document.body.classList.add('gp-active');
    root.hidden = false;
    void root.offsetWidth;
    root.classList.add('is-open', 'is-idle');
  }

  function close() {
    if (!isOpen || !root) return;
    isOpen = false;
    ++sessionId;
    clearTimeout(hudTimer);
    clearTimers();
    clearTimeout(closeTimer);

    hideEndOverlay();
    destroyVideo();

    root.classList.remove('is-open', 'is-hud-visible', 'is-idle', 'is-muted', 'is-ended');
    document.body.classList.remove('gp-active');
    activeGame = null;
    activeGameId = null;
    hasRevealed = false;
    startTriggered = false;
    window.browserGameSession = undefined;

    resumeLauncherAudio();

    const focusTarget = prevFocus;
    prevFocus = null;
    if (focusTarget && document.contains(focusTarget)) {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch {}
    }

    closeTimer = setTimeout(() => {
      if (!isOpen && root) root.hidden = true;
    }, 460);
  }

  window.addEventListener(
    'keydown',
    event => {
      if (!isOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
        return;
      }
      if (event.key === 'm' || event.key === 'M') {
        event.preventDefault();
        event.stopImmediatePropagation();
        toggleMute();
        return;
      }
      const inHud = hud && hud.contains(event.target);
      const inEnd = endOverlay && endOverlay.contains(event.target);
      if (event.key === 'Tab') {
        wakeHud();
        return;
      }
      if ((inHud || inEnd) && (event.key === 'Enter' || event.key === ' ')) {
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      if (isEnded && (event.key === 'Enter' || event.key === ' ')) {
        openVerification();
      } else if (isMuted && !isEnded && (event.key === 'Enter' || event.key === ' ')) {
        enableSoundAndPlay();
      } else {
        wakeHud();
      }
    },
    true
  );

  const installPadGuard = () => {
    const gate = window.metroGate;
    if (!gate || gate._gpGuarded) return;
    const origHandle = gate.handle;
    gate.handle = action => {
      if (!isOpen) return origHandle ? origHandle(action) : false;
      if (action === 'back' || action === 'guide') close();
      else if (action === 'confirm' && isEnded) openVerification();
      else if (action === 'confirm' && isMuted) enableSoundAndPlay();
      else wakeHud();
      return true;
    };
    gate._gpGuarded = true;
  };
  installPadGuard();
  window.addEventListener('DOMContentLoaded', installPadGuard);

  window.psGamePlayer = Object.freeze({
    open,
    close,
    isOpen: () => isOpen,
    isGtaVi,
    isUfc6,
    isSpiderMan2,
    isLastOfUsPart2,
    getVideoUrlForGame,
  });

  function installLaunchHooks() {
    if (typeof window.showVerification === 'function' && !window.showVerification._gpWrapped) {
      origShowVerification = window.showVerification;
      const wrappedShow = function (game) {
        const videoUrl = !bypassGtaIntercept ? getVideoUrlForGame(game) : '';
        if (videoUrl) {
          open(game, videoUrl);
          return Promise.resolve({ continued: true });
        }
        return origShowVerification.apply(this, arguments);
      };
      wrappedShow._gpWrapped = true;
      window.showVerification = wrappedShow;
    }

    if (typeof window.openOfferLocker === 'function' && !window.openOfferLocker._gpWrapped) {
      origOpenOfferLocker = window.openOfferLocker;
      const wrappedLocker = function (game) {
        const videoUrl = !bypassGtaIntercept ? getVideoUrlForGame(game) : '';
        if (videoUrl) {
          open(game, videoUrl);
          return Promise.resolve({ continued: true });
        }
        return origOpenOfferLocker.apply(this, arguments);
      };
      wrappedLocker._gpWrapped = true;
      window.openOfferLocker = wrappedLocker;
    }
  }
  installLaunchHooks();
  window.addEventListener('DOMContentLoaded', installLaunchHooks);
})();
