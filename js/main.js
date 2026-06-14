(() => {
  const stage = document.getElementById("stage");
  const gift = document.getElementById("gift");
  const closeBtn = document.getElementById("closeBtn");
  const sparkleField = document.getElementById("sparkleField");
  const embers = document.getElementById("embers");
  const eyebrow = document.getElementById("eyebrow");
  const ctaText = document.getElementById("ctaText");
  const invitationImage = document.getElementById("invitationImage");
  const bgMusic = document.getElementById("bgMusic");

  const TIMING = {
    revealDelay: 480,   // gift box fades out, scroll scene fades in
    openDelay: 900,     // scroll covers begin unrolling
    coverDuration: 1700, // matches CSS transition on .scroll__cover
    closeBuffer: 250,
  };

  let isAnimating = false;
  let openTimers = [];

  /* ----------------------------------------------------------
     Content from config
  ---------------------------------------------------------- */
  function applyConfig() {
    const cfg = window.CONFIG || {};
    eyebrow.textContent = cfg.eyebrowText || "";
    if (!cfg.eyebrowText) eyebrow.style.display = "none";

    ctaText.textContent = cfg.ctaText || "Tap to Open Your Invitation";

    invitationImage.src = cfg.invitationImage || "assets/invitation.jpg";
    invitationImage.alt = "Invitation";

    if (cfg.enableMusic && cfg.backgroundMusic) {
      bgMusic.src = cfg.backgroundMusic;
    }
  }

  /* ----------------------------------------------------------
     Ambient drifting embers
  ---------------------------------------------------------- */
  function buildEmbers(count = 22) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      const size = (Math.random() * 2.5 + 1.5).toFixed(1);
      span.style.setProperty("--size", `${size}px`);
      span.style.setProperty("--x", `${Math.random() * 100}%`);
      span.style.setProperty("--y", `${Math.random() * 70}%`);
      span.style.setProperty("--dur", `${(Math.random() * 5 + 5).toFixed(1)}s`);
      span.style.setProperty("--delay", `${(Math.random() * 6).toFixed(1)}s`);
      span.style.setProperty("--peak", (Math.random() * 0.5 + 0.35).toFixed(2));
      frag.appendChild(span);
    }
    embers.appendChild(frag);
  }

  /* ----------------------------------------------------------
     Sparkle / confetti burst from the gift box
  ---------------------------------------------------------- */
  function burstSparkles(count = 26) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "spark";

      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 120;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - 40; // bias upward

      spark.style.setProperty("--dx", `${dx}px`);
      spark.style.setProperty("--dy", `${dy}px`);
      spark.style.setProperty("--rot", `${(Math.random() * 360).toFixed(0)}deg`);
      spark.style.setProperty("--size", `${(Math.random() * 8 + 5).toFixed(0)}px`);
      spark.style.setProperty("--dur", `${(1 + Math.random() * 0.6).toFixed(2)}s`);
      spark.style.setProperty("--delay", `${(Math.random() * 0.25).toFixed(2)}s`);

      frag.appendChild(spark);
    }
    sparkleField.appendChild(frag);

    // Clean up after the longest possible animation finishes
    const cleanupTimer = setTimeout(() => {
      sparkleField.innerHTML = "";
    }, 2200);
    openTimers.push(cleanupTimer);
  }

  /* ----------------------------------------------------------
     Music helpers (fails silently if no/invalid source)
  ---------------------------------------------------------- */
  function playMusic() {
    const cfg = window.CONFIG || {};
    if (!cfg.enableMusic || !cfg.backgroundMusic || !bgMusic.src) return;
    bgMusic.volume = 0.5;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        /* Autoplay blocked or file missing — ignore gracefully */
      });
    }
  }

  function pauseMusic() {
    if (!bgMusic.src) return;
    bgMusic.pause();
    bgMusic.currentTime = 0;
  }

  /* ----------------------------------------------------------
     Open sequence
  ---------------------------------------------------------- */
  function openInvitation() {
    if (isAnimating || stage.classList.contains("is-revealed")) return;
    isAnimating = true;

    stage.classList.add("is-opening");
    burstSparkles();
    playMusic();

    const t1 = setTimeout(() => {
      stage.classList.add("is-revealed");
    }, TIMING.revealDelay);

    const t2 = setTimeout(() => {
      stage.classList.add("is-open");
      isAnimating = false;
      closeBtn.focus({ preventScroll: true });
    }, TIMING.openDelay);

    openTimers.push(t1, t2);
  }

  /* ----------------------------------------------------------
     Close sequence (reverse)
  ---------------------------------------------------------- */
  function closeInvitation() {
    if (isAnimating || !stage.classList.contains("is-revealed")) return;
    isAnimating = true;

    openTimers.forEach(clearTimeout);
    openTimers = [];

    stage.classList.remove("is-open");
    pauseMusic();

    const t3 = setTimeout(() => {
      stage.classList.remove("is-revealed");
      stage.classList.remove("is-opening");
      isAnimating = false;
      gift.focus({ preventScroll: true });
    }, TIMING.coverDuration + TIMING.closeBuffer);

    openTimers.push(t3);
  }

  /* ----------------------------------------------------------
     Wire up interactions
  ---------------------------------------------------------- */
  gift.addEventListener("click", openInvitation);
  gift.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openInvitation();
    }
  });

  closeBtn.addEventListener("click", closeInvitation);
  closeBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      closeInvitation();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeInvitation();
  });

  applyConfig();
  buildEmbers();
})();
