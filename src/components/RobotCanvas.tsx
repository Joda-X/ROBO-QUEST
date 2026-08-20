import React, { useState, useEffect } from "react";
import { RobotCustomization } from "../types";
import { soundFx } from "../utils/audioSynthesizer";

interface RobotCanvasProps {
  customization: RobotCustomization;
  isDancing?: boolean;
  isMoving?: boolean;
  expressionOverride?: string; // "happy" | "heart" | "laser" | "wink" | "confused"
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
}

export const RobotCanvas: React.FC<RobotCanvasProps> = ({
  customization,
  isDancing = false,
  isMoving = false,
  expressionOverride,
  size = "md",
  interactive = true,
}) => {
  const [clickCount, setClickCount] = useState(0);
  const [petMessage, setPetMessage] = useState<string | null>(null);
  const [antennaWobble, setAntennaWobble] = useState(false);
  const [eyeBlink, setEyeBlink] = useState(false);

  // Periodic random blinking
  useEffect(() => {
    const interval = setInterval(() => {
      setEyeBlink(true);
      setTimeout(() => setEyeBlink(false), 200);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleRobotClick = () => {
    if (!interactive) return;
    const newCount = clickCount + 1;
    setClickCount(newCount);
    setAntennaWobble(true);
    setTimeout(() => setAntennaWobble(false), 600);

    const sounds = ["chirp", "honk", "laser"];
    const chosen = sounds[newCount % sounds.length];
    if (chosen === "chirp") soundFx.playRobotChirp();
    else if (chosen === "honk") soundFx.playHonk();
    else soundFx.playLaserPew();

    const phrases = [
      "*Giggle!* That tickles my circuit board!",
      "*Beep!* Battery charged by 100% friendship!",
      "*Whirr!* Ready for the next coding challenge!",
      "*Honk honk!* Clear the tracks!",
      "*Ping!* All servo motors fully operational!"
    ];
    setPetMessage(phrases[newCount % phrases.length]);
    setTimeout(() => setPetMessage(null), 2500);
  };

  // Color theme palettes
  const getThemeColors = (theme: string) => {
    switch (theme) {
      case "neon_lime":
        return {
          body: "#10b981",
          bodyDark: "#047857",
          accent: "#a7f3d0",
          glow: "#34d399",
          screen: "#064e3b",
          led: "#6ee7b7",
        };
      case "rust_orange":
        return {
          body: "#f97316",
          bodyDark: "#c2410c",
          accent: "#fed7aa",
          glow: "#fb923c",
          screen: "#431407",
          led: "#fdba74",
        };
      case "cosmic_purple":
        return {
          body: "#8b5cf6",
          bodyDark: "#6d28d9",
          accent: "#ddd6fe",
          glow: "#a78bfa",
          screen: "#2e1065",
          led: "#c4b5fd",
        };
      case "gold_champ":
        return {
          body: "#eab308",
          bodyDark: "#a16207",
          accent: "#fef08a",
          glow: "#fde047",
          screen: "#422006",
          led: "#fef9c3",
        };
      case "crimson_fire":
        return {
          body: "#ef4444",
          bodyDark: "#b91c1c",
          accent: "#fecaca",
          glow: "#f87171",
          screen: "#450a0a",
          led: "#fca5a5",
        };
      case "cyber_cyan":
      default:
        return {
          body: "#06b6d4",
          bodyDark: "#0e7490",
          accent: "#cffafe",
          glow: "#22d3ee",
          screen: "#083344",
          led: "#67e8f9",
        };
    }
  };

  const colors = getThemeColors(customization.colorTheme);

  const scale = size === "sm" ? 0.65 : size === "lg" ? 1.25 : 0.95;
  const width = 240 * scale;
  const height = 260 * scale;

  const currentExpression = expressionOverride || (eyeBlink ? "blink" : "happy");

  return (
    <div className="relative inline-flex flex-col items-center justify-center select-none">
      {/* Speech bubble for interaction */}
      {petMessage && (
        <div className="absolute -top-12 z-20 bg-slate-900/90 text-white font-bold text-xs px-3 py-1.5 rounded-full border border-cyan-400/50 shadow-lg shadow-cyan-500/20 animate-bounce whitespace-nowrap">
          {petMessage}
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 border-r border-b border-cyan-400/50 rotate-45" />
        </div>
      )}

      <div
        onClick={handleRobotClick}
        className={`relative cursor-pointer transition-transform duration-300 ${
          isDancing ? "animate-bounce" : ""
        } ${isMoving ? "animate-pulse" : ""} hover:scale-105 active:scale-95`}
        style={{ width, height }}
        title={interactive ? "Click to tickle Scrappy!" : customization.name}
      >
        <svg
          viewBox="0 0 240 260"
          className="w-full h-full drop-shadow-xl overflow-visible"
        >
          <defs>
            <linearGradient id={`gradBody-${customization.colorTheme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.body} />
              <stop offset="100%" stopColor={colors.bodyDark} />
            </linearGradient>
            <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* HEADPIECE */}
          <g className={`transition-transform duration-300 ${antennaWobble ? "rotate-6 origin-bottom" : ""}`}>
            {customization.headpiece === "radar_dish" && (
              <g transform="translate(105, 10)">
                <path d="M 0,25 Q 15,5 30,25 Z" fill={colors.accent} stroke="#334155" strokeWidth="2" />
                <line x1="15" y1="25" x2="15" y2="40" stroke="#64748b" strokeWidth="4" />
                <circle cx="15" cy="12" r="3" fill="#ef4444" className="animate-ping" />
              </g>
            )}

            {customization.headpiece === "beanie_propeller" && (
              <g transform="translate(90, 8)">
                <rect x="25" y="24" width="10" height="16" fill="#f59e0b" />
                <g className="animate-spin origin-[30px_20px]">
                  <ellipse cx="30" cy="20" rx="28" ry="4" fill="#3b82f6" opacity="0.9" />
                  <circle cx="30" cy="20" r="4" fill="#ef4444" />
                </g>
              </g>
            )}

            {customization.headpiece === "mech_horns" && (
              <g>
                <path d="M 65,55 L 45,20 L 75,40 Z" fill={colors.bodyDark} stroke="#1e293b" strokeWidth="2" />
                <path d="M 175,55 L 195,20 L 165,40 Z" fill={colors.bodyDark} stroke="#1e293b" strokeWidth="2" />
              </g>
            )}

            {customization.headpiece === "solar_fin" && (
              <g transform="translate(95, 12)">
                <rect x="0" y="5" width="50" height="25" rx="3" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
                <line x1="16" y1="5" x2="16" y2="30" stroke="#60a5fa" strokeWidth="1" />
                <line x1="33" y1="5" x2="33" y2="30" stroke="#60a5fa" strokeWidth="1" />
                <rect x="20" y="30" width="10" height="10" fill="#64748b" />
              </g>
            )}

            {/* Default Antenna Spring */}
            {(!customization.headpiece || customization.headpiece === "antenna_spring") && (
              <g transform="translate(112, 12)">
                <path d="M 8,28 Q 2,20 10,14 Q 16,8 8,0" fill="none" stroke="#94a3b8" strokeWidth="3.5" />
                <circle cx="8" cy="0" r="7" fill={colors.glow} filter="url(#neonGlow)" />
                <circle cx="8" cy="0" r="3" fill="#ffffff" />
              </g>
            )}
          </g>

          {/* HEAD MODULE */}
          <rect
            x="50"
            y="42"
            width="140"
            height="90"
            rx="20"
            fill={`url(#gradBody-${customization.colorTheme})`}
            stroke="#0f172a"
            strokeWidth="3.5"
          />

          {/* HEAD BOLTS / DETAILS */}
          <circle cx="62" cy="54" r="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          <circle cx="178" cy="54" r="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          <circle cx="62" cy="120" r="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          <circle cx="178" cy="120" r="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />

          {/* SCREEN / FACE MATRIX */}
          <rect
            x="66"
            y="54"
            width="108"
            height="66"
            rx="12"
            fill={colors.screen}
            stroke="#1e293b"
            strokeWidth="3"
          />

          {/* ULTRASONIC SENSOR EYES / EXPRESSIONS */}
          {currentExpression === "blink" ? (
            <g>
              <line x1="82" y1="87" x2="108" y2="87" stroke={colors.led} strokeWidth="4" strokeLinecap="round" />
              <line x1="132" y1="87" x2="158" y2="87" stroke={colors.led} strokeWidth="4" strokeLinecap="round" />
            </g>
          ) : currentExpression === "heart" ? (
            <g fill="#f43f5e">
              <path d="M 95,80 A 6,6 0 0,0 83,86 Q 83,96 95,102 Q 107,96 107,86 A 6,6 0 0,0 95,80 Z" />
              <path d="M 145,80 A 6,6 0 0,0 133,86 Q 133,96 145,102 Q 157,96 157,86 A 6,6 0 0,0 145,80 Z" />
            </g>
          ) : currentExpression === "laser" ? (
            <g>
              <circle cx="95" cy="85" r="10" fill="#ef4444" filter="url(#neonGlow)" />
              <circle cx="145" cy="85" r="10" fill="#ef4444" filter="url(#neonGlow)" />
              <line x1="95" y1="85" x2="20" y2="240" stroke="#f87171" strokeWidth="3" opacity="0.7" strokeDasharray="4 2" />
              <line x1="145" y1="85" x2="220" y2="240" stroke="#f87171" strokeWidth="3" opacity="0.7" strokeDasharray="4 2" />
            </g>
          ) : currentExpression === "wink" ? (
            <g>
              {/* Left Eye Open */}
              <circle cx="95" cy="85" r="11" fill={colors.led} filter="url(#neonGlow)" />
              <circle cx="97" cy="83" r="4" fill="#ffffff" />
              {/* Right Eye Winking */}
              <path d="M 134,88 Q 145,78 156,88" fill="none" stroke={colors.led} strokeWidth="4" strokeLinecap="round" />
            </g>
          ) : (
            // Default Cute Ultrasonic Eyes
            <g>
              <circle cx="95" cy="85" r="12" fill={colors.led} filter="url(#neonGlow)" />
              <circle cx="98" cy="82" r="4.5" fill="#ffffff" />
              <circle cx="145" cy="85" r="12" fill={colors.led} filter="url(#neonGlow)" />
              <circle cx="148" cy="82" r="4.5" fill="#ffffff" />
              {/* Cute smiling mouth LED */}
              <path d="M 112,104 Q 120,112 128,104" fill="none" stroke={colors.led} strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {/* NECK ACCORDION */}
          <rect x="105" y="132" width="30" height="12" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <line x1="105" y1="136" x2="135" y2="136" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="105" y1="140" x2="135" y2="140" stroke="#94a3b8" strokeWidth="1.5" />

          {/* BODY CHASSIS */}
          <rect
            x="60"
            y="144"
            width="120"
            height="75"
            rx="16"
            fill={`url(#gradBody-${customization.colorTheme})`}
            stroke="#0f172a"
            strokeWidth="3.5"
          />

          {/* CHEST REACTOR / SCRAP CORE */}
          <circle cx="120" cy="180" r="18" fill="#0f172a" stroke="#334155" strokeWidth="3" />
          <circle cx="120" cy="180" r="12" fill={colors.glow} filter="url(#neonGlow)" className="animate-pulse" />
          <polygon points="120,172 127,184 113,184" fill="#ffffff" opacity="0.9" />

          {/* ARMS / CLAW */}
          {customization.armType === "gripper_claw" ? (
            <g>
              {/* Left Claw */}
              <path d="M 60,165 L 35,160 L 25,145" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
              <path d="M 20,138 Q 30,145 20,152" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
              {/* Right Claw */}
              <path d="M 180,165 L 205,160 L 215,145" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
              <path d="M 220,138 Q 210,145 220,152" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            </g>
          ) : customization.armType === "magnet_tool" ? (
            <g>
              {/* Left Magnet */}
              <path d="M 60,165 L 35,165" fill="none" stroke="#475569" strokeWidth="6" />
              <path d="M 35,155 L 20,155 L 20,175 L 35,175" fill="none" stroke="#ef4444" strokeWidth="5" />
              {/* Right Arm */}
              <path d="M 180,165 L 205,165" fill="none" stroke="#475569" strokeWidth="6" />
              <circle cx="210" cy="165" r="8" fill={colors.accent} stroke="#334155" strokeWidth="2" />
            </g>
          ) : (
            // Standard Hands
            <g>
              <path d="M 60,165 L 35,175" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
              <circle cx="30" cy="178" r="7" fill={colors.accent} stroke="#334155" strokeWidth="2" />
              <path d="M 180,165 L 205,175" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
              <circle cx="210" cy="178" r="7" fill={colors.accent} stroke="#334155" strokeWidth="2" />
            </g>
          )}

          {/* DRIVE SYSTEM (WHEELS / TREADS / HOVER) */}
          {customization.driveType === "tank_treads" ? (
            <g transform="translate(0, 5)">
              <rect x="45" y="214" width="150" height="26" rx="13" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
              <circle cx="65" cy="227" r="8" fill="#64748b" />
              <circle cx="92" cy="227" r="8" fill="#64748b" />
              <circle cx="120" cy="227" r="8" fill="#64748b" />
              <circle cx="148" cy="227" r="8" fill="#64748b" />
              <circle cx="175" cy="227" r="8" fill="#64748b" />
              {/* Tread ridges */}
              <line x1="50" y1="214" x2="50" y2="240" stroke="#0f172a" strokeWidth="2" />
              <line x1="78" y1="214" x2="78" y2="240" stroke="#0f172a" strokeWidth="2" />
              <line x1="106" y1="214" x2="106" y2="240" stroke="#0f172a" strokeWidth="2" />
              <line x1="134" y1="214" x2="134" y2="240" stroke="#0f172a" strokeWidth="2" />
              <line x1="162" y1="214" x2="162" y2="240" stroke="#0f172a" strokeWidth="2" />
              <line x1="190" y1="214" x2="190" y2="240" stroke="#0f172a" strokeWidth="2" />
            </g>
          ) : customization.driveType === "hover_jets" ? (
            <g transform="translate(0, 5)">
              <ellipse cx="90" cy="222" rx="20" ry="8" fill="#0f172a" stroke="#334155" strokeWidth="2" />
              <ellipse cx="150" cy="222" rx="20" ry="8" fill="#0f172a" stroke="#334155" strokeWidth="2" />
              {/* Blue plasma flames */}
              <path d="M 75,225 Q 90,250 105,225 Z" fill="#38bdf8" opacity="0.85" filter="url(#neonGlow)" className="animate-pulse" />
              <path d="M 135,225 Q 150,250 165,225 Z" fill="#38bdf8" opacity="0.85" filter="url(#neonGlow)" className="animate-pulse" />
            </g>
          ) : (
            // Default Dual Wheels
            <g transform="translate(0, 5)">
              <rect x="40" y="210" width="28" height="36" rx="8" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
              <circle cx="54" cy="228" r="6" fill="#94a3b8" />
              <rect x="172" y="210" width="28" height="36" rx="8" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
              <circle cx="186" cy="228" r="6" fill="#94a3b8" />
              {/* Center caster ball */}
              <circle cx="120" cy="224" r="9" fill="#475569" stroke="#0f172a" strokeWidth="2" />
            </g>
          )}
        </svg>
      </div>

      {interactive && (
        <div className="mt-1 text-center">
          <span className="text-xs font-bold text-slate-400 bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-700">
            {customization.name || "Scrappy-9"}
          </span>
        </div>
      )}
    </div>
  );
};
