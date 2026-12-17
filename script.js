(function () {
  'use strict';

  const root = document.documentElement;
  const siteHeader = document.querySelector('.site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileBackdrop = document.getElementById('mobile-backdrop');
  const drawerClose = document.getElementById('drawer-close');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const desktopLinks = document.querySelectorAll('.nav-link');

  const scrollRoadFill = document.getElementById('scroll-road-fill');
  const scrollFusca = document.getElementById('scroll-fusca');
  const cruisers = document.querySelectorAll('[data-fusca-cruiser]');

  const cockpitEngineBay = document.getElementById('cockpit-engine-bay');
  const engineTurboBadge = document.getElementById('engine-turbo-badge');
  const speedoArc = document.getElementById('speedo-arc');
  const rpmArc = document.getElementById('rpm-arc');
  const speedoNeedle = document.getElementById('speedo-needle');
  const speedoKmh = document.getElementById('speedo-kmh');
  const speedoGear = document.getElementById('speedo-gear');
  const speedoRpm = document.getElementById('speedo-rpm');

  const piston1 = document.getElementById('piston-1');
  const piston2 = document.getElementById('piston-2');
  const piston3 = document.getElementById('piston-3');
  const piston4 = document.getElementById('piston-4');
  const ignite1 = document.getElementById('ignite-1');
  const ignite2 = document.getElementById('ignite-2');
  const ignite3 = document.getElementById('ignite-3');
  const ignite4 = document.getElementById('ignite-4');
  const turboImpeller = document.getElementById('turbo-impeller');

  const VISITOR_STORAGE_KEY = 'alanis-visitor';
  const welcomeGate = document.getElementById('welcome-gate');
  const welcomeForm = document.getElementById('welcome-form');
  const firstNameInput = document.getElementById('visitor-first-name');
  const nicknameInput = document.getElementById('visitor-nickname');
  const gateError = document.getElementById('gate-error');
  const changeVisitorBtn = document.getElementById('change-visitor-btn');
  const openGateTriggers = document.querySelectorAll('[data-open-gate]');
  const firstNameTargets = document.querySelectorAll('[data-visitor-first]');
  const fullNameTargets = document.querySelectorAll('[data-visitor-full]');

  const alanisPhotoEl = document.getElementById('alanis-profile-photo');
  const alanisFallbackEl = document.getElementById('alanis-profile-fallback');
  const whatsappLink = document.getElementById('whatsapp-link');

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function spawnLedSparks(originX, originY, count = 18) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'vw-spark-particle';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 55 + Math.random() * 110;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      spark.style.left = `${originX}px`;
      spark.style.top = `${originY}px`;
      spark.style.setProperty('--tx', `${tx.toFixed(1)}px`);
      spark.style.setProperty('--ty', `${ty.toFixed(1)}px`);
      document.body.appendChild(spark);
      window.setTimeout(() => spark.remove(), 950);
    }
  }

  /* --------------------------------------------------------------------------
     0. Alanis Profile Photo Fallback & Personalized Welcome Gate
     -------------------------------------------------------------------------- */
  if (alanisPhotoEl && alanisFallbackEl) {
    const showFallback = () => {
      alanisPhotoEl.hidden = true;
      alanisFallbackEl.classList.add('is-visible');
    };
    const showPhoto = () => {
      alanisPhotoEl.hidden = false;
      alanisFallbackEl.classList.remove('is-visible');
    };

    alanisPhotoEl.addEventListener('error', showFallback);
    alanisPhotoEl.addEventListener('load', showPhoto);

    if (alanisPhotoEl.complete) {
      if (alanisPhotoEl.naturalWidth > 0) {
        showPhoto();
      } else {
        showFallback();
      }
    }
  }

  function capitalizeWords(raw) {
    return String(raw || '')
      .trim()
      .replace(/\s+/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map((word) => {
        const firstChar = word.charAt(0).toLocaleUpperCase('pt-BR');
        const rest = word.slice(1).toLocaleLowerCase('pt-BR');
        return firstChar + rest;
      })
      .join(' ');
  }

  function applyVisitorPersonalization(firstName, nickname) {
    const cleanFirst = capitalizeWords(firstName);
    const cleanNick = capitalizeWords(nickname);
    const displayName = cleanNick || cleanFirst;

    firstNameTargets.forEach((el) => {
      el.textContent = displayName;
    });

    fullNameTargets.forEach((el) => {
      el.textContent = displayName;
    });

    document.title = `Olá, ${displayName} | Alanis de Oliveira — Qualidade & Processos`;

    if (whatsappLink && displayName) {
      const msg = `Olá Alanis! Sou ${displayName}, acabei de ver seu portfólio e gostaria de conversar.`;
      whatsappLink.href = `https://wa.me/5521991674334?text=${encodeURIComponent(msg)}`;
    }
  }

  function saveVisitor(firstName, nickname) {
    try {
      localStorage.setItem(
        VISITOR_STORAGE_KEY,
        JSON.stringify({ firstName, nickname })
      );
    } catch {
      // Ignore storage restrictions
    }
  }

  function loadVisitor() {
    try {
      const raw = localStorage.getItem(VISITOR_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed) {
        const first = typeof parsed.firstName === 'string' ? capitalizeWords(parsed.firstName) : '';
        const nick = typeof parsed.nickname === 'string' ? capitalizeWords(parsed.nickname) : '';
        if (first || nick) {
          return { firstName: first, nickname: nick };
        }
      }
      return null;
    } catch {
      return null;
    }
  }

  function closeWelcomeGate() {
    if (!welcomeGate) return;
    welcomeGate.classList.add('is-hidden');
    welcomeGate.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gate-open');
  }

  function openWelcomeGate() {
    if (!welcomeGate) return;
    closeMenu(false);
    const existing = loadVisitor();
    if (existing) {
      if (firstNameInput) firstNameInput.value = existing.firstName;
      if (nicknameInput) nicknameInput.value = existing.nickname;
    }
    if (gateError) gateError.hidden = true;
    if (firstNameInput) firstNameInput.classList.remove('is-invalid');
    if (nicknameInput) nicknameInput.classList.remove('is-invalid');

    welcomeGate.classList.remove('is-hidden');
    welcomeGate.removeAttribute('aria-hidden');
    document.body.classList.add('gate-open');
    window.setTimeout(() => {
      if (existing && existing.nickname && !existing.firstName && nicknameInput) {
        nicknameInput.focus();
      } else if (firstNameInput) {
        firstNameInput.focus();
      }
    }, 120);
  }

  // Mutually exclusive inputs: choosing or typing in one clears the other
  function clearOtherField(otherInput) {
    if (otherInput && otherInput.value) {
      otherInput.value = '';
    }
  }

  if (firstNameInput && nicknameInput) {
    firstNameInput.addEventListener('focus', () => clearOtherField(nicknameInput));
    firstNameInput.addEventListener('input', () => {
      if (firstNameInput.value.trim()) clearOtherField(nicknameInput);
    });

    nicknameInput.addEventListener('focus', () => clearOtherField(firstNameInput));
    nicknameInput.addEventListener('input', () => {
      if (nicknameInput.value.trim()) clearOtherField(firstNameInput);
    });
  }

  // Auto-capitalize on blur so the user sees the formatted name/nickname immediately
  [firstNameInput, nicknameInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('blur', () => {
      if (input.value.trim()) {
        input.value = capitalizeWords(input.value);
      }
    });
    input.addEventListener('input', () => {
      if (firstNameInput) firstNameInput.classList.remove('is-invalid');
      if (nicknameInput) nicknameInput.classList.remove('is-invalid');
      if (gateError) gateError.hidden = true;
    });
  });

  if (welcomeForm) {
    welcomeForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const first = capitalizeWords(firstNameInput ? firstNameInput.value : '');
      const nick = capitalizeWords(nicknameInput ? nicknameInput.value : '');

      if (firstNameInput) firstNameInput.value = first;
      if (nicknameInput) nicknameInput.value = nick;

      if (!first && !nick) {
        if (firstNameInput) {
          firstNameInput.classList.add('is-invalid');
          firstNameInput.focus();
        }
        if (nicknameInput) nicknameInput.classList.add('is-invalid');
        if (gateError) gateError.hidden = false;
        return;
      }

      saveVisitor(first, nick);
      applyVisitorPersonalization(first, nick);
      closeWelcomeGate();
      spawnLedSparks(window.innerWidth / 2, window.innerHeight / 2, 22);
      triggerHornFlash();
    });
  }

  if (changeVisitorBtn) {
    changeVisitorBtn.addEventListener('click', openWelcomeGate);
  }

  openGateTriggers.forEach((btn) => {
    btn.addEventListener('click', openWelcomeGate);
  });

  // Initialize visitor state on page load
  const storedVisitor = loadVisitor();
  if (storedVisitor) {
    applyVisitorPersonalization(storedVisitor.firstName, storedVisitor.nickname);
    closeWelcomeGate();
  } else if (firstNameInput) {
    window.setTimeout(() => firstNameInput.focus(), 160);
  }

  /* --------------------------------------------------------------------------
     1. Mobile / Tablet Drawer Navigation
     -------------------------------------------------------------------------- */
  let isMenuOpen = false;

  function openMenu() {
    if (!mobileDrawer || !mobileBackdrop || !menuToggle || isMenuOpen) return;
    isMenuOpen = true;
    mobileBackdrop.hidden = false;
    void mobileBackdrop.offsetWidth;
    mobileBackdrop.classList.add('is-open');
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
    document.body.classList.add('nav-open');

    if (drawerClose) {
      drawerClose.focus();
    }
  }

  function closeMenu(returnFocus = false) {
    if (!mobileDrawer || !mobileBackdrop || !menuToggle || !isMenuOpen) return;
    isMenuOpen = false;
    mobileDrawer.classList.remove('is-open');
    mobileBackdrop.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
    document.body.classList.remove('nav-open');

    window.setTimeout(() => {
      if (!isMenuOpen) {
        mobileBackdrop.hidden = true;
      }
    }, 260);

    if (returnFocus) {
      menuToggle.focus();
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      if (isMenuOpen) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });
  }

  if (drawerClose) {
    drawerClose.addEventListener('click', () => closeMenu(true));
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener('click', () => closeMenu(false));
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => closeMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (isMenuOpen) {
        closeMenu(true);
      } else if (welcomeGate && !welcomeGate.classList.contains('is-hidden') && loadVisitor()) {
        closeWelcomeGate();
      }
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && isMenuOpen) {
      closeMenu(false);
    }
  });

  /* --------------------------------------------------------------------------
     2. Frame-Synced 4-Cyl Engine, 0-250 KM/H 6-Gear Pull, Nitro Boost & Gears
     -------------------------------------------------------------------------- */
  let scrollTicking = false;
  let lastScrollY = window.scrollY || 0;
  let lastScrollTime = performance.now();
  let scrollBoost = 0;
  let idleGearOffset = 0;
  let lastFrameTime = performance.now();
  let driveClock = 0;
  let crankPhase = 0; // continuous radians (0..4*PI for 4-stroke 1-3-4-2 cycle)
  let turboDeg = 0;

  // 6-gear thresholds up to 250 KM/H with crisp shift RPM drops
  const GEARS = [
    { gear: 1, minKmh: 0, maxKmh: 48, minRpm: 1100, maxRpm: 6750 },
    { gear: 2, minKmh: 48, maxKmh: 94, minRpm: 4250, maxRpm: 6850 },
    { gear: 3, minKmh: 94, maxKmh: 142, minRpm: 4600, maxRpm: 6950 },
    { gear: 4, minKmh: 142, maxKmh: 186, minRpm: 4900, maxRpm: 7000 },
    { gear: 5, minKmh: 186, maxKmh: 224, minRpm: 5250, maxRpm: 7100 },
    { gear: 6, minKmh: 224, maxKmh: 250, minRpm: 5600, maxRpm: 7200 }
  ];

  function computeGearAndRpm(kmh) {
    const clamped = Math.min(250, Math.max(0, kmh));
    for (let i = 0; i < GEARS.length; i += 1) {
      const g = GEARS[i];
      if (clamped <= g.maxKmh || i === GEARS.length - 1) {
        const span = Math.max(1, g.maxKmh - g.minKmh);
        const ratio = Math.min(1, Math.max(0, (clamped - g.minKmh) / span));
        const rpm = g.minRpm + ratio * (g.maxRpm - g.minRpm);
        return { gear: g.gear, rpm: Math.round(rpm) };
      }
    }
    return { gear: 1, rpm: 1100 };
  }

  function flashStrength(phase4Stroke, fireAngle) {
    // Smooth combustion pulse right after TDC on each cylinder's power stroke
    let diff = (phase4Stroke - fireAngle + Math.PI * 4) % (Math.PI * 4);
    if (diff < 0.95) {
      return Math.pow(1 - diff / 0.95, 1.8);
    }
    return 0;
  }

  function renderEngineKinematics(dtSec, rpm, isNitro) {
    // Smooth, crisp angular velocity synced to live RPM (avoids 60Hz aliasing while looking super fast)
    const omega = 4.5 + (rpm / 7200) * 24 + (isNitro ? 7 : 0);
    crankPhase = (crankPhase + dtSec * omega) % (Math.PI * 4);

    // Pair 1&4 opposed 180 deg to Pair 2&3 (native SVG transform in viewBox units: -12 to +12)
    const strokeA = -Math.cos(crankPhase) * 12;
    const strokeB = Math.cos(crankPhase) * 12;
    const txA = `translate(0 ${strokeA.toFixed(2)})`;
    const txB = `translate(0 ${strokeB.toFixed(2)})`;

    if (piston1) piston1.setAttribute('transform', txA);
    if (piston4) piston4.setAttribute('transform', txA);
    if (piston2) piston2.setAttribute('transform', txB);
    if (piston3) piston3.setAttribute('transform', txB);

    // 4-stroke firing order 1 - 3 - 4 - 2 (0, PI, 2*PI, 3*PI)
    if (ignite1) ignite1.setAttribute('opacity', flashStrength(crankPhase, 0).toFixed(2));
    if (ignite3) ignite3.setAttribute('opacity', flashStrength(crankPhase, Math.PI).toFixed(2));
    if (ignite4) ignite4.setAttribute('opacity', flashStrength(crankPhase, Math.PI * 2).toFixed(2));
    if (ignite2) ignite2.setAttribute('opacity', flashStrength(crankPhase, Math.PI * 3).toFixed(2));

    // Turbo impeller spins smoothly in direct sync with RPM + Nitro surge (native SVG rotate)
    const turboSpeedDeg = 220 + (rpm / 7200) * 1200 + (isNitro ? 750 : 0);
    turboDeg = (turboDeg + dtSec * turboSpeedDeg) % 360;
    if (turboImpeller) {
      turboImpeller.setAttribute('transform', `rotate(${turboDeg.toFixed(1)})`);
    }
  }

  function renderCluster(kmh, isNitro) {
    const roundedKmh = Math.round(Math.min(250, Math.max(0, kmh)));
    const { gear, rpm } = computeGearAndRpm(roundedKmh);
    const formattedRpm = rpm.toLocaleString('pt-BR');

    if (speedoKmh) speedoKmh.textContent = String(roundedKmh);
    if (speedoGear) speedoGear.textContent = `${gear}ª`;
    if (speedoRpm) speedoRpm.textContent = `${formattedRpm} RPM`;

    // Outer speed arc (0-250 KM/H, dasharray = 139) & needle (-88deg to +88deg)
    const speedRatio = roundedKmh / 250;
    if (speedoArc) {
      speedoArc.style.strokeDashoffset = (139 - speedRatio * 139).toFixed(1);
    }
    if (speedoNeedle) {
      const needleDeg = -88 + speedRatio * 176;
      speedoNeedle.setAttribute('transform', `rotate(${needleDeg.toFixed(1)} 56 56)`);
    }

    // Inner RPM arc (1000-7200 RPM, dasharray = 107)
    const rpmRatio = Math.min(1, Math.max(0, (rpm - 1000) / 6200));
    if (rpmArc) {
      rpmArc.style.strokeDashoffset = (107 - rpmRatio * 107).toFixed(1);
    }

    if (cockpitEngineBay) {
      cockpitEngineBay.classList.toggle('is-turbo-active', roundedKmh >= 105 && !isNitro);
      cockpitEngineBay.classList.toggle('is-nitro', isNitro);
      cockpitEngineBay.classList.toggle('is-redline', roundedKmh >= 225);
    }

    if (engineTurboBadge) {
      engineTurboBadge.textContent = isNitro ? 'NITRO' : 'TURBO';
    }

    return rpm;
  }

  function applyCombinedGearAngle(scrollTop) {
    const combinedDeg = scrollTop * 0.38 + idleGearOffset;
    root.style.setProperty('--scroll-deg', `${combinedDeg.toFixed(1)}deg`);
  }

  // Fast, punchy 160 -> 250 KM/H highway pull with dramatic NITRO surge from 185 -> 250 KM/H
  const MIN_KMH = 160;
  const NITRO_START_KMH = 185;
  const PHASE_BASE = 1.4;     // 160 -> 185 KM/H crisp highway pull
  const PHASE_NITRO = 1.8;    // 185 -> 250 KM/H explosive NITRO surge!
  const PHASE_PEAK = 1.8;     // Hold 250 KM/H on Nitro limiter
  const PHASE_COAST = 1.9;    // Smooth downshift back to 160 KM/H
  const TOTAL_CYCLE = PHASE_BASE + PHASE_NITRO + PHASE_PEAK + PHASE_COAST;

  function animateTelemetryLoop(now) {
    const dtSec = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (!document.hidden) {
      scrollBoost = Math.max(0, scrollBoost - dtSec * 1.5);
      driveClock = (driveClock + dtSec * (1 + scrollBoost * 0.6)) % TOTAL_CYCLE;

      let kmh = MIN_KMH;
      let isNitro = false;

      if (driveClock < PHASE_BASE) {
        const t = driveClock / PHASE_BASE;
        kmh = MIN_KMH + (NITRO_START_KMH - MIN_KMH) * t;
      } else if (driveClock < PHASE_BASE + PHASE_NITRO) {
        // Sudden Nitro surge from 165 to 250 KM/H
        isNitro = true;
        const t = (driveClock - PHASE_BASE) / PHASE_NITRO;
        kmh = NITRO_START_KMH + (250 - NITRO_START_KMH) * (1 - Math.pow(1 - t, 1.85));
      } else if (driveClock < PHASE_BASE + PHASE_NITRO + PHASE_PEAK) {
        isNitro = true;
        kmh = 249.2 + Math.sin(driveClock * 26) * 0.9;
      } else {
        const t = (driveClock - PHASE_BASE - PHASE_NITRO - PHASE_PEAK) / PHASE_COAST;
        kmh = MIN_KMH + (250 - MIN_KMH) * Math.pow(1 - t, 1.65);
      }

      const liveRpm = renderCluster(kmh, isNitro);
      renderEngineKinematics(dtSec, liveRpm, isNitro);

      // Meshed gears smoothly match live speed + Nitro surge
      const gearSpeed = 28 + (kmh / 250) * 125 + (isNitro ? 55 : 0);
      idleGearOffset = (idleGearOffset + dtSec * gearSpeed) % 36000;
      applyCombinedGearAngle(window.scrollY || 0);
    }

    window.requestAnimationFrame(animateTelemetryLoop);
  }

  // Optional click on engine bay triggers immediate Nitro kick!
  if (cockpitEngineBay) {
    cockpitEngineBay.style.cursor = 'pointer';
    cockpitEngineBay.addEventListener('click', (event) => {
      driveClock = PHASE_BASE + 0.05;
      spawnLedSparks(event.clientX, event.clientY, 16);
    });
  }

  if (!prefersReducedMotion) {
    renderCluster(MIN_KMH, false);
    window.requestAnimationFrame(animateTelemetryLoop);
  } else {
    renderCluster(MIN_KMH, false);
  }

  function updateScrollMechanics() {
    scrollTicking = false;
    const now = performance.now();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
    const percent = progress * 100;

    const dt = Math.max(16, now - lastScrollTime);
    const velocity = Math.abs(scrollTop - lastScrollY) / dt;
    lastScrollY = scrollTop;
    lastScrollTime = now;

    scrollBoost = Math.min(1.6, scrollBoost + velocity * 0.45);

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 10);
    }

    applyCombinedGearAngle(scrollTop);

    // Update top Fusca road progress
    if (scrollRoadFill) {
      scrollRoadFill.style.width = `${percent}%`;
    }
    if (scrollFusca) {
      const clampedLeft = Math.min(97, Math.max(1.5, percent));
      scrollFusca.style.left = `${clampedLeft}%`;
    }
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollMechanics);
    }
  }

  updateScrollMechanics();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* --------------------------------------------------------------------------
     3. Bip! Always-Active Horn Sound & Headlight Flash on Click
     -------------------------------------------------------------------------- */
  let flashTimer = null;

  function playGentleFuscaHorn() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const makeBeep = (startOffset, duration) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(420, now + startOffset);
        osc2.frequency.setValueAtTime(530, now + startOffset);

        gain.gain.setValueAtTime(0.0001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.055, now + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now + startOffset);
        osc2.start(now + startOffset);
        osc1.stop(now + startOffset + duration + 0.02);
        osc2.stop(now + startOffset + duration + 0.02);
      };

      makeBeep(0, 0.12);
      makeBeep(0.17, 0.15);

      window.setTimeout(() => {
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }, 600);
    } catch {
      // Optional audio; ignore if browser restricts
    }
  }

  function triggerHornFlash() {
    document.body.classList.add('fusca-horn-flash');
    scrollBoost = Math.min(2.2, scrollBoost + 1.2);
    playGentleFuscaHorn();

    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => {
      document.body.classList.remove('fusca-horn-flash');
    }, 900);
  }

  cruisers.forEach((car) => {
    car.addEventListener('click', (event) => {
      car.classList.remove('is-revving');
      void car.offsetWidth;
      car.classList.add('is-revving');
      window.setTimeout(() => car.classList.remove('is-revving'), 600);
      spawnLedSparks(event.clientX, event.clientY, 12);
      triggerHornFlash();
    });
  });

  /* --------------------------------------------------------------------------
     4. Active Section Spy
     -------------------------------------------------------------------------- */
  const sectionIds = ['sobre', 'pilares', 'experiencia', 'formacao', 'contato'];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveNav(id) {
    const allLinks = [...desktopLinks, ...mobileLinks];
    allLinks.forEach((link) => {
      const target = link.getAttribute('href');
      link.classList.toggle('is-active', target === `#${id}`);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-28% 0px -58% 0px',
        threshold: 0
      }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* --------------------------------------------------------------------------
     5. Subtle Scroll Reveal
     -------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealElements.length > 0) {
    document.body.classList.add('js-reveal');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -6% 0px',
        threshold: 0.08
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* --------------------------------------------------------------------------
     6. Copy Email Action
     -------------------------------------------------------------------------- */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyFeedback = document.getElementById('copy-feedback');

  if (copyBtn) {
    const labelEl = copyBtn.querySelector('.copy-label');
    let resetTimer = null;

    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || '';
      if (!email) return;

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        const tempInput = document.createElement('input');
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      if (copied) {
        copyBtn.classList.add('is-copied');
        if (labelEl) labelEl.textContent = 'Copiado';
        if (copyFeedback) copyFeedback.textContent = 'Endereço de e-mail copiado para a área de transferência.';

        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          if (labelEl) labelEl.textContent = 'Copiar';
        }, 2200);
      }
    });
  }
})();
