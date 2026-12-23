/* ==========================================================================
   ITSAH — Casa Momo Inspired Architecture Studio Script
   ========================================================================== */

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Architectural Preloader (Rolling Slot-Machine Digits 000% -> 100%)
const curtain = document.querySelector("#curtain");
if (curtain) {
  const bar = document.querySelector("#curtain-bar");
  const d1 = document.querySelector("#digit-1");
  const d2 = document.querySelector("#digit-2");
  const d3 = document.querySelector("#digit-3");

  const setProgress = (pct) => {
    const clamped = Math.min(100, Math.max(0, Math.round(pct)));
    if (bar) bar.style.transform = `scaleX(${clamped / 100})`;
    if (d1) d1.style.transform = `translateY(${-(clamped === 100 ? 1 : 0)}em)`;
    if (d2) {
      const tens = clamped === 100 ? 10 : Math.floor((clamped % 100) / 10);
      d2.style.transform = `translateY(${-(tens * 0.86)}em)`;
    }
    if (d3) {
      const ones = clamped === 100 ? 10 : clamped % 10;
      d3.style.transform = `translateY(${-(ones * 0.86)}em)`;
    }
  };

  if (prefersReducedMotion) {
    setProgress(100);
    curtain.classList.add("is-done");
    curtain.remove();
  } else {
    const startTime = performance.now();
    const duration = 950;
    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased * 100);
      if (t < 1) {
        window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          curtain.classList.add("is-leaving");
          window.setTimeout(() => {
            curtain.classList.add("is-done");
            if (window.ScrollTrigger) window.ScrollTrigger.refresh();
            window.setTimeout(() => curtain.remove(), 820);
          }, 360);
        }, 140);
      }
    };
    window.requestAnimationFrame(tick);
  }
}

// 1B. Sunlit Dust Motes in Hero Viewport (inspired by portfolio ch__motes)
const heroMotes = document.querySelector("#hero-motes");
if (heroMotes && !prefersReducedMotion) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 24; i++) {
    const rnd = (s) => {
      const v = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    const dot = document.createElement("i");
    if (i % 5 === 0) dot.className = "is-dash";
    dot.style.left = `${(rnd(1) * 100).toFixed(2)}%`;
    dot.style.top = `${(rnd(2) * 100).toFixed(2)}%`;
    dot.style.setProperty("--s", `${(2 + rnd(3) * 3).toFixed(1)}px`);
    dot.style.setProperty("--d", `${(12 + rnd(4) * 12).toFixed(1)}s`);
    dot.style.setProperty("--k", `${(-rnd(5) * 18).toFixed(1)}s`);
    frag.appendChild(dot);
  }
  heroMotes.appendChild(frag);
}

// 2. Scroll Scrubbing: Header Contrast & Scroll Progress
const siteHeader = document.querySelector("#site-header");
const lightSections = [...document.querySelectorAll("#studio, #manifesto, #contact")];
const manifestoSection = document.querySelector("#manifesto");
const manifestoLeft = document.querySelector("#manifesto-left");
const manifestoRight = document.querySelector("#manifesto-right");
let scrollFrame = 0;

function updateScrollAnimations() {
  const scrollY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
  document.documentElement.style.setProperty("--scroll-progress", String(progress));

  // Header contrast detection over warm parchment bands
  if (siteHeader) {
    siteHeader.classList.toggle("is-scrolled", scrollY > 36);
    const headerMid = (siteHeader.offsetHeight || 68) * 0.55;
    const overLight = lightSections.some((sec) => {
      const r = sec.getBoundingClientRect();
      return r.top <= headerMid && r.bottom > headerMid;
    });
    siteHeader.classList.toggle("on-light", overLight);
  }

  // Fallback manifesto glide if GSAP ScrollTrigger is unavailable
  if ((!window.gsap || !window.ScrollTrigger) && manifestoSection && manifestoLeft && manifestoRight && !prefersReducedMotion) {
    const r = manifestoSection.getBoundingClientRect();
    const vh = window.innerHeight;
    if (r.top < vh && r.bottom > 0) {
      const span = (vh - r.top) / (vh + r.height);
      const shift = (span - 0.5) * 90;
      manifestoLeft.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
      manifestoRight.style.transform = `translate3d(${(-shift).toFixed(1)}px, 0, 0)`;
    }
  }

  scrollFrame = 0;
}

window.addEventListener(
  "scroll",
  () => {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollAnimations);
  },
  { passive: true },
);
updateScrollAnimations();

// 2B. Casa Momo Exact GSAP + ScrollTrigger Pinned 3D Scroll Choreography
if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
  window.gsap.registerPlugin(window.ScrollTrigger);

  const portalReveal = document.querySelector("#hero-portal-reveal");
  const portalOverlay = document.querySelector("#portal-overlay");

  // Initial states matching Screenshot 1 (centered composition)
  window.gsap.set("#artifact-chair", { opacity: 0, scale: 1.55, x: -130, yPercent: -78 });
  window.gsap.set("#artifact-cushion", { scale: 1, x: 0, yPercent: 12, rotation: -8 });
  window.gsap.set("#artifact-vase", { scale: 1, x: 0, yPercent: -82 });
  window.gsap.set("#artifact-lamp", { scale: 1.12, x: 0, yPercent: -10 });
  window.gsap.set("#hero-word-right", { clipPath: "inset(0% 0% 0% 0%)" });
  window.gsap.set("#hero-portal-reveal", { scale: 0.14, opacity: 0, borderRadius: "520px 520px 14px 14px" });
  window.gsap.set("#portal-overlay", { opacity: 0 });

  const heroTl = window.gsap.timeline({
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "+=2350",
      scrub: 1.05,
      pin: "#hero-viewport",
      anticipatePin: 1,
      onUpdate: (self) => {
        if (portalReveal) {
          portalReveal.classList.toggle("is-interactive", self.progress > 0.72);
        }
      },
    },
  });

  // Phase 1 (0.0 -> 0.45): Exact mid-scroll composition from Screenshot 2
  heroTl
    .to("#hero-eyebrow", { opacity: 0, y: -16, duration: 0.18, ease: "power1.out" }, 0)
    .to("#hero-arch-sketch", { scale: 0.58, opacity: 0.04, duration: 0.45, ease: "power2.out" }, 0)
    .to(
      "#artifact-chair",
      { opacity: 1, scale: 1.0, x: 0, yPercent: -68, duration: 0.42, ease: "power2.out" },
      0,
    )
    .to(
      "#artifact-cushion",
      { scale: 0.62, x: 26, yPercent: 12, rotation: -3, duration: 0.45, ease: "power1.inOut" },
      0,
    )
    .to(
      "#artifact-vase",
      { scale: 0.64, x: -24, yPercent: -72, duration: 0.45, ease: "power1.inOut" },
      0,
    )
    .to(
      "#artifact-lamp",
      { scale: 0.72, x: -64, yPercent: -6, duration: 0.45, ease: "power1.inOut" },
      0,
    )
    .to("#hero-word-left", { scale: 0.96, x: 10, duration: 0.45, ease: "power1.inOut" }, 0)
    .to(
      "#hero-word-right",
      { clipPath: "inset(0% 0% 42% 0%)", duration: 0.45, ease: "none" },
      0,
    )

    // Phase 2 (0.45 -> 0.76): Cluster recedes into 3D vanishing point + complete bottom-up slice
    .to(
      "#hero-word-right",
      { clipPath: "inset(0% 0% 100% 0%)", duration: 0.25, ease: "power1.in" },
      0.45,
    )
    .to(
      "#hero-word-left",
      { opacity: 0, x: -45, scale: 0.88, duration: 0.28, ease: "power2.in" },
      0.48,
    )
    .to(
      "#artifact-chair",
      { opacity: 0, x: -165, yPercent: -98, scale: 1.18, duration: 0.3, ease: "power2.in" },
      0.48,
    )
    .to(
      ["#artifact-cushion", "#artifact-vase", "#artifact-lamp"],
      { scale: 0.28, opacity: 0, duration: 0.3, ease: "power2.in" },
      0.46,
    )
    .to("#hero-bottom-bar", { opacity: 0, y: 12, duration: 0.2, ease: "power1.in" }, 0.55)

    // Phase 3 (0.62 -> 1.0): Courtyard Arch Portal expands & fluted louvers part open
    .to(
      "#hero-portal-reveal",
      {
        scale: 1,
        opacity: 1,
        borderRadius: "14px 14px 14px 14px",
        duration: 0.38,
        ease: "power2.out",
      },
      0.62,
    )
    .to(
      "#portal-flutes span",
      {
        scaleX: 0,
        opacity: 0,
        stagger: { amount: 0.22, from: "center" },
        duration: 0.28,
        ease: "power2.inOut",
      },
      0.68,
    )
    .to(portalOverlay, { opacity: 1, y: 0, duration: 0.18, ease: "power1.out" }, 0.82);

  // Smooth opposing horizontal glide for Manifesto
  if (manifestoSection && manifestoLeft && manifestoRight) {
    window.gsap.fromTo(
      manifestoLeft,
      { x: -55 },
      {
        x: 55,
        ease: "none",
        scrollTrigger: { trigger: "#manifesto", start: "top bottom", end: "bottom top", scrub: 1 },
      },
    );
    window.gsap.fromTo(
      manifestoRight,
      { x: 55 },
      {
        x: -55,
        ease: "none",
        scrollTrigger: { trigger: "#manifesto", start: "top bottom", end: "bottom top", scrub: 1 },
      },
    );
  }
} else if (prefersReducedMotion) {
  // Show portal right away if reduced motion is enabled
  const portalReveal = document.querySelector("#hero-portal-reveal");
  const portalOverlay = document.querySelector("#portal-overlay");
  if (portalReveal) {
    portalReveal.style.opacity = "1";
    portalReveal.style.transform = "translate(-50%, -50%) scale(1)";
    portalReveal.style.borderRadius = "14px";
    portalReveal.classList.add("is-interactive");
  }
  if (portalOverlay) portalOverlay.style.opacity = "1";
}

