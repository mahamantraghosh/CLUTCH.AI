import React, { useEffect, useRef, useState } from "react";

export default function MovableBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [smoothMouse, setSmoothMouse] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener("resize", handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      // Calculate normalized coords (-1 to 1) from center
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      setMousePos({
        x: (e.clientX - centerX) / centerX,
        y: (e.clientY - centerY) / centerY,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Smooth mouse movement interpolation
  useEffect(() => {
    let animationFrameId: number;
    const updateSmooth = () => {
      setSmoothMouse((prev) => {
        const dx = mousePos.x - prev.x;
        const dy = mousePos.y - prev.y;
        return {
          x: prev.x + dx * 0.08,
          y: prev.y + dy * 0.08,
        };
      });
      animationFrameId = requestAnimationFrame(updateSmooth);
    };
    animationFrameId = requestAnimationFrame(updateSmooth);
    return () => cancelAnimationFrame(animationFrameId);
  }, [mousePos]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none bg-[#e0e5ec]"
      style={{ minHeight: "100%" }}
    >
      {/* Neo grid lines reacting to mouse */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #00f2ff 1px, transparent 1px),
            linear-gradient(to bottom, #00f2ff 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
          transform: `translate(${smoothMouse.x * -35}px, ${smoothMouse.y * -35}px) scale(1.05)`,
          transition: "transform 0.1s ease-out",
        }}
      />

      {/* Cybernetic HUD elements in margins */}
      <div className="absolute top-4 left-6 text-[10px] font-mono text-gray-400 tracking-widest hidden md:block">
        SYS.LOC: [0.0.0.0:3000] // STATUS: OPERATIONAL
      </div>
      <div className="absolute bottom-4 left-6 text-[10px] font-mono text-gray-400 tracking-widest hidden md:block">
        LATENCY: ~24MS // SYS_LOAD: 12.4%
      </div>
      <div className="absolute top-4 right-6 text-[10px] font-mono text-gray-400 tracking-widest hidden md:block">
        COORD_X: {smoothMouse.x.toFixed(4)} COORD_Y: {smoothMouse.y.toFixed(4)}
      </div>

      {/* Futuristic soft glowing gradient orbs */}
      <div
        className="absolute w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-indigo-200 to-pink-200 blur-[100px] opacity-40"
        style={{
          top: "15%",
          left: "10%",
          transform: `translate(${smoothMouse.x * 40}px, ${smoothMouse.y * 40}px)`,
        }}
      />
      <div
        className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-blue-100 to-emerald-100 blur-[120px] opacity-35"
        style={{
          bottom: "10%",
          right: "15%",
          transform: `translate(${smoothMouse.x * -50}px, ${smoothMouse.y * -50}px)`,
        }}
      />

      {/* Floating retro neon nodes */}
      <div
        className="absolute top-[25%] right-[20%] w-2 h-2 rounded-full bg-indigo-500 animate-pulse"
        style={{ transform: `translate(${smoothMouse.x * 20}px, ${smoothMouse.y * 15}px)` }}
      />
      <div
        className="absolute bottom-[30%] left-[25%] w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"
        style={{ transform: `translate(${smoothMouse.x * -25}px, ${smoothMouse.y * -10}px)` }}
      />
    </div>
  );
}
