import gsap from "gsap";

type Point = { x: number; y: number };

// Measure each glyph just once, before its first transform. Keep its resting
// position separate from the cursor displacement so it can't repel itself.
function scatterTargets(bounds: DOMRect, letters: HTMLElement[]) {
  const { width, height, left, top } = bounds;
  const columns = Math.ceil(Math.sqrt(letters.length * width / height));
  const rows = Math.ceil(letters.length / columns);
  const cells = gsap.utils.shuffle(Array.from({ length: columns * rows }, (_, i) => i));

  return letters.map((element, i) => {
    const box = element.getBoundingClientRect();
    const cell = cells[i];
    return {
      element,
      homeX: box.left + box.width / 2 - left,
      homeY: box.top + box.height / 2 - top,
      x: (cell % columns + gsap.utils.random(.34, .66)) * width / columns,
      y: (Math.floor(cell / columns) + gsap.utils.random(.34, .66)) * height / rows,
      angle: gsap.utils.random(-210, 210),
      phase: gsap.utils.random(0, Math.PI * 2),
      speed: gsap.utils.random(.7, 1.3),
      // Distribute raster work uniformly even if the positions are random.
      delay: .25 * cell / cells.length, pushX: 0, pushY: 0, zoom: 0,
    };
  });
}

type Glyph = ReturnType<typeof scatterTargets>[number];

function moveLetters(glyphs: Glyph[], pointer: Point | null, radius: number, time: number, dt: number, progress: number) {
  const response = 1 - Math.exp(-dt / 46);
  const release = 1 - Math.exp(-dt / 110);
  for (const g of glyphs) {
    if (progress <= g.delay) {
      // Clearing all the textured letters together stalls WebKit on reset.
      if (g.element.style.transform) g.element.style.transform = "";
      continue;
    }
    const t = Math.min(1, (progress - g.delay) / .75);
    const spread = t * t * t * (t * (6 * t - 15) + 10);
    const phase = time * g.speed + g.phase;
    const x = g.x + Math.cos(phase) * radius * .065;
    const y = g.y + Math.sin(phase * 1.3) * radius * .105;
    const dx = pointer ? x - pointer.x : 0;
    const dy = pointer ? y - pointer.y : 0;
    const distance = Math.hypot(dx, dy);
    const proximity = pointer ? Math.max(0, 1 - distance / radius) : 0;
    const ease = proximity > g.zoom ? response : release;
    const push = radius * 1.05 * proximity ** 2 / Math.max(radius * .24, distance);
    g.pushX += (dx * push - g.pushX) * ease;
    g.pushY += (dy * push - g.pushY) * ease;
    g.zoom += (proximity - g.zoom) * ease;

    const tx = (x - g.homeX + g.pushX) * spread;
    const ty = (y - g.homeY + g.pushY) * spread;
    const angle = (g.angle + 12 * Math.sin(phase)) * spread;
    const scale = 1 + 1.45 * g.zoom * spread;
    const a = angle * Math.PI / 180;
    const c = Math.cos(a) * scale, s = Math.sin(a) * scale;
    g.element.style.transform = `matrix3d(${c},${s},0,0,${-s},${c},0,0,0,0,1,0,${tx},${ty},0,1)`;
  }
}

// Exact critically damped spring step. Velocity carries through a reversal,
// so neither tilt nor position jumps when the pointer changes direction.
function stickerFollower(disc: HTMLElement) {
  let x = 0, y = 0, vx = 0, vy = 0;
  return {
    reset(desktop: boolean) {
      x = desktop ? 24 : 0;
      y = desktop ? -24 : 0;
      vx = vy = 0;
      disc.style.transform = desktop ? `translate3d(${x}px,${y}px,0)` : "";
    },
    move(targetX: number, targetY: number, dt: number) {
      if (x === targetX && y === targetY && !vx && !vy) return false;
      const rate = .026;
      const decay = Math.exp(-rate * dt);
      const dx = x - targetX, dy = y - targetY;
      const ax = vx + rate * dx, ay = vy + rate * dy;
      x = targetX + (dx + ax * dt) * decay;
      y = targetY + (dy + ay * dt) * decay;
      vx = (vx - ax * rate * dt) * decay;
      vy = (vy - ay * rate * dt) * decay;
      const moving = Math.abs(targetX - x) + Math.abs(targetY - y) + 40 * (Math.abs(vx) + Math.abs(vy)) > .06;
      if (!moving) {
        x = targetX;
        y = targetY;
        vx = vy = 0;
      }
      const rx = -36 * Math.tanh(vy * .43);
      const ry = 36 * Math.tanh(vx * .43);
      const stretch = (Math.abs(ry) - Math.abs(rx)) * .003;
      disc.style.transform = `translate3d(${x}px,${y}px,0) perspective(480px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${ry * .13}deg) scale(${1 + stretch},${1 - stretch})`;
      return moving;
    },
  };
}