// 3. Atmosphere Toggle (Dusk Olive-Obsidian vs Morning Light)
const atmosphereBtn = document.querySelector("#atmosphere-toggle");
const atmoLabel = document.querySelector("#atmo-label");
atmosphereBtn?.addEventListener("click", () => {
  const isDay = document.body.classList.toggle("is-daylight");
  atmosphereBtn.setAttribute("aria-pressed", String(isDay));
  if (atmoLabel) atmoLabel.textContent = isDay ? "Daylight" : "Dusk";
});

// 4. Mobile / Editorial Menu Drawer
const menuToggle = document.querySelector(".menu-toggle");
const siteMenu = document.querySelector("#site-menu");
const menuPreviewImg = document.querySelector("#menu-preview-img");

function setMenuOpen(isOpen) {
  if (!menuToggle || !siteMenu) return;
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  siteMenu.setAttribute("aria-hidden", String(!isOpen));
  siteMenu.inert = !isOpen;
  siteMenu.classList.toggle("is-open", isOpen);
  siteHeader?.classList.toggle("menu-active", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
  if (isOpen) siteMenu.querySelector("a")?.focus();
  else menuToggle.focus();
}

menuToggle?.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

siteMenu?.querySelectorAll(".site-menu-links a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
  const preview = link.dataset.preview;
  if (preview && menuPreviewImg) {
    link.addEventListener("mouseenter", () => {
      menuPreviewImg.src = preview;
    });
  }
});

// 5. Subtle 3D Pointer Tilt on Hero Stage (layered safely without overriding GSAP ScrollTrigger artifact transforms)
const heroSection = document.querySelector("#hero-viewport");
const heroStage = document.querySelector("#hero-stage-center");

if (heroSection && heroStage && !prefersReducedMotion) {
  const quickX = window.gsap ? window.gsap.quickTo(heroStage, "x", { duration: 0.6, ease: "power2.out" }) : null;
  const quickY = window.gsap ? window.gsap.quickTo(heroStage, "y", { duration: 0.6, ease: "power2.out" }) : null;

  heroSection.addEventListener("pointermove", (event) => {
    const rect = heroSection.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    if (quickX && quickY) {
      quickX(nx * 18);
      quickY(ny * 12);
    } else {
      heroStage.style.transform = `translate3d(${(nx * 18).toFixed(1)}px, ${(ny * 12).toFixed(1)}px, 0)`;
    }
  });

  heroSection.addEventListener("pointerleave", () => {
    if (quickX && quickY) {
      quickX(0);
      quickY(0);
    } else {
      heroStage.style.transform = "translate3d(0, 0, 0)";
    }
  });
}

// 6. Louvered Portal Switcher (3 Full-Resolution Built Views)
const PORTAL_PLATES = {
  residence: {
    type: "image",
    src: "assets/hasti-residence.jpg",
    alt: "Completed private bedroom suite by Hasti Parikh featuring fluted cove-lit wall and oak headboard",
    kicker: "BUILT STUDY 01 · PRIVATE SUITE",
    caption: "Fluted plaster, warm oak, and cove-lit quiet.",
  },
  aisle: {
    type: "image",
    src: "assets/hasti-retail-aisle.jpg",
    alt: "Symmetrical perspective down the heritage spice retail store with sage arched shelving and linear track lighting",
    kicker: "BUILT STUDY 02 · HERITAGE SPICE ATELIER",
    caption: "Sage-olive arched shelving bays & linear track lighting.",
  },
  counter: {
    type: "image",
    src: "assets/hasti-retail-counter.jpg",
    alt: "Custom CNC-embossed cream counter facade reading Har Rasoi ki Pehli Pasand Since 1976",
    kicker: "BUILT STUDY 03 · CARVED BAS-RELIEF",
    caption: "Sculpted culinary relief across a curved oak-and-cream counter.",
  },
};

const portalImg = document.querySelector("#portal-img");
const portalVideo = document.querySelector("#portal-video");
const portalKicker = document.querySelector("#portal-kicker");
const portalCaption = document.querySelector("#portal-caption");
const portalBtns = [...document.querySelectorAll(".portal-btn")];

if (portalVideo) portalVideo.playbackRate = 0.78;
document.querySelectorAll(".project-video").forEach((vid) => {
  vid.playbackRate = 0.75;
});

portalBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const data = PORTAL_PLATES[btn.dataset.portal];
    if (!data || !portalImg) return;
    portalBtns.forEach((b) => b.classList.toggle("is-active", b === btn));

    if (data.type === "video" && portalVideo) {
      portalImg.hidden = true;
      portalVideo.hidden = false;
      portalVideo.playbackRate = 0.78;
      portalVideo.play().catch(() => {});
    } else {
      if (portalVideo) {
        portalVideo.pause();
        portalVideo.hidden = true;
      }
      portalImg.hidden = false;
      portalImg.style.opacity = "0.25";
      window.setTimeout(() => {
        portalImg.src = data.src;
        portalImg.alt = data.alt;
        portalImg.style.opacity = "1";
      }, 150);
    }
    if (portalKicker) portalKicker.textContent = data.kicker;
    if (portalCaption) portalCaption.textContent = data.caption;
  });
});

// 7. Moodboard Pinning System (Hero Artifacts + Materials + Dossiers -> Brief Composer)
const pinnedMaterials = new Set();
const heroPinnedCount = document.querySelector("#hero-pinned-count");
const briefPinnedWrap = document.querySelector("#brief-pinned-wrap");
const briefPinnedPills = document.querySelector("#brief-pinned-pills");

function syncMoodboardUI() {
  const count = pinnedMaterials.size;
  if (heroPinnedCount) {
    heroPinnedCount.textContent = `${String(count).padStart(2, "0")} PINNED TO MOODBOARD`;
  }
  const whatsappBtn = document.querySelector("#whatsapp-btn");
  if (whatsappBtn) {
    const baseText = pinnedMaterials.size
      ? `Hello Hasti, I would like to discuss a project with itsah.\n\nPinned references:\n- ${[...pinnedMaterials].join("\n- ")}`
      : "Hello Hasti, I would like to discuss a project with itsah.";
    whatsappBtn.href = `https://wa.me/918160114285?text=${encodeURIComponent(baseText)}`;
  }
  if (briefPinnedWrap && briefPinnedPills) {
    briefPinnedWrap.hidden = count === 0;
    briefPinnedPills.innerHTML = [...pinnedMaterials]
      .map(
        (item) =>
          `<button type="button" class="pinned-pill" data-unpin="${item}" title="Remove from brief">${item} ×</button>`,
      )
      .join("");
  }

  document.querySelectorAll(".pin-btn").forEach((btn) => {
    const name = btn.dataset.pinMaterial;
    const isPinned = pinnedMaterials.has(name);
    btn.classList.toggle("is-pinned", isPinned);
    btn.textContent = isPinned ? "Pinned ✓" : "+ Pin";
    btn.closest(".material-card")?.classList.toggle("is-pinned", isPinned);
  });
}

function togglePinMaterial(name) {
  if (!name) return;
  if (pinnedMaterials.has(name)) pinnedMaterials.delete(name);
  else pinnedMaterials.add(name);
  syncMoodboardUI();
}

document.querySelectorAll("[data-pin-material]").forEach((el) => {
  el.addEventListener("click", () => {
    togglePinMaterial(el.dataset.pinMaterial);
  });
});

briefPinnedPills?.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-unpin]");
  if (btn) togglePinMaterial(btn.dataset.unpin);
});

// 8. Interactive Elevation Blueprint Peel & Solar Study
const LIGHT_CAPTIONS = {
  morning: "FIG. 00 · Glide horizontally to peel Elevation Drawing into Built Reality (Morning Cove)",
  golden: "FIG. 00 · Glide horizontally to peel Elevation Drawing into Built Reality (Warm Evening Sconces)",
};
const materialFrame = document.querySelector("#material-photo-frame");
const lightCaption = document.querySelector("#light-caption");
const daylightBtns = [...document.querySelectorAll(".daylight-btn")];
const peelPresetBtns = [...document.querySelectorAll(".peel-preset-btn")];

