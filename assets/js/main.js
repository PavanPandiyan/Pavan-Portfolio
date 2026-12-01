/**
 * Pavan P — Portfolio Scripts
 * Handles navigation, interactive data-network hero, scroll-driven live animations,
 * skill filters, workflow steppers, and contact utilities.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /**
   * Live toast notification helper
   */
  const toastEl = document.getElementById("liveToast");
  const toastTextEl = document.getElementById("liveToastText");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  /**
   * Header mobile drawer toggle
   */
  const headerToggleBtn = document.querySelector(".header-toggle");
  const headerToggleIcon = headerToggleBtn ? headerToggleBtn.querySelector("i") : null;
  const headerEl = document.querySelector("#header");

  function headerToggle() {
    if (!headerEl || !headerToggleBtn) return;
    const isOpen = headerEl.classList.toggle("header-show");
    headerToggleBtn.setAttribute("aria-expanded", String(isOpen));
    if (headerToggleIcon) {
      headerToggleIcon.classList.toggle("bi-list", !isOpen);
      headerToggleIcon.classList.toggle("bi-x", isOpen);
    }
  }

  if (headerToggleBtn) {
    headerToggleBtn.addEventListener("click", headerToggle);
  }

  document.querySelectorAll("#navmenu a").forEach((link) => {
    link.addEventListener("click", () => {
      if (document.querySelector(".header-show")) {
        headerToggle();
      }
    });
  });

  /**
   * Preloader smooth exit
   */
  const preloader = document.querySelector("#preloader");
  function dismissPreloader() {
    if (!preloader || preloader.dataset.dismissed) return;
    preloader.dataset.dismissed = "true";
    preloader.classList.add("preloader-hidden");
    setTimeout(() => {
      preloader.remove();
    }, 500);
  }

  if (preloader) {
    window.addEventListener("load", () => {
      setTimeout(dismissPreloader, 150);
    });
    // Fallback in case external font/resource load stalls
    setTimeout(dismissPreloader, 1400);
  }

  /**
   * Scroll top button
   */
  const scrollTopBtn = document.querySelector(".scroll-top");

  function toggleScrollTop() {
    if (!scrollTopBtn) return;
    if (window.scrollY > 120) {
      scrollTopBtn.classList.add("active");
    } else {
      scrollTopBtn.classList.remove("active");
    }
  }

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /**
   * Initialize AOS (Animate On Scroll)
   */
  function aosInit() {
    if (typeof AOS === "undefined") return;
    AOS.init({
      duration: 650,
      easing: "ease-out-cubic",
      once: true,
      mirror: false,
      disable: prefersReducedMotion
    });
  }
  window.addEventListener("load", aosInit);

  /**
   * Initialize Typed.js
   */
  const selectTyped = document.querySelector(".typed");
  if (selectTyped && typeof Typed !== "undefined") {
    const typedStrings = selectTyped.getAttribute("data-typed-items").split(",");
    if (prefersReducedMotion) {
      selectTyped.textContent = typedStrings[0];
    } else {
      new Typed(".typed", {
        strings: typedStrings,
        loop: true,
        typeSpeed: 75,
        backSpeed: 40,
        backDelay: 1900,
        smartBackspace: true
      });
    }
  }

  /**
   * Time-based greeting
   */
  const greetingEl = document.querySelector(".greeting");
  if (greetingEl) {
    const hour = new Date().getHours();
    let greeting = "Hello";
    if (hour < 12) greeting = "Good Morning";
    else if (hour < 17) greeting = "Good Afternoon";
    else greeting = "Good Evening";
    greetingEl.textContent = greeting;
  }

  /**
   * Live age calculator (DOB: Dec 12, 2002)
   */
  const ageEl = document.querySelector(".live-age");
  if (ageEl) {
    const birthDate = new Date(2002, 11, 12);
    const now = new Date();
    let years = now.getFullYear() - birthDate.getFullYear();
    const monthDiff = now.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
      years--;
    }
    ageEl.textContent = String(years);
  }

  /**
   * Hash URL scroll adjustment on load
   */
  window.addEventListener("load", () => {
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        setTimeout(() => {
          const marginTop = parseInt(getComputedStyle(target).scrollMarginTop, 10) || 0;
          window.scrollTo({
            top: target.offsetTop - marginTop,
            behavior: prefersReducedMotion ? "auto" : "smooth"
          });
        }, 120);
      }
    }
  });

  /**
   * Navmenu Scrollspy
   */
  const navmenulinks = document.querySelectorAll(".navmenu a");
  function navmenuScrollspy() {
    const position = window.scrollY + window.innerHeight * 0.35;
    navmenulinks.forEach((link) => {
      if (!link.hash) return;
      const section = document.querySelector(link.hash);
      if (!section) return;
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (position >= top && position < bottom) {
        document.querySelectorAll(".navmenu a.active").forEach((el) => el.classList.remove("active"));
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  /**
   * Unified rAF scroll handler: progress bar, hero parallax, timeline rail fill,
   * watermark parallax, scroll-top & scrollspy.
   */
  const progressBar = document.querySelector(".scroll-progress");
  const heroSection = document.querySelector("#hero");
  const heroImg = document.querySelector("#hero .hero-bg-img");
  const timelines = document.querySelectorAll(".resume-timeline");
  const sectionTitles = document.querySelectorAll(".section-title h2");
  let scrollRafPending = false;

  function updateOnScroll() {
    scrollRafPending = false;
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    // 1. Top scroll progress bar
    if (progressBar) {
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }

    // 2. Hero subtle GPU parallax
    if (heroSection && heroImg && !prefersReducedMotion) {
      const rect = heroSection.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const progress = Math.max(0, -rect.top / rect.height);
        heroImg.style.transform = `translate3d(0, ${progress * 52}px, 0) scale(1.03)`;
      }
    }

    // 3. Resume scroll-drawn vertical timeline rail
    if (timelines.length) {
      const triggerY = window.innerHeight * 0.72;
      timelines.forEach((tl) => {
        const fill = tl.querySelector(".timeline-rail-fill");
        if (!fill) return;
        const rect = tl.getBoundingClientRect();
        const raw = (triggerY - rect.top) / Math.max(1, rect.height);
        const clamped = Math.max(0, Math.min(1, raw));
        fill.style.height = `${clamped * 100}%`;
      });
    }

    // 4. Watermark number subtle vertical drift
    if (!prefersReducedMotion) {
      sectionTitles.forEach((h2) => {
        const rect = h2.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const centerOffset = (rect.top - window.innerHeight * 0.5) / window.innerHeight;
          h2.style.setProperty("--watermark-y", `${(centerOffset * -18).toFixed(1)}px`);
        }
      });
    }

    toggleScrollTop();
    navmenuScrollspy();
  }

  function requestScrollTick() {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(updateOnScroll);
    }
  }

  window.addEventListener("scroll", requestScrollTick, { passive: true });
  window.addEventListener("load", updateOnScroll);
  updateOnScroll();

  /**
   * Interactive Live Data-Network Hero Canvas
   */
  const canvas = document.getElementById("particle-canvas");
  if (canvas && heroSection) {
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let particles = [];
    let pulses = [];
    let animId = null;
    let pointer = { x: null, y: null, active: false };

    const PARTICLE_COUNT = window.innerWidth < 768 ? 36 : 64;
    const CONNECTION_DIST = 135;
    const POINTER_DIST = 175;

    function resizeCanvas() {
      width = heroSection.offsetWidth;
      height = heroSection.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    class DataNode {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.36;
        this.vy = (Math.random() - 0.5) * 0.36;
        this.baseRadius = Math.random() * 1.9 + 1.1;
        this.phase = Math.random() * Math.PI * 2;
        this.alpha = Math.random() * 0.35 + 0.16;
      }
      update(time) {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        if (pointer.active && pointer.x !== null) {
          const dx = this.x - pointer.x;
          const dy = this.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 110) {
            const push = (110 - dist) / 110;
            this.x += (dx / dist) * push * 0.7;
            this.y += (dy / dist) * push * 0.7;
          }
        }

        this.currentRadius = this.baseRadius + Math.sin(time * 0.0025 + this.phase) * 0.55;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(0.6, this.currentRadius), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(20, 20, 20, ${this.alpha})`;
        ctx.fill();
      }
    }

    function initParticles() {
      particles = Array.from({ length: PARTICLE_COUNT }, () => new DataNode());
      pulses = [];
    }

    function spawnPulse(a, b) {
      if (pulses.length >= 10) return;
      pulses.push({ a, b, t: 0, speed: 0.014 + Math.random() * 0.012 });
    }

    function drawFrame(time) {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        particles[i].update(time);
        particles[i].draw();
      }

      // Draw edges and occasionally emit traveling data pulses
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST) * 0.16;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(20, 20, 20, ${alpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();

            if (Math.random() < 0.00055 && !prefersReducedMotion) {
              spawnPulse(particles[i], particles[j]);
            }
          }
        }

        // Pointer constellation links
        if (pointer.active && pointer.x !== null) {
          const dx = particles[i].x - pointer.x;
          const dy = particles[i].y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < POINTER_DIST) {
            const alpha = (1 - dist / POINTER_DIST) * 0.28;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(20, 20, 20, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // Update & draw traveling data signal pulses
      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k];
        p.t += p.speed;
        if (p.t >= 1) {
          pulses.splice(k, 1);
          continue;
        }
        const px = p.a.x + (p.b.x - p.a.x) * p.t;
        const py = p.a.y + (p.b.y - p.a.y) * p.t;
        const fade = Math.sin(p.t * Math.PI);

        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(16, 185, 129, ${0.75 * fade})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      }
    }

    function startCanvasLoop() {
      if (animId) return;
      if (prefersReducedMotion) {
        drawFrame(0);
      } else {
        animId = requestAnimationFrame(drawFrame);
      }
    }

    function stopCanvasLoop() {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    }

    resizeCanvas();
    initParticles();
    startCanvasLoop();

    if (hasFinePointer) {
      heroSection.addEventListener("mousemove", (e) => {
        const rect = heroSection.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      });
      heroSection.addEventListener("mouseleave", () => {
        pointer.active = false;
      });
    }

    window.addEventListener("resize", () => {
      resizeCanvas();
      initParticles();
      if (prefersReducedMotion) drawFrame(0);
    });

    // Pause animation when hero is off-screen
    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              startCanvasLoop();
            } else {
              stopCanvasLoop();
            }
          });
        },
        { threshold: 0.02 }
      );
      heroObserver.observe(heroSection);
    }
  }

  /**
   * Animated numeric counters (About snapshot metrics)
   */
  function animateCounter(el, target, suffix = "", duration = 900) {
    if (el.dataset.animated) return;
    el.dataset.animated = "true";

    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const startTime = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }
    requestAnimationFrame(step);
  }

  const counterEls = document.querySelectorAll(".counter-num");
  if (counterEls.length && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.getAttribute("data-target"), 10) || 0;
            const suffix = el.getAttribute("data-suffix") || "";
            animateCounter(el, target, suffix);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.3 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  /**
   * Skills progress bars + live percentage count-up
   */
  const skillProgressCards = document.querySelectorAll(".skills .progress");
  if (skillProgressCards.length && "IntersectionObserver" in window) {
    const skillObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const card = entry.target;
            const bar = card.querySelector(".progress-bar");
            const valEl = card.querySelector(".val");
            if (bar) {
              const target = parseInt(bar.getAttribute("aria-valuenow"), 10) || 0;
              bar.style.width = `${target}%`;
              if (valEl) {
                animateCounter(valEl, target, "%", 1000);
              }
            }
            obs.unobserve(card);
          }
        });
      },
      { threshold: 0.25 }
    );
    skillProgressCards.forEach((card) => skillObserver.observe(card));
  }

  /**
   * Interactive Skills Category Filter Tabs
   */
  const filterButtons = document.querySelectorAll(".skill-filter-btn");
  const skillCategories = document.querySelectorAll(".skill-cat-col");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter");
      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      skillCategories.forEach((col) => {
        const categories = (col.getAttribute("data-category") || "").split(" ");
        if (selected === "all" || categories.includes(selected)) {
          col.classList.remove("is-dimmed");
        } else {
          col.classList.add("is-dimmed");
        }
      });
    });
  });

  /**
   * Resume staggered scroll reveal + language proficiency bar animation
   */
  const resumeItems = document.querySelectorAll(".resume .resume-item");
  if (resumeItems.length && "IntersectionObserver" in window) {
    const resumeObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            entry.target.querySelectorAll(".language-fill").forEach((meter) => {
              const lvl = parseInt(meter.getAttribute("data-level"), 10) || 0;
              meter.style.width = `${lvl}%`;
            });
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    resumeItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
      resumeObserver.observe(item);
    });
  } else {
    resumeItems.forEach((item) => item.classList.add("visible"));
  }

  /**
   * Live animated workflow pipeline stepper inside Project cards
   */
  const workflowStrips = document.querySelectorAll(".live-workflow-strip");
  workflowStrips.forEach((strip) => {
    const steps = Array.from(strip.querySelectorAll(".workflow-step"));
    if (steps.length < 2) return;

    let currentIdx = 0;
    let paused = false;

    function setActiveStep(idx) {
      steps.forEach((step, i) => {
        step.classList.toggle("is-active", i === idx);
      });
    }

    steps.forEach((step, i) => {
      step.addEventListener("mouseenter", () => {
        paused = true;
        currentIdx = i;
        setActiveStep(i);
      });
    });

    strip.addEventListener("mouseleave", () => {
      paused = false;
    });

    if (!prefersReducedMotion) {
      setInterval(() => {
        if (paused) return;
        currentIdx = (currentIdx + 1) % steps.length;
        setActiveStep(currentIdx);
      }, 1600);
    }
  });

  /**
   * Cursor-tracking spotlight glow & subtle 3D tilt (Desktop fine pointers)
   */
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll(".service-item, .project-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -5;
        const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 5;
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });

    const aboutFrame = document.querySelector(".about-photo-frame");
    const aboutImgEl = aboutFrame ? aboutFrame.querySelector("img") : null;
    if (aboutFrame && aboutImgEl) {
      aboutFrame.addEventListener("mousemove", (e) => {
        const rect = aboutFrame.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -5;
        const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 5;
        aboutImgEl.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.03)`;
      });
      aboutFrame.addEventListener("mouseleave", () => {
        aboutImgEl.style.transform = "";
      });
    }
  }

  /**
   * Copy-to-clipboard buttons
   */
  function fallbackCopy(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.top = "-9999px";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(temp);
    return ok;
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(`Copied: ${text}`);
        return;
      }
      if (fallbackCopy(text)) {
        showToast(`Copied: ${text}`);
        return;
      }
    } catch {
      if (fallbackCopy(text)) {
        showToast(`Copied: ${text}`);
        return;
      }
    }
    showToast("Copy unavailable in this browser");
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy");
      if (value) copyText(value);
    });
  });

  /**
   * Quick Direct Email Composer (Gmail Web Compose + Email App fallback)
   */
  const contactForm = document.getElementById("quickContactForm");
  const openEmailAppBtn = document.getElementById("openEmailAppBtn");

  function buildMessageFields() {
    const name = document.getElementById("contactName")?.value.trim() || "";
    const subject = document.getElementById("contactSubject")?.value.trim() || "Portfolio Inquiry";
    const message = document.getElementById("contactMessage")?.value.trim() || "";
    const body = name ? `Hi Pavan,\n\n${message}\n\nBest regards,\n${name}` : `Hi Pavan,\n\n${message}`;
    return { recipient: "pavanpandiyan2002@gmail.com", subject, body };
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const { recipient, subject, body } = buildMessageFields();
      const gmailUrl =
        `https://mail.google.com/mail/?view=cm&fs=1` +
        `&to=${encodeURIComponent(recipient)}` +
        `&su=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      showToast("Opening Gmail compose...");
      const win = window.open(gmailUrl, "_blank", "noopener,noreferrer");
      if (!win) {
        const fallbackLink = document.createElement("a");
        fallbackLink.href = gmailUrl;
        fallbackLink.target = "_blank";
        fallbackLink.rel = "noopener noreferrer";
        document.body.appendChild(fallbackLink);
        fallbackLink.click();
        document.body.removeChild(fallbackLink);
      }
    });
  }

  if (openEmailAppBtn && contactForm) {
    openEmailAppBtn.addEventListener("click", () => {
      if (!contactForm.reportValidity()) return;
      const { recipient, subject, body } = buildMessageFields();
      const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast("Opening your email app...");
      window.location.href = mailtoUrl;
    });
  }
})();
