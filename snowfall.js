(() => {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motionPreference.matches || !window.requestAnimationFrame) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:20;";
  const context = canvas.getContext("2d");
  if (!context) return;
  document.body.append(canvas);

  const colors = ["#4dd9d0", "#80eae1", "#b6f6ef"];
  const flakes = [];
  const sparks = [];
  const binWidth = 12;
  const photo = document.querySelector(".hero-photo img");
  let photoBanks = [];
  let width = 0;
  let height = 0;
  let banks = [];
  let frame = 0;
  let lastTime = 0;
  let pointer = null;

  function makeFlake(randomHeight = false) {
    return {
      x: Math.random() * width,
      y: randomHeight ? Math.random() * height : -8,
      radius: 0.7 + Math.random() * 1.7,
      speed: 18 + Math.random() * 35,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    };
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    banks = Array(Math.ceil(width / binWidth)).fill(0);
    const count = Math.min(110, Math.max(24, Math.round(width * height / 14000)));
    flakes.length = 0;
    for (let i = 0; i < count; i++) flakes.push(makeFlake(true));
  }

  function scatter(x, y, color) {
    if (sparks.length > 160) return;
    for (let i = 0; i < 3; i++) {
      sparks.push({
        x, y, color,
        vx: (Math.random() - 0.5) * 110,
        vy: -25 - Math.random() * 75,
        life: 0.45 + Math.random() * 0.35
      });
    }
  }

  function draw(time) {
    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.04) : 0;
    lastTime = time;
    context.clearRect(0, 0, width, height);
    const photoRect = photo?.getBoundingClientRect();
    if (photoRect && photoBanks.length !== Math.ceil(photoRect.width / binWidth)) {
      photoBanks = Array(Math.ceil(photoRect.width / binWidth)).fill(0);
    }

    if (photoRect && pointer && Math.abs(pointer.y - photoRect.top) < 65) {
      for (let i = 0; i < photoBanks.length; i++) {
        const x = photoRect.left + (i + 0.5) * binWidth;
        const distance = Math.abs(pointer.x - x);
        if (distance < 60 && photoBanks[i] > 0) {
          photoBanks[i] = Math.max(0, photoBanks[i] - dt * 85 * (1 - distance / 60));
          if (Math.random() < dt * 15) scatter(x, photoRect.top - photoBanks[i], colors[1]);
        }
      }
    }

    if (pointer) {
      const center = Math.floor(pointer.x / binWidth);
      for (let i = Math.max(0, center - 5); i <= Math.min(banks.length - 1, center + 5); i++) {
        const x = (i + 0.5) * binWidth;
        if (banks[i] > 0 && Math.abs(pointer.y - (height - banks[i] / 2)) < 65) {
          const removed = Math.min(banks[i], dt * 65 * (1 - Math.abs(i - center) / 6));
          banks[i] -= removed;
          if (Math.random() < dt * 12) scatter(x, height - banks[i], colors[1]);
        }
      }
    }

    for (let i = 0; i < banks.length; i++) {
      const x = i * binWidth;
      if (!banks[i]) continue;
      context.fillStyle = "rgba(77, 217, 208, 0.52)";
      context.beginPath();
      context.ellipse(x + binWidth / 2, height, binWidth * 0.85, banks[i], 0, Math.PI, Math.PI * 2);
      context.fill();
    }

    for (let i = 0; i < flakes.length; i++) {
      const flake = flakes[i];
      flake.phase += dt * 1.4;
      flake.x += Math.sin(flake.phase) * dt * 12;
      flake.y += flake.speed * dt;
      if (flake.x < -5) flake.x = width + 4;
      if (flake.x > width + 5) flake.x = -4;
      const bin = Math.max(0, Math.min(banks.length - 1, Math.floor(flake.x / binWidth)));

      if (photoRect && photoRect.top >= 0 && photoRect.top < height &&
          flake.x >= photoRect.left + 12 && flake.x < photoRect.right - 12) {
        const photoBin = Math.floor((flake.x - photoRect.left) / binWidth);
        if (flake.y >= photoRect.top - photoBanks[photoBin] - flake.radius &&
            flake.y - flake.speed * dt < photoRect.top - photoBanks[photoBin] + flake.radius) {
          photoBanks[photoBin] = Math.min(20, photoBanks[photoBin] + flake.radius * 0.85);
          flakes[i] = makeFlake();
          continue;
        }
      }

      if (pointer && Math.hypot(flake.x - pointer.x, flake.y - pointer.y) < 28) {
        scatter(flake.x, flake.y, flake.color);
        flakes[i] = makeFlake();
        continue;
      }
      if (flake.y >= height - banks[bin] - flake.radius) {
        banks[bin] = Math.min(26, banks[bin] + flake.radius * 0.65);
        flakes[i] = makeFlake();
        continue;
      }
      context.globalAlpha = 0.5 + flake.radius / 7;
      context.fillStyle = flake.color;
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }

    if (photoRect && photoRect.top >= 0 && photoRect.top < height) {
      context.globalAlpha = 1;
      context.fillStyle = "rgba(128, 234, 225, 0.8)";
      for (let i = 1; i < photoBanks.length - 1; i++) {
        if (photoBanks[i] <= 0) continue;
        context.beginPath();
        context.ellipse(photoRect.left + (i + 0.5) * binWidth, photoRect.top,
          binWidth * 0.8, photoBanks[i], 0, Math.PI, Math.PI * 2);
        context.fill();
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i];
      spark.life -= dt;
      if (spark.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vy += 120 * dt;
      context.globalAlpha = Math.min(1, spark.life * 2);
      context.fillStyle = spark.color;
      context.beginPath();
      context.arc(spark.x, spark.y, 1.5, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    frame = window.requestAnimationFrame(draw);
  }

  function pause() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    context.clearRect(0, 0, width, height);
  }

  function resume() {
    if (!frame && !document.hidden && !motionPreference.matches) {
      frame = window.requestAnimationFrame(draw);
    }
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer = event.pointerType === "mouse" || event.pointerType === "pen"
      ? { x: event.clientX, y: event.clientY }
      : null;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { pointer = null; });
  document.addEventListener("visibilitychange", () => {
    pointer = null;
    if (document.hidden) pause();
    else resume();
  });
  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) pause();
    else resume();
  });

  resize();
  resume();
})();