function setPeelPercent(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  materialFrame?.style.setProperty("--peel", `${clamped.toFixed(1)}%`);
  peelPresetBtns.forEach((btn) => {
    btn.classList.toggle("is-active", Math.abs(Number(btn.dataset.peel) - clamped) < 6);
  });
}

if (materialFrame) {
  materialFrame.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = materialFrame.getBoundingClientRect();
    const pct = ((event.clientX - rect.left) / rect.width) * 100;
    setPeelPercent(pct);
  });
}

peelPresetBtns.forEach((btn) => {
  btn.addEventListener("click", () => setPeelPercent(Number(btn.dataset.peel)));
});

daylightBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.light;
    daylightBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
    if (materialFrame) materialFrame.dataset.light = mode;
    if (lightCaption && LIGHT_CAPTIONS[mode]) lightCaption.textContent = LIGHT_CAPTIONS[mode];
  });
});

// 9. Synced Discipline Feature & Smooth Accordion
const DISCIPLINES = {
  architecture: {
    index: "01",
    eyebrow: "Private Suite Study",
    title: "Residential Interiors",
    desc: "Warm oak joinery, fluted acoustic surfaces, and layered cove lighting composed to hold calm across day and night.",
    tags: "RESIDENCES · LIGHTING · CUSTOM MILLWORK",
    cta: "Start with a conversation",
    scope: "Interiors",
    photo: "assets/hasti-residence.jpg",
    photoAlt: "Completed private bedroom interior with fluted wall, oak headboard, and warm brass sconces",
    photoCaption: "Bookmatched oak & cove-lit fluting.",
    fig: "FIG. 01 · OAK & COVE SUITE",
  },
  interiors: {
    index: "02",
    eyebrow: "Commercial Identity",
    title: "Retail & Hospitality",
    desc: "Brand-anchored environments featuring sage-olive arched display bays, linear track lighting, and welcoming warmth.",
    tags: "RETAIL · SHELVING · LIGHTING",
    cta: "Discuss a commercial space",
    scope: "Hospitality",
    photo: "assets/hasti-retail-aisle.jpg",
    photoAlt: "Symmetrical perspective down the heritage spice retail store with sage arched shelving",
    photoCaption: "Sage arches & linear track lighting.",
    fig: "FIG. 02 · HERITAGE RETAIL AISLE",
  },
  objects: {
    index: "03",
    eyebrow: "Tactile Craft",
    title: "Custom Millwork & Relief",
    desc: "Bespoke CNC-embossed counter fronts, curved corner cabinetry, and stone-topped joinery built with regional craftspeople.",
    tags: "COUNTERS · BAS-RELIEF · JOINERY",
    cta: "Explore a custom detail",
    scope: "Objects",
    photo: "assets/hasti-retail-counter.jpg",
    photoAlt: "Custom CNC-embossed culinary relief on curved cream counter facade",
    photoCaption: "Carved cream bas-relief & warm oak.",
    fig: "FIG. 03 · EMBOSSED COUNTER DETAIL",
  },
};

const disciplineTabs = [...document.querySelectorAll(".discipline-tab")];
const serviceIllustration = document.querySelector("#service-illustration");
const disciplinePhoto = document.querySelector("#discipline-photo");

function setDiscipline(key) {
  const data = DISCIPLINES[key];
  if (!data) return;
  disciplineTabs.forEach((t) => {
    const active = t.dataset.discipline === key;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
  });
  if (serviceIllustration) serviceIllustration.dataset.activeDiscipline = key;
  document.querySelector("#discipline-index").textContent = data.index;
  document.querySelector("#discipline-eyebrow").textContent = data.eyebrow;
  document.querySelector("#discipline-title").textContent = data.title;
  document.querySelector("#discipline-desc").textContent = data.desc;
  document.querySelector("#discipline-tags").textContent = data.tags;
  const cta = document.querySelector("#discipline-cta");
  if (cta) {
    cta.innerHTML = `${data.cta} <span>↗</span>`;
    cta.dataset.prefill = data.scope;
  }
  document.querySelector("#discipline-photo-caption").textContent = data.photoCaption;
  document.querySelector("#discipline-fig").textContent = data.fig;
  if (disciplinePhoto) {
    disciplinePhoto.style.opacity = "0.25";
    window.setTimeout(() => {
      disciplinePhoto.src = data.photo;
      disciplinePhoto.alt = data.photoAlt;
      disciplinePhoto.style.opacity = "1";
    }, 150);
  }
}

disciplineTabs.forEach((tab) => {
  tab.addEventListener("click", () => setDiscipline(tab.dataset.discipline));
});

const serviceItems = [...document.querySelectorAll(".service-item")];
serviceItems.forEach((item) => {
  const trigger = item.querySelector(".service-trigger");
  trigger?.addEventListener("click", () => {
    const willOpen = !item.classList.contains("is-open");
    serviceItems.forEach((other) => {
      other.classList.remove("is-open");
      other.querySelector(".service-trigger")?.setAttribute("aria-expanded", "false");
    });
    if (willOpen) {
      item.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    }
  });
});

// 10. Selected Spaces: Plates / Index List Switcher + Cursor Hover Plate + Filtering
const projectGrid = document.querySelector("#project-grid");
const projectIndexList = document.querySelector("#project-index-list");
const viewBtns = [...document.querySelectorAll(".view-btn")];
const projectSearch = document.querySelector("#project-search");
const projectCards = [...document.querySelectorAll(".project")];
const indexRows = [...document.querySelectorAll(".index-row")];
const filterButtons = [...document.querySelectorAll(".filter-chip")];
const finderStatus = document.querySelector(".finder-status");
let activeProjectFilter = "all";

viewBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.view;
    viewBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
    if (projectGrid && projectIndexList) {
      projectGrid.hidden = mode !== "plates";
      projectIndexList.hidden = mode !== "index";
    }
  });
});

function updateProjectResults() {
  const searchTerm = (projectSearch?.value || "").trim().toLocaleLowerCase();
  let visibleCount = 0;

  const filterItem = (el, countIt) => {
    const matchesCategory = activeProjectFilter === "all" || el.dataset.category === activeProjectFilter;
    const searchableText = `${el.dataset.search || ""} ${el.textContent}`.toLocaleLowerCase();
    const matchesSearch = !searchTerm || searchableText.includes(searchTerm);
    const isVisible = matchesCategory && matchesSearch;
    el.hidden = !isVisible;
    if (countIt && isVisible) visibleCount += 1;
  };

  projectCards.forEach((card) => filterItem(card, true));
  indexRows.forEach((row) => filterItem(row, false));

  if (finderStatus) {
    finderStatus.textContent = visibleCount
      ? `${visibleCount} ${visibleCount === 1 ? "space" : "spaces"} in monograph`
      : "No matching spaces. Try 'travertine' or reset filters.";
  }
}

projectSearch?.addEventListener("input", updateProjectResults);
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeProjectFilter = button.dataset.filter;
    filterButtons.forEach((btn) => {
      const selected = btn === button;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });
    updateProjectResults();
  });
});
updateProjectResults();

// Hover Plate Follower for Index List View
const hoverPlate = document.querySelector("#hover-plate");
const hoverPlateImg = document.querySelector("#hover-plate-img");
if (hoverPlate && hoverPlateImg && !prefersReducedMotion) {
  let plateX = 0;
  let plateY = 0;
  let plateTargetX = 0;
  let plateTargetY = 0;
  let plateVisible = false;

  function tickHoverPlate() {
    if (!plateVisible) return;
    plateX += (plateTargetX - plateX) * 0.18;
    plateY += (plateTargetY - plateY) * 0.18;
    hoverPlate.style.transform = `translate3d(${plateX}px, ${plateY}px, 0) scale(1)`;
    window.requestAnimationFrame(tickHoverPlate);
  }

  indexRows.forEach((row) => {
    row.addEventListener("pointerenter", (e) => {
      const src = row.dataset.img;
      if (src) hoverPlateImg.src = src;
      plateTargetX = e.clientX + 26;
      plateTargetY = e.clientY - 140;
      plateX = plateTargetX;
      plateY = plateTargetY;
      plateVisible = true;
      hoverPlate.classList.add("is-visible");
      window.requestAnimationFrame(tickHoverPlate);
    });
    row.addEventListener("pointermove", (e) => {
      plateTargetX = Math.min(window.innerWidth - 280, e.clientX + 26);
      plateTargetY = Math.max(20, Math.min(window.innerHeight - 340, e.clientY - 140));
    });
    row.addEventListener("pointerleave", () => {
      plateVisible = false;
      hoverPlate.classList.remove("is-visible");
    });
  });
}

