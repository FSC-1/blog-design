"use client";

import { useEffect, useRef } from "react";

/**
 * 全屏动态宇宙黑洞背景。
 *
 * 分层（z-index 由低到高）：
 *  1. CSS 多径向渐变星云 + 高斯模糊（`cosmic-nebula`）
 *  2. Canvas 粒子星空（最多 8000 颗，三类：白星尘 / 蓝星 / 暖橙红星）
 *  3. Canvas 螺旋吸积盘（最多 3 层嵌套旋转，洋红→紫罗兰→深紫渐变）
 *  4. CSS 黑洞核心（纯黑圆形，柔化羽化）
 *  5. 鼠标视差（星云 / 粒子 / 吸积盘分层反向偏移）
 *
 * 性能策略：
 *  - 粒子与吸积盘使用独立 canvas，便于各自走 GPU transform 视差
 *  - 使用 requestAnimationFrame + 设备像素比自适应
 *  - 移动端粒子数自动降为 3000，吸积盘降为 1 层
 *  - 视差采用 CSS transform translate3d 走 GPU 合成
 *  - 使用 `prefers-reduced-motion` 关闭自动旋转
 */
export function CosmicBlackHole() {
  const starsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const diskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const nebulaRef = useRef<HTMLDivElement | null>(null);
  const starsLayerRef = useRef<HTMLDivElement | null>(null);
  const diskLayerRef = useRef<HTMLDivElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const starsCanvas = starsCanvasRef.current;
    const diskCanvas = diskCanvasRef.current;
    if (!starsCanvas || !diskCanvas) return;
    const starsCtx = starsCanvas.getContext("2d", { alpha: true });
    const diskCtx = diskCanvas.getContext("2d", { alpha: true });
    if (!starsCtx || !diskCtx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isMobile = window.matchMedia("(max-width: 640px)").matches;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // 粒子总数：桌面 ≤ 8000，移动 ≤ 3000
    const MAX_PARTICLES = isMobile ? 3000 : 8000;
    // 吸积盘层数：桌面 3 层，移动 1 层
    const DISK_LAYERS = isMobile ? 1 : 3;

    // 视口状态
    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;
    // 黑洞半径：视口宽的 1/5
    let coreRadius = 0;

    // 鼠标归一化坐标 [-1, 1]
    const pointer = { x: 0, y: 0 };
    const pointerSmoothed = { x: 0, y: 0 };

    // 粒子类型
    type Particle = {
      x: number;
      y: number;
      // Z 轴深度 [0, 1]，1 最远
      z: number;
      r: number;
      baseAlpha: number;
      twinkleSpeed: number;
      twinklePhase: number;
      // 颜色
      color: "white" | "blue" | "warm";
      // 自漂移速度（极慢）
      vx: number;
      vy: number;
    };

    // 吸积盘粒子
    type DiskParticle = {
      // 径向距离占核心半径的倍数（1 = 紧贴黑洞）
      ringT: number;
      // 角度
      angle: number;
      // 角速度（内圈快、外圈慢）
      angSpeed: number;
      // 径向细微脉动
      pulse: number;
      pulseSpeed: number;
      // 颜色档位（0=近核心洋红, 1=中圈紫罗兰, 2=外圈深紫）
      band: number;
      // 大小
      size: number;
      // 基础透明度
      alpha: number;
    };

    let stars: Particle[] = [];
    let diskParticles: DiskParticle[] = [];

    // ---------- 工具 ----------

    function resizeCanvases() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      width = w;
      height = h;
      cx = w / 2;
      cy = h / 2;
      coreRadius = Math.max(60, Math.min(w * 0.2, 280));
      for (const c of [starsCanvas, diskCanvas]) {
        if (!c) continue;
        c.width = Math.floor(w * dpr);
        c.height = Math.floor(h * dpr);
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
      }
      starsCtx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      diskCtx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      // 重新分布粒子位置以避免在窗口尺寸变化后粒子全部集中在旧中心
      seedStars(true);
      seedDisk();
    }

    // 随机均匀分布在视口（避开中心黑洞区域）
    function randAwayFromCore(): { x: number; y: number } {
      for (let i = 0; i < 16; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        // 黑洞周围不允许有粒子（视觉上让黑洞完全遮住后方）
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > coreRadius * 1.2) return { x, y };
      }
      return { x: Math.random() * width, y: Math.random() * height };
    }

    function makeStar(): Particle {
      const z = Math.random();
      const r = 0.2 + z * 1.4; // 0.2 ~ 1.6
      const colorRoll = Math.random();
      const color: Particle["color"] =
        colorRoll < 0.6 ? "white" : colorRoll < 0.85 ? "blue" : "warm";
      const { x, y } = randAwayFromCore();
      return {
        x,
        y,
        z,
        r,
        baseAlpha: 0.4 + (1 - z) * 0.5,
        twinkleSpeed: 0.5 + Math.random() * 1.5,
        twinklePhase: Math.random() * Math.PI * 2,
        color,
        // 漂移速度：近粒子更快，远粒子更慢（景深）
        // 单位 px/frame @60fps；肉眼可感知的"缓慢"区间
        vx: (Math.random() - 0.5) * (0.25 + (1 - z) * 0.6),
        vy: (Math.random() - 0.5) * (0.25 + (1 - z) * 0.6),
      };
    }

    function seedStars(reposition = false) {
      const next: Particle[] = [];
      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (reposition && stars[i]) {
          const old = stars[i];
          const { x, y } = randAwayFromCore();
          next.push({ ...old, x, y });
        } else {
          next.push(makeStar());
        }
      }
      stars = next;
    }

    function makeDiskParticle(band: number, ringT: number): DiskParticle {
      // 内圈转速高、外圈转速低
      const baseSpeed = 0.4 / Math.max(0.5, ringT * 0.6);
      return {
        ringT,
        angle: Math.random() * Math.PI * 2,
        angSpeed: baseSpeed * (0.8 + Math.random() * 0.4),
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 1 + Math.random() * 1.5,
        band,
        size: 0.8 + Math.random() * 1.4,
        alpha: 0.5 + Math.random() * 0.5,
      };
    }

    function seedDisk() {
      diskParticles = [];
      for (let layer = 0; layer < DISK_LAYERS; layer++) {
        const count = layer === 0 ? 360 : layer === 1 ? 280 : 200;
        const ringTBase = 1.05 + layer * 0.35;
        for (let i = 0; i < count; i++) {
          const ringT = ringTBase + (Math.random() - 0.5) * 0.18;
          diskParticles.push(makeDiskParticle(layer, ringT));
        }
      }
    }

    // ---------- 渲染 ----------

    function drawStars() {
      starsCtx!.clearRect(0, 0, width, height);
      starsCtx!.globalCompositeOperation = "source-over";
      starsCtx!.fillStyle = "rgba(0,0,0,0.45)";
      starsCtx!.fillRect(0, 0, width, height);
      starsCtx!.globalCompositeOperation = "lighter";

      // 整片星空绕中心做极慢的"公转"：每个粒子根据到中心的
      // 距离得到一个切向速度，产生"被黑洞牵引"的视觉错觉。
      // 切向速度与 1/距离 相关 → 越近转得越快（开普勒感）。
      const swirlOmega = prefersReduced ? 0 : 0.000018; // 弧度 / frame

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReduced) {
          // 1) 自身随机漂移
          s.x += s.vx;
          s.y += s.vy;
          // 2) 绕中心公转（切向位移 = ω × r）
          const dx = s.x - cx;
          const dy = s.y - cy;
          // 近粒子加强公转感；用 z 调制：远粒子公转更慢（视差感）
          const k = swirlOmega * (1 + (1 - s.z) * 1.2);
          s.x += -dy * k;
          s.y += dx * k;
        }
        // 边界环绕
        if (s.x < 0) s.x += width;
        else if (s.x > width) s.x -= width;
        if (s.y < 0) s.y += height;
        else if (s.y > height) s.y -= height;

        const twinkle = 0.6 + 0.4 * Math.sin(performance.now() * 0.001 * s.twinkleSpeed + s.twinklePhase);
        const a = s.baseAlpha * twinkle;

        const r = s.r;
        // 中型亮蓝恒星带 4 向星芒（仅 z 较近的）
        if (s.color === "blue" && s.z < 0.55 && r > 0.9) {
          starsCtx!.beginPath();
          starsCtx!.arc(s.x, s.y, r * 1.8, 0, Math.PI * 2);
          starsCtx!.fillStyle = `rgba(180, 210, 255, ${(a * 0.18).toFixed(3)})`;
          starsCtx!.fill();
          starsCtx!.strokeStyle = `rgba(190, 220, 255, ${(a * 0.55).toFixed(3)})`;
          starsCtx!.lineWidth = 0.6;
          const spike = r * 4;
          starsCtx!.beginPath();
          starsCtx!.moveTo(s.x - spike, s.y);
          starsCtx!.lineTo(s.x + spike, s.y);
          starsCtx!.moveTo(s.x, s.y - spike);
          starsCtx!.lineTo(s.x, s.y + spike);
          starsCtx!.stroke();
        }
        let color: string;
        if (s.color === "white") {
          color = `rgba(232, 224, 255, ${a.toFixed(3)})`;
        } else if (s.color === "blue") {
          color = `rgba(150, 180, 255, ${(a * 0.95).toFixed(3)})`;
        } else {
          color = `rgba(255, 160, 110, ${(a * 0.9).toFixed(3)})`;
        }
        starsCtx!.fillStyle = color;
        starsCtx!.beginPath();
        starsCtx!.arc(s.x, s.y, r, 0, Math.PI * 2);
        starsCtx!.fill();
      }
    }

    // 吸积盘颜色：洋红 → 紫罗兰 → 深紫
    function diskColor(band: number, t: number): string {
      if (band === 0) return `rgba(255, 46, 216, ${t.toFixed(3)})`;
      if (band === 1) return `rgba(153, 34, 204, ${t.toFixed(3)})`;
      return `rgba(106, 30, 140, ${t.toFixed(3)})`;
    }

    function drawDisk(parallaxX: number, parallaxY: number) {
      diskCtx!.clearRect(0, 0, width, height);
      // 中心点带视差
      const dcx = cx + parallaxX * 6;
      const dcy = cy + parallaxY * 6;

      // 椭圆化：吸积盘倾斜 ~18°
      const tiltY = 0.32;
      const tiltX = 1.0;

      // 外层弥散光晕
      for (let layer = DISK_LAYERS - 1; layer >= 0; layer--) {
        const ringTBase = 1.05 + layer * 0.35;
        const haloRadius = coreRadius * (ringTBase + 0.55);
        const grad = diskCtx!.createRadialGradient(
          dcx,
          dcy,
          coreRadius * ringTBase * 0.95,
          dcx,
          dcy,
          haloRadius
        );
        if (layer === 0) {
          grad.addColorStop(0, "rgba(255, 46, 216, 0.42)");
          grad.addColorStop(0.4, "rgba(255, 46, 216, 0.18)");
          grad.addColorStop(1, "rgba(255, 46, 216, 0)");
        } else if (layer === 1) {
          grad.addColorStop(0, "rgba(153, 34, 204, 0.30)");
          grad.addColorStop(0.5, "rgba(153, 34, 204, 0.12)");
          grad.addColorStop(1, "rgba(153, 34, 204, 0)");
        } else {
          grad.addColorStop(0, "rgba(106, 30, 140, 0.22)");
          grad.addColorStop(0.6, "rgba(68, 17, 102, 0.10)");
          grad.addColorStop(1, "rgba(68, 17, 102, 0)");
        }
        diskCtx!.save();
        diskCtx!.translate(dcx, dcy);
        diskCtx!.scale(tiltX, tiltY);
        diskCtx!.beginPath();
        diskCtx!.arc(0, 0, haloRadius, 0, Math.PI * 2);
        diskCtx!.fillStyle = grad;
        diskCtx!.fill();
        diskCtx!.restore();
      }

      // 吸积盘粒子
      diskCtx!.globalCompositeOperation = "lighter";
      for (let i = 0; i < diskParticles.length; i++) {
        const p = diskParticles[i];
        if (!prefersReduced) {
          p.angle += p.angSpeed * 0.016;
          p.pulse += p.pulseSpeed * 0.016;
        }
        const pulseR = 1 + Math.sin(p.pulse) * 0.02;
        const r = coreRadius * p.ringT * pulseR;
        const x = dcx + Math.cos(p.angle) * r * tiltX;
        const y = dcy + Math.sin(p.angle) * r * tiltY;
        const a = p.alpha * (0.85 + 0.15 * Math.sin(p.pulse * 0.7));
        const size = p.size * (1 + p.band * 0.15);
        diskCtx!.fillStyle = diskColor(p.band, a);
        diskCtx!.beginPath();
        diskCtx!.arc(x, y, size, 0, Math.PI * 2);
        diskCtx!.fill();
        // 内圈再叠一层拖尾光斑
        if (p.band === 0 && size > 1.2) {
          diskCtx!.fillStyle = `rgba(255, 200, 240, ${(a * 0.35).toFixed(3)})`;
          diskCtx!.beginPath();
          diskCtx!.arc(x, y, size * 0.5, 0, Math.PI * 2);
          diskCtx!.fill();
        }
      }

      // 内层强光辉光
      const innerGlow = diskCtx!.createRadialGradient(
        dcx,
        dcy,
        coreRadius * 1.0,
        dcx,
        dcy,
        coreRadius * 1.9
      );
      innerGlow.addColorStop(0, "rgba(255, 46, 216, 0.55)");
      innerGlow.addColorStop(0.5, "rgba(153, 34, 204, 0.18)");
      innerGlow.addColorStop(1, "rgba(153, 34, 204, 0)");
      diskCtx!.save();
      diskCtx!.translate(dcx, dcy);
      diskCtx!.scale(tiltX, tiltY);
      diskCtx!.beginPath();
      diskCtx!.arc(0, 0, coreRadius * 1.9, 0, Math.PI * 2);
      diskCtx!.fillStyle = innerGlow;
      diskCtx!.fill();
      diskCtx!.restore();

      diskCtx!.globalCompositeOperation = "source-over";
    }

    // ---------- 视差 ----------

    function onPointerMove(e: PointerEvent) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }
    function onPointerLeave() {
      pointer.x = 0;
      pointer.y = 0;
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    // ---------- 主循环 ----------

    let raf = 0;
    let lastResizeAt = 0;

    function frame() {
      // 视差平滑
      pointerSmoothed.x += (pointer.x - pointerSmoothed.x) * 0.06;
      pointerSmoothed.y += (pointer.y - pointerSmoothed.y) * 0.06;
      const px = pointerSmoothed.x;
      const py = pointerSmoothed.y;

      // 视差：星云反向偏移 ±30px
      if (nebulaRef.current) {
        nebulaRef.current.style.transform = `translate3d(${
          -px * 30
        }px, ${-py * 30}px, 0)`;
      }
      // 整层背景极弱反向位移
      if (bgRef.current) {
        bgRef.current.style.transform = `translate3d(${
          -px * 4
        }px, ${-py * 4}px, 0)`;
      }
      // 粒子层视差：跟随鼠标方向（弱）
      if (starsLayerRef.current) {
        starsLayerRef.current.style.transform = `translate3d(${
          px * 12
        }px, ${py * 12}px, 0)`;
      }
      // 吸积盘层视差：跟随鼠标方向（中等）
      if (diskLayerRef.current) {
        diskLayerRef.current.style.transform = `translate3d(${
          px * 6
        }px, ${py * 6}px, 0)`;
      }

      drawStars();
      drawDisk(px, py);

      raf = requestAnimationFrame(frame);
    }

    function onResize() {
      const now = performance.now();
      if (now - lastResizeAt < 120) return;
      lastResizeAt = now;
      resizeCanvases();
    }

    resizeCanvases();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div ref={bgRef} className="cosmic-bg" aria-hidden="true">
      <div ref={nebulaRef} className="cosmic-nebula" />
      <div ref={starsLayerRef} className="absolute inset-0">
        <canvas ref={starsCanvasRef} className="cosmic-stars" />
      </div>
      <div ref={diskLayerRef} className="absolute inset-0">
        <canvas ref={diskCanvasRef} className="cosmic-disk" />
      </div>
      <div className="cosmic-core" />
    </div>
  );
}