export function attachHeroMotion(
  stage: HTMLElement,
  disc: HTMLElement,
  letters: HTMLElement[],
  onChange: (value: boolean) => void,
  entrance: gsap.core.Timeline,
) {
  const button = disc.closest("button")!;
  const theme = stage.querySelector("audio")!;
  const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");
  const sticker = stickerFollower(disc);
  let bounds = stage.getBoundingClientRect();
  let origin = bounds.top + window.scrollY;
  let top = bounds.top;
  let pointer: Point | null = null;
  let press: (Point & { id: number }) | null = null;
  let dragged = false;
  let glyphs: Glyph[] = [];
  const scatter = { progress: 0 };
  const measure = () => {
    if (scatter.progress || scattered) return;
    bounds = stage.getBoundingClientRect();
    top = bounds.top;
    origin = top + window.scrollY;
    glyphs = scatterTargets(bounds, letters);
  };
  let transition: gsap.core.Tween | undefined;
  let scattered = false;
  let running = false;
  sticker.reset(desktop.matches);

  // Keep the entrance layers alive while the hero is nearby. Promoting
  // every blurred glyph on the click itself costs several frames in Safari.
  const visibility = new IntersectionObserver(([entry]) => {
    stage.toggleAttribute("data-interactive", entry.isIntersecting);
  }, { rootMargin: "120px 0px" });
  visibility.observe(stage);
  entrance.eventCallback("onComplete", measure);
  const remeasure = () => { if (entrance.progress() === 1) measure(); };
  document.fonts.addEventListener("loadingdone", remeasure);

  const tick = (time: number, delta: number) => {
    const dt = Math.min(delta, 34);
    let targetX = 0, targetY = 0;
    if (desktop.matches) {
      targetX = pointer ? pointer.x - bounds.width / 2 + 10 : 24;
      targetY = pointer ? pointer.y - bounds.height / 2 - 40 : -24;
    } else if (pointer && press) {
      targetX = pointer.x - press.x;
      targetY = pointer.y - press.y;
    }
    const moving = sticker.move(targetX, targetY, dt);
    if (scattered || scatter.progress) {
      const radius = gsap.utils.clamp(95, 280, Math.min(bounds.width, bounds.height) * .3);
      moveLetters(glyphs, pointer, radius, time, dt, scatter.progress);
    } else if (!moving) {
      gsap.ticker.remove(tick);
      running = false;
    }
  };
  const wake = () => {
    if (running) return;
    running = true;
    gsap.ticker.add(tick);
  };
  const clearLetters = () => {
    scatter.progress = 0;
    if (theme.src) {
      theme.pause();
      theme.currentTime = 0;
    }
    for (const g of glyphs) {
      g.element.style.transform = "";
      g.pushX = g.pushY = g.zoom = 0;
    }
  };
  const toggle = (event: MouseEvent) => {
    if (dragged && event.detail > 0) return;
    if (entrance.progress() < 1) entrance.progress(1);
    if (!glyphs.length) measure();
    transition?.kill();
    scattered = !scattered;
    // Start inside the user gesture and keep the MP3 off the initial page load.
    if (scattered) {
      if (!theme.src) theme.src = "/themesong.mp3";
      theme.volume = scatter.progress;
      void theme.play().catch(() => { /* A reset can interrupt play before the track loads. */ });
    }
    // A single clock drives all the delayed letters, even on a rapid reset.
    transition = gsap.to(scatter, {
      progress: scattered ? 1 : 0,
      duration: (scattered ? 1.12 : .91) * (scattered ? 1 - scatter.progress : scatter.progress),
      ease: "none",
      onUpdate: () => { theme.volume = scatter.progress; },
      onComplete: scattered ? undefined : clearLetters,
    });
    onChange(scattered);
    wake();
  };

  const move = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    const x = event.clientX - bounds.left;
    const y = event.clientY - top;
    if (press && Math.hypot(x - press.x, y - press.y) > 6) dragged = true;
    if (!desktop.matches && !press) return;
    // Let the sticker settle back while the header logo decodes.
    if (y < 0 || y > bounds.height || (event.target instanceof Element && event.target.closest(".wordmark-link"))) {
      leave();
      return;
    }
    pointer = { x, y };
    wake();
  };
  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    press = { x: event.clientX - bounds.left, y: event.clientY - top, id: event.pointerId };
    button.setPointerCapture(event.pointerId);
    move(event);
  };
  const leave = () => {
    if (!pointer) return;
    pointer = null;
    wake();
  };
  const up = (event: PointerEvent) => {
    if (press?.id !== event.pointerId) return;
    press = null;
    if (!desktop.matches || event.type === "pointercancel") leave();
  };
  const reset = () => {
    pointer = null;
    press = null;
    transition?.kill();
    clearLetters();
    if (scattered) onChange(false);
    scattered = false;
    gsap.ticker.remove(tick);
    running = false;
    sticker.reset(desktop.matches);
  };
  const resize = () => {
    reset();
    if (entrance.progress() === 1) measure();
  };
  const visibilityChange = () => {
    if (document.hidden && (scattered || scatter.progress)) reset();
  };
  const scroll = () => {
    const previous = top;
    top = origin - window.scrollY;
    if (top + bounds.height <= 0 && (running || pointer)) reset();
    else if (pointer) {
      // Let the paper move away with the type when the reel takes over.
      pointer.y += (previous - top) * .65;
      if (pointer.y > bounds.height || pointer.y < 0) leave();
      else wake();
    }
  };

  button.addEventListener("click", toggle);
  button.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", resize);
  window.addEventListener("blur", leave);
  document.addEventListener("mouseleave", leave);
  document.addEventListener("visibilitychange", visibilityChange);
  desktop.addEventListener("change", resize);
  return () => {
    button.removeEventListener("click", toggle);
    button.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", resize);
    window.removeEventListener("blur", leave);
    document.removeEventListener("mouseleave", leave);
    document.removeEventListener("visibilitychange", visibilityChange);
    desktop.removeEventListener("change", resize);
    entrance.eventCallback("onComplete", null);
    document.fonts.removeEventListener("loadingdone", remeasure);
    visibility.disconnect();
    stage.removeAttribute("data-interactive");
    reset();
    disc.style.transform = "";
  };
}
