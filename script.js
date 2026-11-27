document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // --- Modo claro / oscuro ---
  const themeToggle = document.getElementById("theme-toggle");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        "content",
        theme === "dark" ? "#0b0f17" : "#ffffff",
      );
    }
  };

  applyTheme(root.getAttribute("data-theme") || "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next =
        root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* Almacenamiento no disponible: el tema no se recordará */
      }
    });
  }

  // --- Scroll: barra de progreso, navbar compacta, botón volver arriba ---
  const progressBar = document.getElementById("scroll-progress");
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("back-to-top");
  const timeline = document.querySelector(".timeline");

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = root.scrollHeight - root.clientHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) progressBar.style.width = scrollPercent + "%";
    if (navbar) navbar.classList.toggle("is-scrolled", scrollTop > 40);
    if (backToTop) {
      backToTop.classList.toggle(
        "is-visible",
        scrollTop > window.innerHeight * 0.8,
      );
    }

    // Relleno progresivo de la línea del timeline
    if (timeline) {
      const rect = timeline.getBoundingClientRect();
      const start = window.innerHeight * 0.75;
      const progress = Math.min(
        Math.max((start - rect.top) / rect.height, 0),
        1,
      );
      timeline.style.setProperty("--timeline-progress", progress * 100 + "%");
    }
  };

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          onScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true },
  );
  onScroll();

  // --- Lógica del Menú Móvil ---
  const menuToggle = document.getElementById("mobile-menu");
  const navLinks = document.getElementById("nav-links");

  const setMenu = (open) => {
    navLinks.classList.toggle("active", open);
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      setMenu(!navLinks.classList.contains("active"));
    });

    // Cerrar menú al hacer clic en un enlace o pulsar Escape
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
  }

  // --- Enlace activo en la navegación según la sección visible ---
  const navAnchors = document.querySelectorAll(".nav-links a");
  const sections = Array.from(navAnchors)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navAnchors.forEach((a) => {
            a.classList.toggle(
              "is-active",
              a.getAttribute("href") === "#" + entry.target.id,
            );
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  sections.forEach((s) => spy.observe(s));

  // --- Texto que se escribe solo (hero) ---
  const typedEl = document.getElementById("typed");
  const words = [
    "desarrollo web",
    "montaje de PCs gaming",
    "Java y JavaScript",
    "sistemas y redes",
    "automatización con GitHub Actions",
  ];

  if (typedEl && !prefersReducedMotion) {
    let wordIndex = 0;
    let charIndex = words[0].length;
    let deleting = true;

    const type = () => {
      const word = words[wordIndex];
      charIndex += deleting ? -1 : 1;
      typedEl.textContent = word.slice(0, charIndex);

      let delay = deleting ? 45 : 90;
      if (!deleting && charIndex === word.length) {
        deleting = true;
        delay = 2200;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 400;
      }
      setTimeout(type, delay);
    };
    setTimeout(type, 2500);
  }

  // --- Animación de entrada suave al hacer scroll ---
  const animatedElements = document.querySelectorAll(
    ".section-eyebrow, .section-title, .section-content, .stat, .service-card, .tech-card, .timeline-item, .card, .filters",
  );

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    // Sin animación: todo visible desde el principio
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 },
    );

    animatedElements.forEach((el) => {
      // Retardo escalonado entre elementos hermanos del mismo tipo
      const siblings = Array.from(el.parentElement.children).filter(
        (child) => child.classList[0] === el.classList[0],
      );
      const index = siblings.indexOf(el);
      if (index > 0) {
        el.style.transitionDelay = index * 90 + "ms";
        el.addEventListener(
          "transitionend",
          () => {
            el.style.transitionDelay = "";
          },
          { once: true },
        );
      }
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }

  // --- Contadores animados ---
  const counters = document.querySelectorAll("[data-count]");
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const duration = 1200;
        const start = performance.now();

        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(eased * target);
          if (t < 1) requestAnimationFrame(tick);
        };
        if (!prefersReducedMotion) requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.6 },
  );
  counters.forEach((c) => counterObserver.observe(c));

  // --- Filtro de proyectos ---
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".grid-proyectos .card");

  filterButtons.forEach((btn) => {
    btn.setAttribute(
      "aria-pressed",
      String(btn.classList.contains("is-active")),
    );

    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      projectCards.forEach((card) => {
        const categories = card.dataset.category.split(" ");
        const show = filter === "all" || categories.includes(filter);
        card.classList.remove("is-filtered-in");
        card.classList.toggle("is-hidden", !show);
        if (show) {
          card.classList.add("is-visible");
          void card.offsetWidth; // reinicia la animación
          card.classList.add("is-filtered-in");
        }
      });
    });
  });

  // --- Efecto Tilt / Inclinación 3D en las Tarjetas de Proyectos ---
  const canHover = window.matchMedia("(hover: hover)").matches;

  if (canHover && !prefersReducedMotion) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6;
        const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6;

        card.style.transform = `translateY(-8px) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // --- Foco de luz que sigue al ratón en las tarjetas de tecnologías ---
  document.querySelectorAll(".tech-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - rect.left + "px");
      card.style.setProperty("--my", e.clientY - rect.top + "px");
    });
  });

  // --- Reloj con la hora local de Xàtiva ---
  const clock = document.getElementById("local-clock");
  if (clock) {
    const formatter = new Intl.DateTimeFormat("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
      timeZoneName: "short",
    });
    const updateClock = () => {
      clock.textContent = formatter.format(new Date());
    };
    updateClock();
    setInterval(updateClock, 30000);
  }
});
