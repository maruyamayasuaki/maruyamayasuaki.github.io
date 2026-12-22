"use client";
import { useEffect, useRef, useState } from "react";
import { createMaterialsRenderer } from "@/lib/materials-art";
import type { Lang } from "@/lib/i18n";

export default function MaterialsIllustration({ lang }: { lang: Lang }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toggleRef = useRef<(() => void) | null>(null);
  const [paused, setPaused] = useState(true);
  const en = lang === "en";

  useEffect(() => {
    const canvas = canvasRef.current;
    const out = canvas?.getContext("2d");
    if (!canvas || !out) return;
    const buffer = document.createElement("canvas");
    buffer.width = 1440;
    buffer.height = 650;
    const bufferContext = buffer.getContext("2d");
    if (!bufferContext) return;
    const frame = createMaterialsRenderer(bufferContext);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let requested = !media.matches;
    let visible = true;
    let mobile = false;
    let time = 2;
    let last = 0;
    let raf = 0;

    function draw() {
      if (!canvas || !out) return;
      frame(time);
      if (!mobile) {
        out.drawImage(buffer, 0, 0);
        return;
      }
      // Preserve readable panels on smaller screens rather than shrinking the entire panorama.
      out.fillStyle = "#101111";
      out.fillRect(0, 0, 720, 850);
      out.drawImage(buffer, 45, 105, 500, 410, 20, 65, 343, 281);
      out.drawImage(buffer, 575, 153, 320, 300, 384, 65, 305, 286);
      out.drawImage(buffer, 984, 94, 408, 424, 154, 385, 412, 428);
      out.fillStyle = "#eeeae1";
      out.font = "21px monospace";
      out.fillText("01 / CANDIDATES", 28, 45);
      out.fillText("02 / NEURAL NETWORK", 378, 45);
      out.fillText("03 / ATOMIC STRUCTURE", 28, 385);
      out.strokeStyle = "#544e4a";
      out.beginPath();
      out.moveTo(28, 358);
      out.lineTo(692, 358);
      out.stroke();
      out.drawImage(buffer, 45, 595, 345, 35, 28, 809, 345, 35);
      out.drawImage(buffer, 1060, 560, 333, 30, 382, 809, 310, 28);
    }

    function resize() {
      if (!canvas) return;
      mobile = (canvas.parentElement?.clientWidth ?? 1000) < 650;
      canvas.width = mobile ? 720 : 1440;
      canvas.height = mobile ? 850 : 650;
      canvas.style.aspectRatio = mobile ? "720 / 850" : "1440 / 650";
      draw();
    }
    function tick(now: number) {
      raf = 0;
      if (!requested || !visible || document.hidden) {
        last = 0;
        return;
      }
      if (!last || now - last >= 32) {
        if (last) time += Math.min((now - last) / 1000, 0.09);
        last = now;
        draw();
      }
      raf = requestAnimationFrame(tick);
    }
    function reconcile() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      if (requested && visible && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function setPlaying(value: boolean) {
      requested = value;
      setPaused(!value);
      reconcile();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      reconcile();
    }, { rootMargin: "0px" });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
    const onPreferenceChange = () => setPlaying(!media.matches);
    media.addEventListener("change", onPreferenceChange);
    document.addEventListener("visibilitychange", reconcile);
    toggleRef.current = () => setPlaying(!requested);
    resize();
    setPaused(!requested);
    reconcile();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObserver.disconnect();
      media.removeEventListener("change", onPreferenceChange);
      document.removeEventListener("visibilitychange", reconcile);
      toggleRef.current = null;
    };
  }, []);

  return (
    <figure className="research-visual" aria-label={en ? "AI and materials research illustration" : "AIと材料研究の概念図"}>
      <div className="visual-frame">
        <canvas ref={canvasRef} width={1440} height={650} role="img"
          aria-label={en ? "An animated candidate landscape, neural network and three periodic crystal structures." : "候補空間、ニューラルネットワーク、周期的な3種類の結晶構造をつなぐアニメーション。"}>
          {en ? "AI selects materials candidates and evaluates crystal structures." : "AIが材料候補を予測し、結晶構造を計算で評価する。"}
        </canvas>
      </div>
      <figcaption className="visual-caption">
        <div><strong>AI × MATERIALS</strong><p>{en ? "From a vast space of materials and design conditions, predictive models guide the next calculation." : "膨大な材料・設計条件の候補から、AIで次に計算する候補を探す。"}</p>
        <small>{en ? "Illustration only; not experimental or calculation data." : "概念図（実際の計算・予測データではありません）"}</small></div>
        <button type="button" onClick={() => toggleRef.current?.()} aria-pressed={!paused}>
          {paused ? (en ? "Play" : "再生") : (en ? "Pause" : "一時停止")}
        </button>
      </figcaption>
    </figure>
  );
}