// 11. Editorial Project Dossier Modal (Real Built Photo + Video Support)
const PROJECT_DOSSIERS = {
  "oak-suite": {
    kicker: "PROJECT 01 / BUILT RESIDENCE",
    title: "Private Suite — Oak & Fluted Cove",
    lead: "A calm private bedroom anchored by a full-width natural oak headboard and perimeter cove-lit fluted walls.",
    body: "Designed to soften transitions from evening to morning, full-height vertical ribbing catches concealed ceiling light while backlit sheer drapery, floating stone-topped oak nightstands, and ribbed-glass brass sconces warm the slate-grey floor.",
    type: "image",
    img: "assets/hasti-residence.jpg",
    alt: "Completed private bedroom interior by Hasti Parikh with fluted wall paneling, oak headboard, and brass sconces",
    specs: [
      { label: "Typology", value: "Residential Suite" },
      { label: "Lead Architect", value: "Hasti Parikh" },
      { label: "Lighting", value: "Recessed Cove & Brass Sconces" },
      { label: "Status", value: "Built & Completed" },
    ],
    materials: ["Fluted Cream Paneling", "Bookmatched Oak", "White Stone Tops", "Mirror Slate Floor"],
    scope: "Interiors",
    planLabel: "HEADBOARD ELEVATION & COVE DATUM · SCALE 1:50",
    planSvg: `
      <rect x="30" y="22" width="300" height="106" stroke-dasharray="4 4" opacity="0.45"/>
      <rect x="64" y="26" width="232" height="22"/>
      <rect x="115" y="48" width="130" height="68" opacity="0.7"/>
      <rect x="70" y="48" width="38" height="26"/>
      <rect x="252" y="48" width="38" height="26"/>
      <circle cx="89" cy="36" r="4"/>
      <circle cx="271" cy="36" r="4"/>
    `,
  },
  "spice-aisle": {
    kicker: "PROJECT 02 / BUILT RETAIL",
    title: "Heritage Spice Atelier — Central Aisle",
    lead: "A symmetrical retail sanctuary framed in sage-olive arched shelving, linear track lighting, and an arched garden threshold.",
    body: "Designed for clarity and warmth across a deep linear plan, twin banks of illuminated sage bays draw the eye straight toward the sunlit glass entrance while fluted back walls unify the upper elevation.",
    type: "image",
    img: "assets/hasti-retail-aisle.jpg",
    alt: "Symmetrical perspective down the heritage spice retail store with sage arched shelving and linear track lighting",
    specs: [
      { label: "Typology", value: "Boutique Retail" },
      { label: "Lead Architect", value: "Hasti Parikh" },
      { label: "Feature Wall", value: "Sage Arched Display Bays" },
      { label: "Status", value: "Built & Operating" },
    ],
    materials: ["Sage-Olive Lacquer", "Warm LED Shelf Channels", "Linear Ceiling Tracks", "Matte Stone Tile"],
    scope: "Hospitality",
    planLabel: "RETAIL AISLE & DISPLAY ELEVATION · SCALE 1:100",
    planSvg: `
      <rect x="34" y="22" width="292" height="106"/>
      <rect x="52" y="28" width="256" height="16" opacity="0.7"/>
      <rect x="92" y="64" width="142" height="28"/>
      <path d="M254 88v24a12 12 0 0 0 24 0V88z" opacity="0.75"/>
    `,
  },
  "relief-counter": {
    kicker: "PROJECT 03 / CARVED RELIEF",
    title: "Bas-Relief Counter — Since 1976",
    lead: "Custom CNC-carved culinary iconography wrapping a curved cream-and-oak checkout monolith.",
    body: "Mortar, pestle, star anise, and spice vessels are sculpted directly into the matte cream counter panel alongside matte black dimensional lettering, pairing craft heritage with clean architectural joinery.",
    type: "image",
    img: "assets/hasti-retail-counter.jpg",
    alt: "Custom CNC-embossed cream counter facade reading Har Rasoi ki Pehli Pasand Since 1976",
    specs: [
      { label: "Typology", value: "Bespoke Counter & Relief" },
      { label: "Parent Project", value: "Heritage Spice Atelier" },
      { label: "Technique", value: "CNC Bas-Relief & Radius Curve" },
      { label: "Status", value: "Built Detail" },
    ],
    materials: ["Sculpted Cream Laminate", "Curved Oak Carcass", "Dimensional Lettering", "Sage Niche Backdrop"],
    scope: "Objects",
    planLabel: "CURVED COUNTER RADIUS STUDY · SCALE 1:25",
    planSvg: `
      <path d="M80 120V46a34 34 0 0 1 34-34h166v108z"/>
      <rect x="122" y="34" width="136" height="62" stroke-dasharray="4 4" opacity="0.6"/>
      <circle cx="190" cy="65" r="14"/>
    `,
  },
  "spice-film": {
    kicker: "PROJECT 04 / WALKTHROUGH FILM",
    title: "Atelier Walkthrough — Living Film",
    lead: "A real-time glimpse moving past the central island display, illuminated sage arches, and carved counter.",
    body: "Captured on site inside the completed retail space, showing how warm shelf lighting, matte porcelain tiles, and tactile wood surfaces come together in motion.",
    type: "video",
    video: "assets/hasti-retail.mp4",
    poster: "assets/hasti-retail-aisle.jpg",
    alt: "Walkthrough film of heritage spice retail store with sage arched shelving and carved counter",
    specs: [
      { label: "Typology", value: "Retail Walkthrough" },
      { label: "Lead Architect", value: "Hasti Parikh" },
      { label: "Lighting", value: "Linear Track + Shelf Cove" },
      { label: "Status", value: "On-Site Capture" },
    ],
    materials: ["Sage-Olive Lacquer", "Warm LED Strips", "Carved Cream Front", "Matte Stone Tile"],
    scope: "Hospitality",
    planLabel: "WALKTHROUGH CAMERA AXIS · SCALE 1:100",
    planSvg: `
      <rect x="34" y="22" width="292" height="106"/>
      <line x1="70" y1="95" x2="275" y2="48" stroke-dasharray="5 4" opacity="0.7"/>
      <circle cx="70" cy="95" r="6"/>
    `,
  },
};

const DOSSIER_ORDER = Object.keys(PROJECT_DOSSIERS);
const dossierModal = document.querySelector("#dossier-modal");
let activeDossierKey = null;
let lastFocusedElement = null;

function renderDossier(key) {
  const data = PROJECT_DOSSIERS[key];
  if (!data) return;
  activeDossierKey = key;

  document.querySelector("#dossier-kicker").textContent = data.kicker;
  document.querySelector("#dossier-title").textContent = data.title;
  document.querySelector("#dossier-lead").textContent = data.lead;
  document.querySelector("#dossier-body").textContent = data.body;

  const img = document.querySelector("#dossier-img");
  const vid = document.querySelector("#dossier-video");
  if (data.type === "video" && vid) {
    img.hidden = true;
    vid.hidden = false;
    vid.src = data.video;
    vid.poster = data.poster || "";
    vid.playbackRate = 0.78;
    vid.play().catch(() => {});
  } else {
    if (vid) {
      vid.pause();
      vid.hidden = true;
    }
    img.hidden = false;
    img.src = data.img;
    img.alt = data.alt;
  }

  document.querySelector("#dossier-plan-label").textContent = data.planLabel;
  document.querySelector("#dossier-plan-svg").innerHTML = data.planSvg;

  document.querySelector("#dossier-specs").innerHTML = data.specs
    .map((s) => `<div><dt>${s.label}</dt><dd>${s.value}</dd></div>`)
    .join("");

  document.querySelector("#dossier-materials").innerHTML = data.materials
    .map((m) => `<span>${m}</span>`)
    .join("");
}

function openDossier(key, triggerEl) {
  if (!dossierModal || !PROJECT_DOSSIERS[key]) return;
  lastFocusedElement = triggerEl || document.activeElement;
  renderDossier(key);
  dossierModal.hidden = false;
  document.body.classList.add("modal-open");
  window.requestAnimationFrame(() => {
    dossierModal.classList.add("is-open");
    if (window.gsap && !prefersReducedMotion) {
      window.gsap.fromTo(
        ".dossier-photo-wrap",
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.78, ease: "expo.inOut" },
      );
      window.gsap.fromTo(
        ".dossier-photo-wrap img, .dossier-photo-wrap video",
        { scale: 1.16 },
        { scale: 1, duration: 1.05, ease: "power3.out" },
      );
      window.gsap.fromTo(
        ".dossier-details > *",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.055, ease: "power3.out", delay: 0.14 },
      );
    }
    document.querySelector("#dossier-close")?.focus();
  });
}

function closeDossier() {
  if (!dossierModal || dossierModal.hidden) return;
  document.querySelector("#dossier-video")?.pause();
  dossierModal.classList.remove("is-open");
  document.body.classList.remove("modal-open");
  window.setTimeout(() => {
    dossierModal.hidden = true;
    lastFocusedElement?.focus();
  }, prefersReducedMotion ? 10 : 240);
}

