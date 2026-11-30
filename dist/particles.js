import { particleCount } from "./model.js";
import { gases, rmsSpeed } from "./discovery.js";
import { controlDefaults } from "./environment.js";
export class ParticleField {
  constructor(canvas, getState) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.getState = getState;
    this.dots = [];
    this.paused = false;
    this.reduced = false;
    this.last = 0;
    this.gas = "Air";
    this.trace = false;
    this.trail = [];
    this.lastVolume = null;
    this.readPalette();
    new MutationObserver(() => this.readPalette()).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    requestAnimationFrame((t) => this.frame(t));
  }
  readPalette() {
    const css = getComputedStyle(document.documentElement),
      get = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    this.palette = {
      grid: get("--canvas-grid", "#302a3d"),
      fill: get("--canvas-fill", "#211d2c"),
      wall: get("--canvas-wall", "#a492bf"),
      detail: get("--canvas-detail", "#5d4f72"),
      piston: get("--mint", "#c6b8e8"),
      trail: get("--canvas-trail", "#e6c7b299"),
      tracked: get("--canvas-tracked", "#f7e6d5"),
      trackedRing: get("--canvas-tracked-ring", "#18171c"),
      gas: Object.fromEntries(
        Object.keys(gases).map((id) => [id, get(`--gas-${id.toLowerCase()}`, gases[id].color)]),
      ),
    };
    // En tema oscuro el halo es del color del gas; el claro define tonos propios más luminosos.
    this.palette.glow = Object.fromEntries(
      Object.keys(gases).map((id) => [id, get(`--glow-${id.toLowerCase()}`, this.palette.gas[id])]),
    );
    this.palette.trackedGlow = get("--canvas-tracked-glow", this.palette.tracked);
    this.palette.wallGlow = get("--canvas-wall-glow", "");
  }
  resize() {
    const rect = this.canvas.getBoundingClientRect(),
      dpr = window.devicePixelRatio || 1;
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  frame(t) {
    const dt = Math.min((t - this.last) / 1000 || 0, 0.04);
    this.last = t;
    const s = this.getState(),
      cfg = this.controls || controlDefaults,
      count = Math.max(30, Math.min(450, Math.round(particleCount(s.n) * cfg.detail)));
    while (this.dots.length < count) {
      const a = Math.random() * Math.PI * 2;
      this.dots.push({
        x: Math.random(),
        y: Math.random(),
        vx: Math.cos(a),
        vy: Math.sin(a),
        speciesRoll: Math.random(),
        flash: 0,
      });
    }
    this.dots.length = count;
    // En pausa los puntos no se mueven: solo se redibuja si cambia algo de lo que se ve.
    if (this.paused && !(this.burst > 0)) {
      const key = JSON.stringify([
        s,
        cfg,
        this.gas,
        this.trace,
        this.scene?.shape,
        this.maxVolume,
        this.width,
        this.height,
        this.palette,
      ]);
      if (key === this.drawnKey) return requestAnimationFrame((next) => this.frame(next));
      this.drawnKey = key;
    } else this.drawnKey = null;
    const ctx = this.ctx,
      w = this.width || 600,
      h = this.height || 360;
    const shape = this.scene?.shape || "chamber";
    let left = 22,
      top = 25,
      cw = ((w - 44) * s.V) / (this.maxVolume || 30),
      ch = h - 50;
    const ellipse = shape === "ball" || shape === "balloon" || shape === "tire";
    if (shape === "pump") {
      ch = Math.min(170, h * 0.48);
      top = (h - ch) / 2;
    }
    if (shape === "bottle") {
      const size = Math.min(1, Math.cbrt(s.V / 2));
      cw = Math.min(w * 0.52, 220) * size;
      ch = Math.min(h - 95, 300) * size;
      left = (w - cw) / 2;
      top = (h - ch) / 2 + 14;
    }
    if (shape === "pot") {
      const size = Math.min(1.26, Math.cbrt(s.V / 4));
      // Deja sitio a las asas, la tapa y el fuego.
      cw = Math.min(w - 80, Math.min(w * 0.58, 280) * size);
      ch = Math.min(h - 100, Math.min(h - 120, 210) * size);
      left = (w - cw) / 2;
      top = (h - ch) / 2 + 6;
    }
    if (ellipse) {
      const base = Math.min(w - 65, h - 85);
      cw = base * Math.min(1, Math.cbrt(s.V / (this.maxVolume || 6)));
      ch = shape === "balloon" ? cw * 1.12 : cw;
      left = (w - cw) / 2;
      top = (h - ch) / 2 - 8;
    }
    ctx.clearRect(0, 0, w, h);
    const c = this.palette;
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    if (shape === "chamber") {
      for (let x = 22; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 25; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }
    ctx.fillStyle = c.fill;
    ctx.strokeStyle = c.wall;
    ctx.lineWidth = 2;
    // Halo del recipiente solo en tema claro; en el oscuro el contraste ya da el brillo.
    ctx.shadowColor = c.wallGlow || "transparent";
    ctx.shadowBlur = c.wallGlow && cfg.glow ? 12 : 0;
    const cx = left + cw / 2,
      cy = top + ch / 2;
    if (ellipse) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw / 2, ch / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (shape === "tire") {
        // Dibujo de la banda de rodadura.
        ctx.strokeStyle = c.detail;
        ctx.lineWidth = 3;
        for (let i = 0; i < 36; i++) {
          const a = (i * Math.PI * 2) / 36,
            r = cw / 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1));
          ctx.lineTo(cx + Math.cos(a + 0.06) * (r - 9), cy + Math.sin(a + 0.06) * (r - 9));
          ctx.stroke();
        }
      } else if (shape === "balloon") {
        // Nudo y cordel.
        ctx.beginPath();
        ctx.moveTo(cx - 6, top + ch + 7);
        ctx.lineTo(cx, top + ch - 1);
        ctx.lineTo(cx + 6, top + ch + 7);
        ctx.closePath();
        ctx.fillStyle = c.wall;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx, top + ch + 7);
        ctx.bezierCurveTo(cx - 20, top + ch + 20, cx + 20, top + ch + 29, cx, top + ch + 44);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (shape === "ball") {
        // Costuras curvas y válvula, como en un balón de voleibol.
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, cw / 2 - 1, ch / 2 - 1, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = c.detail;
        ctx.lineWidth = 2;
        for (const angle of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(cw * 0.32, -ch * 0.12, cw * 0.5, ch * 0.18);
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-cw * 0.08, -ch * 0.34, cw * 0.12, -ch * 0.5);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        ctx.fillStyle = c.wall;
        ctx.beginPath();
        ctx.arc(cx + cw * 0.18, top + ch * 0.2, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Brillo.
      ctx.shadowBlur = 0;
      ctx.strokeStyle = c.piston;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw / 2 - 9, ch / 2 - 9, 0, Math.PI * 1.08, Math.PI * 1.38);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (shape === "bottle") {
      // Hombros, cuello con rosca y tapa por encima de la zona del gas.
      const neck = cw * 0.34,
        shoulder = Math.min(20, top - 40);
      ctx.beginPath();
      ctx.moveTo(left, top + 18);
      ctx.quadraticCurveTo(left, top - shoulder, cx - neck / 2, top - shoulder);
      ctx.lineTo(cx - neck / 2, top - shoulder - 14);
      ctx.lineTo(cx + neck / 2, top - shoulder - 14);
      ctx.lineTo(cx + neck / 2, top - shoulder);
      ctx.quadraticCurveTo(left + cw, top - shoulder, left + cw, top + 18);
      ctx.lineTo(left + cw, top + ch - 14);
      ctx.quadraticCurveTo(left + cw, top + ch, left + cw - 14, top + ch);
      ctx.lineTo(left + 14, top + ch);
      ctx.quadraticCurveTo(left, top + ch, left, top + ch - 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.wall;
      ctx.beginPath();
      ctx.roundRect(cx - neck / 2 - 4, top - shoulder - 26, neck + 8, 13, 3);
      ctx.fill();
      ctx.strokeStyle = c.fill;
      ctx.lineWidth = 1;
      for (let x = cx - neck / 2 + 2; x < cx + neck / 2 + 2; x += 5) {
        ctx.beginPath();
        ctx.moveTo(x, top - shoulder - 24);
        ctx.lineTo(x, top - shoulder - 15);
        ctx.stroke();
      }
      ctx.strokeStyle = c.detail;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(left + 6, top + ch * 0.36, cw - 12, ch * 0.28);
      ctx.setLineDash([]);
    } else if (shape === "pot") {
      // Fuego proporcional a lo que se calienta sobre 20 °C.
      const heat = Math.max(0, Math.min(1, (s.T - 293.15) / 100));
      if (heat > 0) {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = c.trail;
        for (let i = 0; i < 5; i++) {
          const fx = left + (cw * (i + 0.5)) / 5,
            fh = (6 + 18 * heat) * (i % 2 ? 0.8 : 1);
          ctx.beginPath();
          ctx.moveTo(fx - 7, top + ch + 30);
          ctx.quadraticCurveTo(fx - 6, top + ch + 30 - fh * 0.6, fx, top + ch + 30 - fh);
          ctx.quadraticCurveTo(fx + 6, top + ch + 30 - fh * 0.6, fx + 7, top + ch + 30);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      // Asas, cuerpo, tapa con borde y válvula con su contrapeso.
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(left - 30, top + 12, 30, 12, 6);
      ctx.roundRect(left + cw, top + 12, 30, 12, 6);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(left, top, cw, ch, [0, 0, 18, 18]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.wall;
      ctx.fillRect(left - 8, top - 6, cw + 16, 6);
      ctx.beginPath();
      ctx.moveTo(left - 4, top - 6);
      ctx.quadraticCurveTo(cx, top - 34, left + cw + 4, top - 6);
      ctx.closePath();
      ctx.fillStyle = c.fill;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.wall;
      ctx.fillRect(cx - 4, top - 34, 8, 12);
      ctx.beginPath();
      ctx.roundRect(cx - 9, top - 44, 18, 10, 4);
      ctx.fill();
      ctx.strokeStyle = c.detail;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(left + 8, top + ch * 0.5);
      ctx.lineTo(left + cw - 8, top + ch * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillRect(left, top, cw, ch);
      ctx.strokeRect(left, top, cw, ch);
      if (shape === "pump") {
        const end = w - 44 + left;
        // Cilindro con marcas, manguera y vástago con manija en T.
        ctx.strokeStyle = c.detail;
        ctx.strokeRect(left, top, w - 44, ch);
        ctx.lineWidth = 1;
        for (let i = 1; i < 10; i++) {
          const x = left + ((w - 44) * i) / 10;
          ctx.beginPath();
          ctx.moveTo(x, top);
          ctx.lineTo(x, top + (i % 5 ? 6 : 11));
          ctx.stroke();
        }
        ctx.strokeStyle = c.wall;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(left, cy);
        ctx.lineTo(left - 10, cy);
        ctx.bezierCurveTo(left - 22, cy, left - 14, top + ch + 30, left + 30, Math.min(h - 8, top + ch + 34));
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(left + cw, cy);
        ctx.lineTo(end + 8, cy);
        ctx.stroke();
        ctx.fillStyle = c.wall;
        ctx.beginPath();
        ctx.roundRect(end + 8, cy - ch * 0.42, 10, ch * 0.84, 5);
        ctx.fill();
        ctx.lineWidth = 2;
      }
      ctx.fillStyle = c.piston;
      ctx.fillRect(left + cw - 2, top - 5, 4, ch + 10);
    }
    ctx.shadowBlur = 0;
    ctx.save();
    if (ellipse) {
      ctx.beginPath();
      ctx.ellipse(left + cw / 2, top + ch / 2, cw / 2 - 2, ch / 2 - 2, 0, 0, Math.PI * 2);
      ctx.clip();
    }
    if (this.lastVolume !== s.V) {
      this.trail = [];
      this.lastVolume = s.V;
    }
    const baseVelocity = (65 / rmsSpeed(300, "Ne")) * (this.reduced ? 0.15 : 1) * cfg.playback,
      gasVelocity = baseVelocity * rmsSpeed(s.T, this.gas),
      heliumVelocity = baseVelocity * rmsSpeed(s.T, "He");
    this.burst = Math.max(0, (this.burst || 0) - dt);
    const radius = Math.max(1.3, Math.min(2.4, cw / 35));
    if (this.trace && this.trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(
        left + radius + this.trail[0].x * (cw - 2 * radius),
        top + radius + this.trail[0].y * (ch - 2 * radius),
      );
      for (const p of this.trail)
        ctx.lineTo(left + radius + p.x * (cw - 2 * radius), top + radius + p.y * (ch - 2 * radius));
      ctx.strokeStyle = c.trail;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.shadowBlur = this.reduced || !cfg.glow ? 0 : 6 + 4 * this.burst;
    for (const [index, p] of this.dots.entries()) {
      const isHelium = this.gas === "Air" && p.speciesRoll < cfg.helium,
        velocity = isHelium ? heliumVelocity : gasVelocity;
      let bounced = false;
      ctx.fillStyle = c.gas[isHelium ? "He" : this.gas];
      ctx.shadowColor = c.glow[isHelium ? "He" : this.gas];
      if (!this.paused) {
        p.x += (p.vx * velocity * dt) / Math.max(1, cw - 2 * radius);
        p.y += (p.vy * velocity * dt) / Math.max(1, ch - 2 * radius);
        if (p.x < 0 || p.x > 1) {
          p.vx *= -1;
          p.x = Math.max(0, Math.min(1, p.x));
          bounced = true;
        }
        if (p.y < 0 || p.y > 1) {
          p.vy *= -1;
          p.y = Math.max(0, Math.min(1, p.y));
          bounced = true;
        }
      }
      if (ellipse) {
        const length = Math.hypot(2 * p.x - 1, 2 * p.y - 1);
        if (length > 0.98) {
          let nx = (p.x - 0.5) / cw,
            ny = (p.y - 0.5) / ch;
          const norm = Math.hypot(nx, ny) || 1;
          nx /= norm;
          ny /= norm;
          const dot = p.vx * nx + p.vy * ny;
          if (dot > 0) {
            p.vx -= 2 * dot * nx;
            p.vy -= 2 * dot * ny;
            bounced = true;
          }
          p.x = 0.5 + ((p.x - 0.5) / length) * 0.97;
          p.y = 0.5 + ((p.y - 0.5) / length) * 0.97;
        }
      }
      p.flash = cfg.collisions && !this.reduced && bounced ? 1 : Math.max(0, (p.flash || 0) - dt * 5);
      const px = left + radius + p.x * (cw - 2 * radius),
        py = top + radius + p.y * (ch - 2 * radius);
      ctx.beginPath();
      ctx.arc(px, py, radius + p.flash + this.burst * 0.5, 0, Math.PI * 2);
      ctx.fill();
      if (cfg.arrows && index < 20) {
        const length = Math.min(20, (8 * velocity) / 65);
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.6;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + p.vx * length, py + p.vy * length);
        ctx.lineTo(px + p.vx * (length - 3) - p.vy * 2, py + p.vy * (length - 3) + p.vx * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    if (this.trace) {
      const p = this.dots[0];
      if (p) {
        if (!this.paused) {
          this.trail.push({ x: p.x, y: p.y });
          while (this.trail.length > cfg.trailLength) this.trail.shift();
        }
        ctx.fillStyle = c.tracked;
        ctx.shadowColor = c.trackedGlow;
        ctx.beginPath();
        ctx.arc(
          left + radius + p.x * (cw - 2 * radius),
          top + radius + p.y * (ch - 2 * radius),
          radius + 2,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        // Borde para que la partícula seguida se distinga del resto en ambos temas.
        ctx.shadowBlur = 0;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = c.trackedRing;
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.shadowBlur = 0;
    if (shape === "tire") {
      // El rin tapa el centro: el aire ocupa solo la cámara alrededor.
      const rim = cw * 0.27;
      ctx.fillStyle = c.fill;
      ctx.strokeStyle = c.wall;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, rim, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = c.detail;
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rim * 0.28, cy + Math.sin(a) * rim * 0.28);
        ctx.lineTo(cx + Math.cos(a) * (rim - 5), cy + Math.sin(a) * (rim - 5));
        ctx.stroke();
      }
      ctx.fillStyle = c.wall;
      ctx.beginPath();
      ctx.arc(cx, cy, rim * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame((next) => this.frame(next));
  }
}
