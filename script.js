(() => {
  'use strict';

  const STORAGE_KEY = 'alifa_rossy_wishes_cache';
  const WEDDING_TARGET = new Date('2027-03-27T10:00:00+07:00').getTime();

  const DEFAULT_WISHES = [
    {
      id: '3',
      name: 'Selina',
      presence: 'hadir',
      message: 'samawa ontyyyy',
      date: '6 Des 2026',
    },
    {
      id: '2',
      name: 'Vita',
      presence: 'hadir',
      message: 'Samawa ya',
      date: '8 Okt 2026',
    },
    {
      id: '1',
      name: 'Azmi',
      presence: 'hadir',
      message: 'Selamat ya',
      date: '8 Okt 2026',
    },
  ];

  const GALLERY_IMAGES = [
    './assets/alifa.png',
    './assets/rossy.png',
    './assets/alifa_rossy.png',
  ];

  // 1. Scroll restoration & lock while cover is active
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';

  const preventScroll = (e) => {
    e.preventDefault();
  };
  window.addEventListener('wheel', preventScroll, { passive: false });
  window.addEventListener('touchmove', preventScroll, { passive: false });

  function unlockScroll() {
    window.removeEventListener('wheel', preventScroll);
    window.removeEventListener('touchmove', preventScroll);
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  // 2. Parse ?to= or ?u= guest name (default "Selina")
  function parseGuestName() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('to') || params.get('u');
    if (!raw) return 'Selina';
    try {
      const decoded = decodeURIComponent(raw.replace(/\+/g, ' ')).trim();
      return decoded || 'Selina';
    } catch (_) {
      return raw.replace(/\+/g, ' ').trim() || 'Selina';
    }
  }

  const guestName = parseGuestName();
  const coverGuestEl = document.getElementById('coverGuestName');
  const rsvpNameInput = document.getElementById('rsvpNameInput');
  if (coverGuestEl) coverGuestEl.textContent = guestName;
  if (rsvpNameInput) rsvpNameInput.value = guestName;

  // 3. Canvas Confetti Burst (70 particles, spread 60, origin y: 0.7)
  function fireConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#A08559', '#7E602F', '#D4AF37', '#fcf0ec', '#410b09'];
    const originX = w * 0.5;
    const originY = h * 0.7;
    const spreadRad = (60 * Math.PI) / 180;

    const particles = Array.from({ length: 70 }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * spreadRad * 1.4;
      const speed = 7 + Math.random() * 11;
      return {
        x: originX + (Math.random() - 0.5) * 40,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        tilt: Math.random() * Math.PI,
        alpha: 1,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
      };
    });

    const startTime = performance.now();
    function tick(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, w, h);
      let alive = false;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.985;
        p.rot += p.vRot;
        p.tilt += 0.12;
        if (elapsed > 1500) {
          p.alpha = Math.max(0, p.alpha - 0.025);
        }
        if (p.alpha <= 0 || p.y > h + 40) continue;

        alive = true;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(
            -p.size * 0.5,
            -p.size * 0.3,
            p.size,
            p.size * 0.6 * Math.abs(Math.cos(p.tilt))
          );
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (alive && elapsed < 3500) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    }

    requestAnimationFrame(tick);
  }

  // 4. Audio & Floating Music Toggle
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicIconWrap = document.getElementById('musicIconWrap');
  const musicDiscIcon = document.getElementById('musicDiscIcon');
  const musicNoteIcon = document.getElementById('musicNoteIcon');

  let isPlaying = false;

  function syncMusicUI(playing) {
    isPlaying = playing;
    if (musicToggleBtn) {
      musicToggleBtn.setAttribute(
        'aria-label',
        playing ? 'Pause background music' : 'Play background music'
      );
    }
    if (musicIconWrap) {
      musicIconWrap.classList.toggle('animate-spin-slow', playing);
    }
    if (musicDiscIcon) musicDiscIcon.toggleAttribute('hidden', !playing);
    if (musicNoteIcon) musicNoteIcon.toggleAttribute('hidden', playing);
  }

  function setMusicPlaying(shouldPlay) {
    if (!bgMusic) {
      syncMusicUI(false);
      return;
    }
    if (shouldPlay) {
      const p = bgMusic.play();
      if (p && typeof p.then === 'function') {
        p.then(() => syncMusicUI(true)).catch((err) => {
          console.warn('Audio autoplay prevented:', err);
          syncMusicUI(false);
        });
      } else {
        syncMusicUI(true);
      }
    } else {
      bgMusic.pause();
      syncMusicUI(false);
    }
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      setMusicPlaying(!isPlaying);
    });
  }

  // 5. Hero Video & Title Reveal
  const heroVideo = document.getElementById('heroVideo');
  const heroBirdsLayer = document.getElementById('heroBirdsLayer');
  const heroTitleWrap = document.getElementById('heroTitleWrap');
  const heroScrollWrap = document.getElementById('heroScrollWrap');
  let heroRevealed = false;
  let heroFallbackTimer = null;

  function revealHero() {
    if (heroRevealed) return;
    heroRevealed = true;
    clearTimeout(heroFallbackTimer);
    if (heroBirdsLayer) {
      heroBirdsLayer.classList.remove('opacity-0');
      heroBirdsLayer.classList.add('is-visible');
    }
    if (heroTitleWrap) {
      heroTitleWrap.classList.remove('opacity-0', 'scale-50', 'pointer-events-none');
      heroTitleWrap.classList.add('animate-zoom-in', 'opacity-100');
    }
    if (heroScrollWrap) {
      heroScrollWrap.classList.remove('opacity-0', 'scale-50', 'pointer-events-none');
      heroScrollWrap.classList.add('animate-zoom-in', 'opacity-85');
    }
  }

  if (heroVideo) {
    heroVideo.addEventListener('timeupdate', () => {
      if (heroVideo.currentTime >= 8 && !heroRevealed) {
        revealHero();
      }
    });
  }

  // 6. Cover Open Handler
  const coverOverlay = document.getElementById('coverOverlay');
  const openBtn = document.getElementById('openInvitationBtn');

  if (openBtn && coverOverlay) {
    openBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      unlockScroll();

      coverOverlay.classList.remove('translate-y-0', 'opacity-100');
      coverOverlay.classList.add('-translate-y-full', 'opacity-0', 'pointer-events-none');

      setMusicPlaying(true);
      if (musicToggleBtn) musicToggleBtn.hidden = false;

      if (heroVideo) {
        heroVideo.currentTime = 0;
        const vp = heroVideo.play();
        if (vp && typeof vp.catch === 'function') {
          vp.catch((err) => console.warn('Video play prevented:', err));
        }
      }
      heroFallbackTimer = setTimeout(revealHero, 8500);

      fireConfetti();

      setTimeout(() => {
        coverOverlay.hidden = true;
      }, 700);
    });
  }

  // 7. ScrollReveal IntersectionObserver
  const revealNodes = document.querySelectorAll('[data-reveal]');
  function showRevealNode(el) {
    el.classList.remove('translate-y-7', '-translate-y-7', 'scale-[0.96]', 'opacity-0');
    el.classList.add('translate-y-0', 'scale-100', 'opacity-100');
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            showRevealNode(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealNodes.forEach((el) => observer.observe(el));
  } else {
    revealNodes.forEach(showRevealNode);
  }

  // 8. Live Countdown Timer (no zero-padding, matches target site)
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');

  function updateCountdown() {
    const diff = WEDDING_TARGET - Date.now();
    if (diff <= 0) {
      if (cdDays) cdDays.textContent = '0';
      if (cdHours) cdHours.textContent = '0';
      if (cdMinutes) cdMinutes.textContent = '0';
      if (cdSeconds) cdSeconds.textContent = '0';
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    if (cdDays) cdDays.textContent = String(days);
    if (cdHours) cdHours.textContent = String(hours);
    if (cdMinutes) cdMinutes.textContent = String(minutes);
    if (cdSeconds) cdSeconds.textContent = String(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 9. Gallery Lightbox Modal
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  let selectedGalleryIndex = null;

  function renderLightbox(index) {
    selectedGalleryIndex =
      ((index % GALLERY_IMAGES.length) + GALLERY_IMAGES.length) % GALLERY_IMAGES.length;
    if (lightboxImage) {
      lightboxImage.src = GALLERY_IMAGES[selectedGalleryIndex];
      lightboxImage.alt = `Foto Galeri ${selectedGalleryIndex + 1}`;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${selectedGalleryIndex + 1} / ${GALLERY_IMAGES.length}`;
    }
  }

  function openLightbox(index) {
    renderLightbox(index);
    if (lightbox) lightbox.hidden = false;
  }

  function closeLightbox() {
    selectedGalleryIndex = null;
    if (lightbox) lightbox.hidden = true;
  }

  document.querySelectorAll('[data-gallery-index]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const idx = Number(tile.getAttribute('data-gallery-index') || 0);
      openLightbox(idx);
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (selectedGalleryIndex !== null) renderLightbox(selectedGalleryIndex - 1);
    });
  }
  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (selectedGalleryIndex !== null) renderLightbox(selectedGalleryIndex + 1);
    });
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (selectedGalleryIndex === null) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') renderLightbox(selectedGalleryIndex + 1);
    if (e.key === 'ArrowLeft') renderLightbox(selectedGalleryIndex - 1);
  });

  // 10. Wedding Gift Accordions & Clipboard Copy
  document.querySelectorAll('[data-accordion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panelId = btn.getAttribute('data-accordion');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      const nextOpen = !isOpen;
      btn.setAttribute('aria-expanded', String(nextOpen));

      const openMax = panelId === 'transferPanel' ? 'max-h-[600px]' : 'max-h-[300px]';
      if (nextOpen) {
        panel.classList.remove('max-h-0', 'opacity-0', 'mt-0', 'pointer-events-none');
        panel.classList.add(openMax, 'opacity-100', 'mt-3');
      } else {
        panel.classList.remove(openMax, 'opacity-100', 'mt-3');
        panel.classList.add('max-h-0', 'opacity-0', 'mt-0', 'pointer-events-none');
      }

      const closedIcon = btn.querySelector('.acc-icon-closed');
      const openIcon = btn.querySelector('.acc-icon-open');
      if (closedIcon) closedIcon.toggleAttribute('hidden', nextOpen);
      if (openIcon) openIcon.toggleAttribute('hidden', !nextOpen);
    });
  });

  async function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(ta);
    }
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    let resetTimer = null;
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      const label = btn.querySelector('.copy-label');
      try {
        await writeClipboard(text);
        if (label) label.textContent = 'COPIED';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          if (label) label.textContent = 'COPY';
        }, 2000);
      } catch (err) {
        console.error('Gagal menyalin:', err);
      }
    });
  });

  // 11. RSVP & Wishes ("DOA & UCAPAN")
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpMessageInput = document.getElementById('rsvpMessageInput');
  const rsvpSubmitBtn = document.getElementById('rsvpSubmitBtn');
  const rsvpSuccessMsg = document.getElementById('rsvpSuccessMsg');
  const wishesCountEl = document.getElementById('wishesCount');
  const wishesListEl = document.getElementById('wishesList');
  const presenceBtns = document.querySelectorAll('.rsvp-presence-btn');

  let selectedPresence = 'hadir';

  presenceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPresence = btn.getAttribute('data-presence') || 'hadir';
      presenceBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('bg-[#661A1A]/15', active);
        other.classList.toggle('shadow-inner', active);
        other.classList.toggle('bg-white/40', !active);
        other.classList.toggle('hover:bg-white/60', !active);
      });
    });
  });

  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.error('Gagal memuat ucapan dari cache:', err);
    }
    return [...DEFAULT_WISHES];
  }

  function saveWishes(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function renderWishes(items) {
    if (wishesCountEl) {
      wishesCountEl.textContent = `${items.length} UCAPAN`;
    }
    if (!wishesListEl) return;
    wishesListEl.innerHTML = '';

    if (items.length === 0) {
      const emptyEl = document.createElement('p');
      emptyEl.className = 'font-garamond italic text-sm text-[#661A1A]/70 text-center py-6';
      emptyEl.textContent = 'Belum ada ucapan. Jadilah yang pertama memberikan doa restu!';
      wishesListEl.appendChild(emptyEl);
      return;
    }

    for (const item of items) {
      const row = document.createElement('div');
      row.className = 'flex items-start gap-3';

      const avatar = document.createElement('div');
      avatar.className = 'w-9 h-9 rounded-full bg-[#f2ede8] flex items-center justify-center shrink-0 shadow-sm mt-0.5';
      avatar.innerHTML =
        '<svg viewBox="0 0 32 32" class="w-5 h-5 text-[#661A1A]/80" fill="none" stroke="currentColor" stroke-width="2">' +
        '<ellipse cx="12" cy="16" rx="6" ry="8" transform="rotate(-15 12 16)"></ellipse>' +
        '<ellipse cx="20" cy="16" rx="6" ry="8" transform="rotate(15 20 16)"></ellipse>' +
        '</svg>';

      const content = document.createElement('div');
      content.className = 'flex-1';

      const header = document.createElement('div');
      header.className = 'flex items-center gap-1.5 flex-wrap';

      const author = document.createElement('span');
      author.className = 'font-garamond font-bold text-sm sm:text-base text-[#661A1A]';
      author.textContent = item.name;

      const badge = document.createElement('span');
      if (item.presence === 'tidak_hadir') {
        badge.className =
          'inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#d90a11] text-white text-[8px] font-bold leading-none shrink-0';
        badge.title = 'Tidak Hadir';
        badge.textContent = '✕';
      } else {
        badge.className =
          'inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#2e7d32] text-white text-[8px] font-bold leading-none shrink-0';
        badge.title = 'Akan Hadir';
        badge.textContent = '✓';
      }

      header.appendChild(author);
      header.appendChild(badge);

      const messageEl = document.createElement('p');
      messageEl.className = 'font-garamond text-sm sm:text-sm text-[#252525] leading-relaxed font-medium mt-0.5';
      messageEl.textContent = item.message;

      const dateWrap = document.createElement('div');
      dateWrap.className = 'flex items-center gap-2 mt-1';
      const dateEl = document.createElement('span');
      dateEl.className = 'font-garamond text-[11px] text-gray-500';
      dateEl.textContent = item.date || 'Baru saja';
      dateWrap.appendChild(dateEl);

      content.appendChild(header);
      content.appendChild(messageEl);
      content.appendChild(dateWrap);

      row.appendChild(avatar);
      row.appendChild(content);
      wishesListEl.appendChild(row);
    }
  }

  let wishes = loadWishes();
  renderWishes(wishes);

  if (rsvpForm) {
    let successTimer = null;
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = (rsvpNameInput ? rsvpNameInput.value : '').trim() || guestName || 'Tamu Undangan';
      const msgVal = (rsvpMessageInput ? rsvpMessageInput.value : '').trim();
      if (!nameVal || !msgVal) return;

      if (rsvpSubmitBtn) {
        rsvpSubmitBtn.disabled = true;
        rsvpSubmitBtn.textContent = 'MENGIRIM...';
      }

      const newWish = {
        id: Date.now().toString(),
        name: nameVal,
        presence: selectedPresence,
        message: msgVal,
        date: 'Baru saja',
      };

      wishes = [newWish, ...wishes];
      saveWishes(wishes);
      renderWishes(wishes);

      if (rsvpNameInput) rsvpNameInput.value = guestName || nameVal;
      if (rsvpMessageInput) rsvpMessageInput.value = '';
      if (rsvpSubmitBtn) {
        rsvpSubmitBtn.disabled = false;
        rsvpSubmitBtn.textContent = 'KIRIM';
      }
      if (rsvpSuccessMsg) {
        rsvpSuccessMsg.hidden = false;
        clearTimeout(successTimer);
        successTimer = setTimeout(() => {
          rsvpSuccessMsg.hidden = true;
        }, 3000);
      }
      if (wishesListEl) wishesListEl.scrollTop = 0;
    });
  }
})();