function stepDossier(delta) {
  if (!activeDossierKey) return;
  const idx = DOSSIER_ORDER.indexOf(activeDossierKey);
  const nextIdx = (idx + delta + DOSSIER_ORDER.length) % DOSSIER_ORDER.length;
  renderDossier(DOSSIER_ORDER[nextIdx]);
}

document.querySelectorAll("[data-open-project]").forEach((btn) => {
  btn.addEventListener("click", () => openDossier(btn.dataset.openProject, btn));
});

document.querySelector("#dossier-close")?.addEventListener("click", closeDossier);
document.querySelector("#dossier-prev")?.addEventListener("click", () => stepDossier(-1));
document.querySelector("#dossier-next")?.addEventListener("click", () => stepDossier(1));
dossierModal?.addEventListener("click", (event) => {
  if (event.target === dossierModal) closeDossier();
});

document.querySelector("#dossier-inquire")?.addEventListener("click", () => {
  const data = PROJECT_DOSSIERS[activeDossierKey];
  closeDossier();
  if (data) {
    pinnedMaterials.add(`Ref: ${data.title}`);
    syncMoodboardUI();
  }
  document.querySelector("#contact")?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (siteMenu?.classList.contains("is-open")) setMenuOpen(false);
    if (dossierModal && !dossierModal.hidden) closeDossier();
  }
  if (dossierModal && !dossierModal.hidden) {
    if (event.key === "ArrowLeft") stepDossier(-1);
    if (event.key === "ArrowRight") stepDossier(1);
  }
});

// 12. WhatsApp Direct Link (updated automatically with pinned moodboard items in syncMoodboardUI)

// 13. Scroll Reveal & Interpolated Crosshair Cursor
const revealElements = document.querySelectorAll(
  [
    ".intro .section-kicker > span",
    ".intro-grid h2",
    ".intro-copy > *",
    ".material-study",
    ".services .section-kicker > span",
    ".services-heading > *",
    ".service-feature",
    ".service-item",
    ".work-heading .section-kicker > span",
    ".work-title-row > *",
    ".project-finder > *",
    ...(window.gsap ? [] : [".project-image"]),
    ".project-meta > *",
    ".manifesto .section-kicker > span",
    ".manifesto-bottom > *",
    ".contact .section-kicker > span",
    ".contact h2",
    ".contact-direct",
    ".site-footer > *",
  ].join(", "),
);

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js-ready");
  revealElements.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty("--text-delay", `${(index % 4) * 50}ms`);
    const bounds = element.getBoundingClientRect();
    if (bounds.top < window.innerHeight && bounds.bottom > 0) {
      element.classList.add("is-visible");
    }
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -25px 0px" },
  );

  revealElements.forEach((element) => revealObserver.observe(element));
}

const cursor = document.querySelector(".custom-cursor");
const finePointer = window.matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
);

if (cursor && finePointer.matches) {
  document.body.classList.add("has-custom-cursor");
  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let animating = false;

  function renderCursor() {
    currentX += (targetX - currentX) * 0.24;
    currentY += (targetY - currentY) * 0.24;
    cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
      window.requestAnimationFrame(renderCursor);
    } else {
      animating = false;
    }
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      cursor.classList.add("is-active");
      const overProject = event.target.closest(".project-image, .material-photo-frame, .hero-artifact");
      cursor.classList.toggle("is-view", Boolean(overProject));
      if (!animating) {
        animating = true;
        window.requestAnimationFrame(renderCursor);
      }
    },
    { passive: true },
  );

  document.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) cursor.classList.remove("is-active");
  });
}

