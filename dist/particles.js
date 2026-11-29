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
    this.gas = "Ne";
    this.trace = false;
    this.trail = [];
    this.lastVolume = null;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    requestAnimationFrame((t) => this.frame(t));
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
    const ctx = this.ctx,
      w = this.width || 600,
      h = this.height || 360;
    const shape = this.scene?.shape || "chamber";
    let left = 22,
      top = 25,
      cw = ((w - 44) * s.V) / (this.maxVolume || 30),
      ch = h - 50;
    const ellipse = shape === "ball" || shape === "balloon";
    if (shape === "pump") {
      ch = Math.min(170, h * 0.48);
      top = (h - ch) / 2;
    }
    if (shape === "bottle") {
      const size = Math.cbrt(s.V / 2);
      cw = Math.min(w * 0.52, 220) * size;
      ch = Math.min(h - 95, 300) * size;
      left = (w - cw) / 2;
      top = (h - ch) / 2 + 14;
    }
    if (ellipse) {
      const base = Math.min(w - 65, h - 85);
      cw = base * Math.cbrt(s.V / (this.maxVolume || 6));
      ch = shape === "ball" ? cw : cw * 1.12;
      left = (w - cw) / 2;
      top = (h - ch) / 2 - 8;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#302a3d";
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
    ctx.fillStyle = "#211d2c";
    ctx.strokeStyle = "#a492bf";
    ctx.lineWidth = 2;
    if (ellipse) {
      ctx.beginPath();
      ctx.ellipse(left + cw / 2, top + ch / 2, cw / 2, ch / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (shape === "balloon") {
        ctx.beginPath();
        ctx.moveTo(w / 2 - 5, top + ch + 6);
        ctx.lineTo(w / 2, top + ch);
        ctx.lineTo(w / 2 + 5, top + ch + 6);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w / 2, top + ch + 6);
        ctx.bezierCurveTo(w / 2 - 20, top + ch + 20, w / 2 + 20, top + ch + 29, w / 2, top + ch + 38);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "#5d4f72";
        ctx.beginPath();
        ctx.ellipse(left + cw / 2, top + ch / 2, cw * 0.2, ch / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(left, top + ch / 2);
        ctx.lineTo(left + cw, top + ch / 2);
        ctx.stroke();
      }
    } else if (shape === "bottle") {
      ctx.beginPath();
      ctx.roundRect(left, top, cw, ch, 18);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(left + cw * 0.3, top);
      ctx.lineTo(left + cw * 0.3, top - 28);
      ctx.lineTo(left + cw * 0.7, top - 28);
      ctx.lineTo(left + cw * 0.7, top);
      ctx.stroke();
      ctx.fillStyle = "#a492bf";
      ctx.fillRect(left + cw * 0.27, top - 34, cw * 0.46, 8);
    } else {
      ctx.fillRect(left, top, cw, ch);
      ctx.strokeRect(left, top, cw, ch);
      ctx.fillStyle = "#c6b8e8";
      ctx.fillRect(left + cw - 2, top - 5, 4, ch + 10);
      if (shape === "pump") {
        ctx.strokeStyle = "#756487";
        ctx.strokeRect(left, top, w - 44, ch);
        ctx.beginPath();
        ctx.moveTo(left + cw, top + ch / 2);
        ctx.lineTo(w - 20, top + ch / 2);
        ctx.stroke();
      }
    }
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
      ctx.strokeStyle = "#e6c7b299";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.shadowBlur = this.reduced || !cfg.glow ? 0 : 6 + 4 * this.burst;
    for (const [index, p] of this.dots.entries()) {
      const isHelium = this.gas === "Air" && p.speciesRoll < cfg.helium,
        velocity = isHelium ? heliumVelocity : gasVelocity;
      let bounced = false;
      ctx.fillStyle = gases[isHelium ? "He" : this.gas].color;
      ctx.shadowColor = ctx.fillStyle;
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
        ctx.fillStyle = "#f7e6d5";
        ctx.shadowColor = "#efd6b9";
        ctx.beginPath();
        ctx.arc(
          left + radius + p.x * (cw - 2 * radius),
          top + radius + p.y * (ch - 2 * radius),
          radius + 2,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.shadowBlur = 0;
    requestAnimationFrame((next) => this.frame(next));
  }
}