// 14. WebGL2 Minimal Architectural Matter Fluid (#manifesto)
(function initArchitecturalFlood() {
  const section = document.querySelector("#manifesto");
  const host = document.querySelector("#arch-flood-host");
  const canvasEl = document.querySelector("#arch-flood-canvas");
  const modeBtn = document.querySelector("#flood-mode-btn");
  const modeLabel = document.querySelector("#flood-mode-label");
  if (!section || !host || !canvasEl) return;

  const gl = canvasEl.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return;

  const O = `stroke="#171712" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"`;
  const T = `stroke="#171712" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`;
  const ARCH_ART = {
    arch: `<path d="M22 86V46a28 28 0 0 1 56 0v40z" fill="#e9e2d0" ${O}/><path d="M35 86V48a15 15 0 0 1 30 0v38z" fill="#171712" opacity=".12"/><path d="M35 86V48a15 15 0 0 1 30 0v38" fill="none" ${T}/>`,
    courtyard: `<rect x="16" y="16" width="68" height="68" fill="#efe9da" ${O}/><rect x="33" y="33" width="34" height="34" fill="#2d558f" opacity=".22"/><rect x="33" y="33" width="34" height="34" fill="none" ${T}/><line x1="16" y1="50" x2="33" y2="50" ${T}/><line x1="67" y1="50" x2="84" y2="50" ${T}/>`,
    gable: `<path d="M16 82V46L50 18l34 28v36z" fill="#e6decb" ${O}/><rect x="41" y="54" width="18" height="28" fill="#c7bda6" ${T}/><line x1="50" y1="18" x2="50" y2="42" ${T}/>`,
    stair: `<rect x="16" y="20" width="68" height="60" fill="#f2ecde" ${O}/><path d="M26 70h12V58h12V46h12V34h12" fill="none" ${O}/><line x1="26" y1="32" x2="56" y2="32" stroke="#b07358" stroke-width="1.6" stroke-dasharray="3 3"/>`,
    column: `<rect x="28" y="16" width="44" height="8" fill="#dfd7c4" ${O}/><rect x="34" y="24" width="32" height="52" fill="#ede6d5" ${O}/><line x1="42" y1="24" x2="42" y2="76" ${T}/><line x1="50" y1="24" x2="50" y2="76" ${T}/><line x1="58" y1="24" x2="58" y2="76" ${T}/><rect x="26" y="76" width="48" height="8" fill="#dfd7c4" ${O}/>`,
    cantilever: `<rect x="14" y="32" width="72" height="18" fill="#d8cfba" ${O}/><rect x="44" y="50" width="26" height="32" fill="#ebe4d2" ${O}/><line x1="14" y1="41" x2="86" y2="41" ${T}/>`,
    oculus: `<rect x="18" y="18" width="64" height="64" fill="#eae3d1" ${O}/><circle cx="50" cy="50" r="19" fill="#13160b" opacity=".12"/><circle cx="50" cy="50" r="19" fill="none" ${O}/><line x1="36" y1="36" x2="64" y2="64" stroke="#b07358" stroke-width="1.5" stroke-dasharray="3 3"/>`,
    louvre: `<rect x="20" y="16" width="60" height="68" fill="#efe9da" ${O}/>${[28, 39, 50, 61, 72].map((y) => `<line x1="26" y1="${y}" x2="74" y2="${y}" ${T}/>`).join("")}`,
    compass: `<circle cx="50" cy="50" r="32" fill="#f3ede0" ${O}/><line x1="50" y1="12" x2="50" y2="88" ${T}/><line x1="12" y1="50" x2="88" y2="50" ${T}/><polygon points="50,24 56,50 50,45 44,50" fill="#171712"/>`,
    plinth: `<polygon points="24,34 54,22 78,34 48,46" fill="#f5f0e4" ${O}/><polygon points="24,34 48,46 48,80 24,68" fill="#dfd7c4" ${O}/><polygon points="48,46 78,34 78,68 48,80" fill="#c9bfa9" ${O}/>`,
    vessel: `<path d="M40 24h20l-3 12c9 7 12 20 8 34-2 6-6 12-15 12s-13-6-15-12c-4-14-1-27 8-34z" fill="#c89e7e" ${O}/><ellipse cx="50" cy="24" rx="10" ry="3" fill="#efe8d8" ${T}/>`,
    lamp: `<polygon points="26,50 36,22 64,22 74,50" fill="#e5d7b8" ${O}/><rect x="46" y="50" width="8" height="24" fill="#6d4e34" ${O}/><rect x="34" y="74" width="32" height="8" rx="2" fill="#573d28" ${O}/>`,
  };
  const ARCH_NAMES = Object.keys(ARCH_ART);
  const specimenUrl = (name) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124" width="220" height="220"><defs><filter id="cut" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="edge"/><feFlood flood-color="#f6f1e4"/><feComposite in2="edge" operator="in" result="border"/><feGaussianBlur in="edge" stdDeviation="2.4"/><feOffset dy="2.8" result="blur"/><feFlood flood-color="#13160b" flood-opacity="0.22"/><feComposite in2="blur" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#cut)">${ARCH_ART[name]}</g></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  const VERT = `#version 300 es
  in vec2 aCorner;
  in vec4 aItem;
  in float aScale;
  uniform vec2 uView;
  uniform float uHalf;
  uniform vec2 uGrid;
  out vec2 vP;
  out vec2 vUv;
  flat out float vKind;
  void main() {
    float c = cos(aItem.z), s = sin(aItem.z);
    vec2 p = aCorner * uHalf * aScale;
    p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    vec2 at = aItem.xy + p;
    vP = aCorner;
    vKind = aItem.w;
    float col = mod(aItem.w, uGrid.x);
    float row = floor(aItem.w / uGrid.x);
    vUv = (vec2(col, row) + aCorner * 0.5 + 0.5) / uGrid;
    gl_Position = vec4(at.x / uView.x * 2.0 - 1.0, 1.0 - at.y / uView.y * 2.0, 0.0, 1.0);
  }`;

  const SHAPES_FS = `#version 300 es
  precision highp float;
  in vec2 vP;
  in vec2 vUv;
  flat in float vKind;
  uniform vec3 uColor;
  out vec4 o;
  float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
  float arch(vec2 p) {
    float base = box(p - vec2(0.0, 0.2), vec2(0.46, 0.42));
    float cap = length(p - vec2(0.0, -0.22)) - 0.46;
    return min(base, cap);
  }
  float gable(vec2 p) {
    const float k = 1.7320508;
    p.y += 0.16;
    p.x = abs(p.x) - 0.68;
    p.y = p.y + 0.68 / k;
    if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -1.36, 0.0);
    return -length(p) * sign(p.y);
  }
  void main() {
    float d;
    if (vKind < 0.5) d = arch(vP);
    else if (vKind < 1.5) d = box(vP, vec2(0.32, 0.68)) - 0.02;
    else if (vKind < 2.5) d = gable(vP);
    else d = min(box(vP, vec2(0.72, 0.09)), box(vP, vec2(0.09, 0.72)));
    float a = 1.0 - smoothstep(-fwidth(d), fwidth(d), d);
    o = vec4(uColor, 1.0) * a * 0.28;
  }`;

  const STICKERS_FS = `#version 300 es
  precision highp float;
  in vec2 vP;
  in vec2 vUv;
  flat in float vKind;
  uniform sampler2D uAtlas;
  out vec4 o;
  void main() { o = texture(uAtlas, vUv); }`;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const makeProgram = (fsSrc) => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.bindAttribLocation(p, 0, "aCorner");
    gl.bindAttribLocation(p, 1, "aItem");
    gl.bindAttribLocation(p, 2, "aScale");
    gl.linkProgram(p);
    return p;
  };

  const progStickers = makeProgram(STICKERS_FS);
  const progShapes = makeProgram(SHAPES_FS);
  const uniformsOf = (p) =>
    Object.fromEntries(["uView", "uHalf", "uGrid", "uAtlas", "uColor"].map((k) => [k, gl.getUniformLocation(p, k)]));
  const uStickers = uniformsOf(progStickers);
  const uShapes = uniformsOf(progShapes);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const itemBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, itemBuf);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16);
  gl.vertexAttribDivisor(2, 1);

  let mode = "stickers"; // "stickers" | "shapes"
  const atlas = gl.createTexture();
  const gridCols = Math.ceil(Math.sqrt(ARCH_NAMES.length));
  const gridRows = Math.ceil(ARCH_NAMES.length / gridCols);
  const images = ARCH_NAMES.map((n) => {
    const img = new Image();
    img.src = specimenUrl(n);
    return img;
  });
  let atlasReady = false;

  const paintAtlas = () => {
    const cellPx = Math.max(64, Math.ceil(half * 2 * dpr));
    const c = document.createElement("canvas");
    c.width = cellPx * gridCols;
    c.height = cellPx * gridRows;
    const g = c.getContext("2d");
    images.forEach((img, i) => {
      if (img.complete && img.naturalWidth) {
        g.drawImage(img, (i % gridCols) * cellPx, Math.floor(i / gridCols) * cellPx, cellPx, cellPx);
      }
    });
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    atlasReady = true;
  };

  let W = 0, H = 0, dpr = 1, half = 18, gap = 32, lo = 16, h = 76, rest = 1, n = 0;
  let x, y, vx, vy, xp, yp, ang, spin, kind, crowd, age, leaving, laneOf, bx, by, draw;
  let poured = 0, pouring = false, cols = 1, rows = 1, count, start, sorted, home;
  const nb = new Int32Array(256), nw = new Float32Array(256), nx = new Float32Array(256), ny = new Float32Array(256), nd = new Float32Array(256);

  const STEP = 1 / 120, G = 5200 * STEP * STEP, K = 0.04, KN = 0.12, PULL = 0.6, VISC = 0.12;
  const POUR = 0.7, FRESH = 0.35 / STEP, GROW = 0.6 / STEP, HOLD = 4, LINES = 4, FAN = 0.42, SPOUT_V = 420, LEAVE = 0.2 / STEP;

  const layout = () => {
    const useStickers = mode === "stickers";
    W = host.clientWidth;
    H = host.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvasEl.width = Math.max(1, Math.round(W * dpr));
    canvasEl.height = Math.max(1, Math.round(H * dpr));
    if (useStickers) {
      const sz = Math.max(34, Math.min(W, H) * 0.068);
      half = sz * 0.62;
      gap = sz * 0.86;
      lo = sz * 0.5;
    } else {
      gap = Math.min(26, Math.max(14, Math.min(W, H) * 0.028));
      half = gap * 0.35;
      lo = gap * 0.4;
    }
    h = gap * 2.4;
    rest = 0;
    for (let a = -4; a <= 4; a++)
      for (let b = -4; b <= 4; b++) {
        const q = Math.hypot((a + (b % 2) * 0.5) * gap, b * gap * 0.866) / h;
        if (q > 0 && q < 1) rest += (1 - q) ** 2;
      }
    const fill = useStickers ? 0.19 : 0.24;
    n = Math.min(useStickers ? 240 : 1200, Math.floor((W * H * fill) / (gap * gap * 0.866)));
    cols = Math.ceil(W / h) + 1;
    rows = Math.ceil(H / h) + 1;
    count = new Int32Array(cols * rows);
    start = new Int32Array(cols * rows + 1);
    sorted = new Int32Array(n);
    home = new Int32Array(n);
    x = new Float32Array(n); y = new Float32Array(n);
    vx = new Float32Array(n); vy = new Float32Array(n);
    xp = new Float32Array(n); yp = new Float32Array(n);
    ang = new Float32Array(n); spin = new Float32Array(n);
    kind = new Float32Array(n); crowd = new Float32Array(n);
    age = new Float32Array(n).fill(1e6);
    leaving = new Float32Array(n); laneOf = new Float32Array(n);
    bx = new Float32Array(n); by = new Float32Array(n);
    draw = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) {
      ang[i] = Math.random() * Math.PI * 2;
      const f = i / Math.max(1, n);
      kind[i] = useStickers ? (i * 5) % ARCH_NAMES.length : f < 0.25 ? 3 : f < 0.5 ? 1 : f < 0.75 ? 0 : 2;
    }
    if (prefersReducedMotion) {
      const per = Math.max(1, Math.floor((W - gap * 0.5) / gap));
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / per);
        x[i] = xp[i] = Math.min(W - lo, lo + (i % per) * gap + (row % 2) * gap * 0.5);
        y[i] = yp[i] = H - lo - row * gap * 0.866;
      }
      poured = n;
    } else poured = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, itemBuf);
    gl.bufferData(gl.ARRAY_BUFFER, draw.byteLength, gl.DYNAMIC_DRAW);
    if (useStickers && images.every((im) => im.complete)) paintAtlas();
  };

  const pourSome = () => {
    const each = Math.max(1, Math.round(n / (POUR / STEP)));
    for (let k = 0; k < each && poured < n; k++) {
      const i = poured++;
      x[i] = xp[i] = W / 2 + (Math.random() - 0.5) * gap * 0.3;
      y[i] = yp[i] = H * 0.7 + (Math.random() - 0.5) * gap * 0.3;
      vx[i] = vy[i] = 0;
      age[i] = 0;
    }
  };

  const pointer = { x: -9999, y: -9999, lx: -9999, ly: -9999, on: false };
  let holding = false, held = 0, pace = 0;
  const reach = () => Math.min(W, H) * (0.01 + 0.12 * Math.min(1, pace / 70)) + gap * 0.4;

  const holdPour = () => {
    held++;
    for (let lane = 0; lane < LINES; lane++) {
      const every = Math.max(HOLD, Math.round((LINES / STEP) / Math.max(1, n * 0.25)));
      if ((held + lane * 3) % every) continue;
      let pick = -1, low = -1;
      for (let t = 0; t < 35; t++) {
        const i = (Math.random() * n) | 0;
        if (leaving[i] > 0 || age[i] < GROW) continue;
        if (y[i] > low) { low = y[i]; pick = i; }
      }
      if (pick >= 0) {
        leaving[pick] = LEAVE;
        laneOf[pick] = ((lane - (LINES - 1) / 2) / ((LINES - 1) / 2)) * FAN;
      }
    }
  };

  const step = () => {
    const vmax = 4000 * STEP;
    if (pouring && poured < n) pourSome();
    const m0 = poured;
    for (let i = 0; i < m0; i++) age[i]++;
    if (holding && poured === n) holdPour();
    for (let i = 0; i < m0; i++) {
      if (leaving[i] > 0 && --leaving[i] <= 0) {
        leaving[i] = 0;
        const a = laneOf[i] + (Math.random() - 0.5) * 0.04;
        x[i] = xp[i] = pointer.x; y[i] = yp[i] = pointer.y;
        vx[i] = Math.sin(a) * SPOUT_V * STEP; vy[i] = Math.cos(a) * SPOUT_V * STEP;
        age[i] = 0;
      }
    }
    for (let i = 0; i < m0; i++) {
      const slow = Math.abs(vx[i]) + Math.abs(vy[i]);
      const keep = slow < 0.6 && crowd[i] > rest * 0.85 ? 0.8 : 0.999;
      vx[i] *= keep; vy[i] = vy[i] * keep + G;
      const v = Math.hypot(vx[i], vy[i]);
      if (v > vmax) { vx[i] *= vmax / v; vy[i] *= vmax / v; }
      xp[i] = x[i]; yp[i] = y[i];
      x[i] += vx[i]; y[i] += vy[i];
    }
    count.fill(0);
    for (let i = 0; i < m0; i++) {
      const c = Math.min(cols - 1, Math.max(0, (x[i] / h) | 0)) + Math.min(rows - 1, Math.max(0, (y[i] / h) | 0)) * cols;
      home[i] = c; count[c]++;
    }
    start[0] = 0;
    for (let c = 0; c < cols * rows; c++) start[c + 1] = start[c] + count[c];
    count.fill(0);
    for (let i = 0; i < m0; i++) sorted[start[home[i]] + count[home[i]]++] = i;
    const h2 = h * h, touch = gap * 0.8, scale = 0.5 * h * (13 / gap), cap = gap * 0.2;
    for (let i = 0; i < m0; i++) {
      const cx = home[i] % cols, cy = (home[i] / cols) | 0;
      let rho = 0, rhoN = 0, m = 0;
      for (let yy = cy - 1; yy <= cy + 1; yy++) {
        if (yy < 0 || yy >= rows) continue;
        for (let xx = cx - 1; xx <= cx + 1; xx++) {
          if (xx < 0 || xx >= cols) continue;
          const c = xx + yy * cols;
          for (let a = start[c]; a < start[c + 1]; a++) {
            const j = sorted[a];
            if (j === i) continue;
            const dx = x[j] - x[i], dy = y[j] - y[i], q2 = (dx * dx + dy * dy) / h2;
            if (q2 >= 1 || q2 < 1e-9) continue;
            const q = Math.sqrt(q2), w = 1 - q;
            rho += w * w; rhoN += w * w * w;
            if (m < 256) { const d = q * h; nb[m] = j; nw[m] = w; nx[m] = dx / d; ny[m] = dy / d; nd[m] = d; m++; }
          }
        }
      }
      crowd[i] = rho;
      const P = (rho > rest ? K : K * PULL) * (rho - rest), PN = KN * rhoN;
      let sx = 0, sy = 0;
      for (let k = 0; k < m; k++) {
        const w = nw[k];
        let D = (P * w + PN * w * w) * scale;
        if (nd[k] < touch) D += (touch - nd[k]) * 0.25;
        const j = nb[k], soft = Math.min(age[i], age[j]) / FRESH;
        if (soft < 1) { D *= soft * soft; if (D < 0) D = 0; }
        if (D > cap) D = cap; else if (D < -cap) D = -cap;
        const jy = ny[k] * D;
        x[j] += nx[k] * D;
        y[j] += age[j] < FRESH && jy < 0 ? 0 : jy;
        sx -= nx[k] * D; sy -= ny[k] * D;
      }
      if (age[i] < FRESH && sy < 0) sy = 0;
      const st = Math.hypot(sx, sy);
      if (st > gap * 0.5) { sx *= (gap * 0.5) / st; sy *= (gap * 0.5) / st; }
      x[i] += sx; y[i] += sy;
    }
    const pr = reach(), sxp = pointer.x - pointer.lx, syp = pointer.y - pointer.ly, sl = sxp * sxp + syp * syp;
    for (let i = 0; i < m0; i++) {
      if (pointer.on && !holding && age[i] > FRESH) {
        const t = sl > 0 ? Math.min(1, Math.max(0, ((x[i] - pointer.lx) * sxp + (y[i] - pointer.ly) * syp) / sl)) : 1;
        const px = pointer.lx + sxp * t, py = pointer.ly + syp * t;
        const dx = x[i] - px, dy = y[i] - py, d = Math.hypot(dx, dy) || 1e-3;
        if (d < pr) { x[i] = px + (dx / d) * pr; y[i] = py + (dy / d) * pr; }
      }
      if (x[i] < lo) x[i] = lo; else if (x[i] > W - lo) x[i] = W - lo;
      if (y[i] < lo) y[i] = lo; else if (y[i] > H - lo) y[i] = H - lo;
      vx[i] = x[i] - xp[i]; vy[i] = y[i] - yp[i];
      const sp = Math.hypot(vx[i], vy[i]);
      if (sp > vmax) { vx[i] *= vmax / sp; vy[i] *= vmax / sp; }
      spin[i] += (vx[i] * 0.02 - spin[i]) * 0.1;
      ang[i] += spin[i];
    }
    for (let i = 0; i < m0; i++) {
      const cx = home[i] % cols, cy = (home[i] / cols) | 0;
      let ax = 0, ay = 0, wt = 0;
      for (let yy = cy - 1; yy <= cy + 1; yy++) {
        if (yy < 0 || yy >= rows) continue;
        for (let xx = cx - 1; xx <= cx + 1; xx++) {
          if (xx < 0 || xx >= cols) continue;
          const c = xx + yy * cols;
          for (let a = start[c]; a < start[c + 1]; a++) {
            const j = sorted[a];
            if (j === i) continue;
            const q = Math.hypot(x[j] - x[i], y[j] - y[i]) / h;
            if (q >= 1) continue;
            const w = 1 - q; ax += vx[j] * w; ay += vy[j] * w; wt += w;
          }
        }
      }
      if (wt > 0 && age[i] > FRESH) { bx[i] = vx[i] + (ax / wt - vx[i]) * VISC; by[i] = vy[i] + (ay / wt - vy[i]) * VISC; }
      else { bx[i] = vx[i]; by[i] = vy[i]; }
    }
    for (let i = 0; i < m0; i++) { vx[i] = bx[i]; vy[i] = by[i]; }
  };

  const show = () => {
    const useStickers = mode === "stickers";
    gl.viewport(0, 0, canvasEl.width, canvasEl.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if ((useStickers && !atlasReady) || !poured) return;
    for (let i = 0; i < poured; i++) {
      const t = Math.min(1, age[i] / GROW);
      const grow = 0.5 + 0.5 * t * t * (3 - 2 * t);
      const speed = Math.hypot(vx[i], vy[i]) / STEP;
      const swell = 1 + Math.min(0.65, speed / 2000);
      draw[i * 5] = x[i] * dpr;
      draw[i * 5 + 1] = y[i] * dpr;
      draw[i * 5 + 2] = ang[i];
      draw[i * 5 + 3] = kind[i];
      draw[i * 5 + 4] = grow * swell * (leaving[i] > 0 ? leaving[i] / LEAVE : 1);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const prog = useStickers ? progStickers : progShapes;
    const u = useStickers ? uStickers : uShapes;
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, itemBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, draw, 0, poured * 5);
    if (useStickers) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.uniform1i(u.uAtlas, 0);
    } else {
      gl.uniform3f(u.uColor, 0.09, 0.09, 0.07);
    }
    gl.uniform2f(u.uView, canvasEl.width, canvasEl.height);
    gl.uniform1f(u.uHalf, half * dpr);
    gl.uniform2f(u.uGrid, gridCols, gridRows);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, poured);
  };

  let raf = 0, running = false, visible = false, then = 0, carry = 0, calm = 0, lastMove = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - then) / 1000);
    then = now;
    carry += dt;
    const total = Math.max(1, Math.min(4, Math.round(carry / STEP)));
    pace += (Math.hypot(pointer.x - pointer.lx, pointer.y - pointer.ly) - pace) * 0.35;
    const fromX = pointer.lx, fromY = pointer.ly, toX = pointer.x, toY = pointer.y;
    let steps = 0;
    while (carry >= STEP && steps < 4) {
      pointer.lx = fromX + ((toX - fromX) * steps) / total;
      pointer.ly = fromY + ((toY - fromY) * steps) / total;
      pointer.x = fromX + ((toX - fromX) * (steps + 1)) / total;
      pointer.y = fromY + ((toY - fromY) * (steps + 1)) / total;
      step();
      carry -= STEP;
      steps++;
    }
    if (steps === 4) carry = 0;
    pointer.x = pointer.lx = toX; pointer.y = pointer.ly = toY;
    show();
    let fast = 0;
    for (let i = 0; i < poured; i += 3) fast = Math.max(fast, Math.abs(vx[i]) + Math.abs(vy[i]));
    calm = fast < 0.3 && poured === n ? calm + dt : 0;
    if (!visible || (calm > 1 && now - lastMove > 1500 && !holding)) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    const ready = mode === "shapes" || atlasReady;
    if (running || !visible || !ready) return;
    running = true; calm = 0; then = performance.now();
    raf = requestAnimationFrame(frame);
  };

  section.addEventListener("pointermove", (e) => {
    const b = host.getBoundingClientRect();
    const px = e.clientX - b.left, py = e.clientY - b.top;
    if (!pointer.on) { pointer.lx = px; pointer.ly = py; }
    pointer.x = px; pointer.y = py; pointer.on = true;
    lastMove = performance.now();
    wake();
  });
  section.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a")) return;
    const b = host.getBoundingClientRect();
    pointer.x = pointer.lx = e.clientX - b.left;
    pointer.y = pointer.ly = e.clientY - b.top;
    pointer.on = true;
    if (e.button === 0 || e.pointerType !== "mouse") { holding = true; wake(); }
  });
  section.addEventListener("pointerleave", () => { pointer.on = false; holding = false; });
  window.addEventListener("pointerup", () => { holding = false; });

  modeBtn?.addEventListener("click", () => {
    mode = mode === "stickers" ? "shapes" : "stickers";
    modeBtn.setAttribute("aria-pressed", String(mode === "shapes"));
    if (modeLabel) modeLabel.textContent = mode === "stickers" ? "Paper Specimens" : "Minimal Forms";
    layout();
    pouring = !prefersReducedMotion;
    lastMove = performance.now();
    show();
    wake();
  });

  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible && !pouring && !prefersReducedMotion && (mode === "shapes" || atlasReady)) {
        pouring = true;
        lastMove = performance.now();
      }
      if (visible && !prefersReducedMotion) wake();
      else if (visible) show();
    },
    { threshold: 0.28 },
  );
  io.observe(section);

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      layout();
      if (pouring) poured = prefersReducedMotion ? n : 0;
      show();
      wake();
    }, 150);
  });

  layout();
  show();
  Promise.all(images.map((im) => im.decode().catch(() => undefined))).then(() => {
    paintAtlas();
    show();
    if (visible && !prefersReducedMotion) {
      pouring = true;
      lastMove = performance.now();
      wake();
    }
  });
})();

// 15. Signature Portfolio Animations (Spin-Links, Magnetic Nav, 3D Tilt & Glare Cards)
(function initPortfolioAnimations() {
  // A. Staggered 3D character flip on [data-spin-link] elements
  document.querySelectorAll("[data-spin-link]").forEach((el) => {
    const label = el.textContent.trim();
    el.classList.add("spin-link");
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", label);

    // Split text nodes while preserving arrow icon spans
    const nodes = [...el.childNodes];
    el.innerHTML = "";
    let charIndex = 0;
    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const wordWrap = document.createElement("span");
        wordWrap.className = "spin-link__word";
        wordWrap.setAttribute("aria-hidden", "true");
        for (const ch of node.textContent) {
          const span = document.createElement("span");
          span.className = "spin-link__ch";
          span.style.animationDelay = `${charIndex * 38}ms`;
          span.textContent = ch === " " ? "\u00A0" : ch;
          wordWrap.appendChild(span);
          charIndex += 1;
        }
        el.appendChild(wordWrap);
      } else {
        el.appendChild(node);
      }
    });

    let spinTimer = 0;
    const triggerSpin = () => {
      if (prefersReducedMotion) return;
      el.classList.remove("is-spinning");
      void el.offsetWidth;
      el.classList.add("is-spinning");
      window.clearTimeout(spinTimer);
      spinTimer = window.setTimeout(() => el.classList.remove("is-spinning"), 620 + charIndex * 40);
    };
    el.addEventListener("mouseenter", triggerSpin);
    el.addEventListener("focus", triggerSpin);

    // Magnetic cursor pull on nav-pill & footer links
    if (window.gsap && !prefersReducedMotion && el.closest(".nav-pill, .site-footer")) {
      const qx = window.gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
      const qy = window.gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        qx(((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 5);
        qy(((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 3 - 1);
      });
      el.addEventListener("pointerleave", () => {
        qx(0);
        qy(0);
      });
    }
  });

  if (!window.gsap || prefersReducedMotion) return;

  // B. GSAP ScrollTrigger 3D Staggered Card Entrance (choice-panel wipe + z-depth rise)
  const grid = document.querySelector("#project-grid");
  const cards = [...document.querySelectorAll("#project-grid .project")];

  if (window.ScrollTrigger && cards.length) {
    cards.forEach((card, i) => {
      const media = card.querySelector(".project-image");
      const img = card.querySelector(".project-image img, .project-image video");
      if (!media) return;

      const tl = window.gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: "top 88%",
          once: true,
        },
      });
      tl.fromTo(
        card,
        { autoAlpha: 0, rotationX: 16, z: -120, y: 65, transformOrigin: "50% 100%" },
        { autoAlpha: 1, rotationX: 0, z: 0, y: 0, duration: 1.0, ease: "power3.out", delay: (i % 2) * 0.1 },
        0,
      )
        .fromTo(
          media,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, ease: "expo.inOut", clearProps: "clipPath" },
          0.06,
        );
      if (img) {
        tl.fromTo(img, { scale: 1.24 }, { scale: 1, duration: 1.25, ease: "power3.out" }, 0.06);
      }
    });
  }

  // C. 3D Perspective Tilt + Radial Glare Spotlight + Sibling Dimming on Project Cards
  const panelControllers = cards.map((card) => {
    const panel = card.querySelector(".project-image");
    const img = panel?.querySelector("img, video");
    const glare = panel?.querySelector(".card-glare");
    if (!panel) return null;

    window.gsap.set(panel, { transformPerspective: 900 });
    if (glare) window.gsap.set(glare, { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    const tiltCfg = { duration: 0.55, ease: "power3.out" };
    return {
      card,
      panel,
      img,
      glare,
      rx: window.gsap.quickTo(panel, "rotationX", tiltCfg),
      ry: window.gsap.quickTo(panel, "rotationY", tiltCfg),
      px: img ? window.gsap.quickTo(img, "xPercent", { duration: 0.85, ease: "power3.out" }) : null,
      py: img ? window.gsap.quickTo(img, "yPercent", { duration: 0.85, ease: "power3.out" }) : null,
      gx: glare ? window.gsap.quickTo(glare, "x", { duration: 0.3, ease: "power2.out" }) : null,
      gy: glare ? window.gsap.quickTo(glare, "y", { duration: 0.3, ease: "power2.out" }) : null,
    };
  });

  panelControllers.forEach((ctrl, idx) => {
    if (!ctrl) return;
    ctrl.panel.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      grid?.classList.add("has-hover");

      const r = ctrl.panel.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;

      ctrl.rx(-ny * 9);
      ctrl.ry(nx * 9);
      ctrl.px?.(-nx * 4);
      ctrl.py?.(-ny * 4);
      ctrl.gx?.(e.clientX - r.left);
      ctrl.gy?.(e.clientY - r.top);
      if (ctrl.glare) window.gsap.to(ctrl.glare, { autoAlpha: 1, duration: 0.35, overwrite: "auto" });
      if (ctrl.img) window.gsap.to(ctrl.img, { scale: 1.06, duration: 0.75, ease: "power3.out", overwrite: "auto" });

      panelControllers.forEach((other, j) => {
        if (!other) return;
        if (j === idx) {
          window.gsap.to(other.panel, { scale: 1, filter: "saturate(1) brightness(1)", duration: 0.45, overwrite: "auto" });
        } else {
          window.gsap.to(other.panel, { scale: 0.965, filter: "saturate(0.72) brightness(0.78)", duration: 0.55, overwrite: "auto" });
        }
      });
    });

    ctrl.panel.addEventListener("pointerleave", () => {
      grid?.classList.remove("has-hover");
      ctrl.rx(0);
      ctrl.ry(0);
      ctrl.px?.(0);
      ctrl.py?.(0);
      if (ctrl.glare) window.gsap.to(ctrl.glare, { autoAlpha: 0, duration: 0.35, overwrite: "auto" });
      if (ctrl.img) window.gsap.to(ctrl.img, { scale: 1, duration: 0.7, ease: "power3.out", overwrite: "auto" });
      panelControllers.forEach((other) => {
        if (other) {
          window.gsap.to(other.panel, { scale: 1, filter: "saturate(1) brightness(1)", duration: 0.6, overwrite: "auto", clearProps: "filter" });
        }
      });
    });
  });
})();

// Footer Year & Initial Moodboard Sync
const yearEl = document.querySelector("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
syncMoodboardUI();
