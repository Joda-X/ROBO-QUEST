import React, { useState } from "react";
import { RobotCustomization } from "../types";
import { RobotCanvas } from "./RobotCanvas";
import { soundFx } from "../utils/audioSynthesizer";
import { Sparkles, Palette, Eye, Crown, Gauge, Wrench, Check } from "lucide-react";

interface ScrapWorkshopProps {
  customization: RobotCustomization;
  onCustomizationChange: (customization: RobotCustomization) => void;
  scrapPoints: number;
  onSpendScrap: (amount: number) => boolean;
}

export const ScrapWorkshop: React.FC<ScrapWorkshopProps> = ({
  customization,
  onCustomizationChange,
  scrapPoints,
}) => {
  const [activeTab, setActiveTab] = useState<"paint" | "eyes" | "head" | "drive" | "arms">("paint");
  const [testAction, setTestAction] = useState<string | null>(null);

  const triggerTestMove = (move: "dance" | "laser" | "heart" | "honk") => {
    setTestAction(move);
    if (move === "dance") {
      soundFx.playVictoryFanfare();
    } else if (move === "laser") {
      soundFx.playLaserPew();
    } else if (move === "honk") {
      soundFx.playHonk();
    } else {
      soundFx.playRobotChirp();
    }
    setTimeout(() => setTestAction(null), 2000);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onCustomizationChange({
      ...customization,
      name: e.target.value,
    });
  };

  const PAINT_OPTIONS = [
    { id: "cyber_cyan", name: "Cyber Cyan", color: "bg-cyan-500", desc: "Sleek glowing electric blue" },
    { id: "neon_lime", name: "Neon Lime", color: "bg-emerald-500", desc: "High-energy eco sprint" },
    { id: "rust_orange", name: "Rust Punk", color: "bg-orange-500", desc: "Classic scrap-metal copper" },
    { id: "cosmic_purple", name: "Cosmic Purple", color: "bg-purple-500", desc: "Deep space galactic alloy" },
    { id: "gold_champ", name: "Gold Champ", color: "bg-yellow-400", desc: "Shiny championship trophy gold" },
    { id: "crimson_fire", name: "Crimson Fire", color: "bg-red-500", desc: "Blazing turbo speed coat" },
  ];

  const EYE_OPTIONS = [
    { id: "happy_dots", name: "Ultrasonic Dots (^_^)", desc: "Dual sonar eyes with friendly smile" },
    { id: "cyber_visor", name: "Cyber Visor", desc: "High-tech horizontal laser visor" },
    { id: "anime_sparkle", name: "Sparkle Eyes (★_★)", desc: "Cute starry anime expression" },
    { id: "pixel_8bit", name: "Pixel 8-Bit", desc: "Retro arcade low-res matrix" },
  ];

  const HEAD_OPTIONS = [
    { id: "antenna_spring", name: "Spring Antenna", icon: "📡", desc: "Classic wobbly signal antenna" },
    { id: "radar_dish", name: "Radar Dish", icon: "🛰️", desc: "Rotating deep-space scanner dish" },
    { id: "beanie_propeller", name: "Propeller Beanie", icon: "🚁", desc: "Spinning mini helicopter copter" },
    { id: "mech_horns", name: "Mech Horns", icon: "⚡", desc: "Aerodynamic racing horns" },
    { id: "solar_fin", name: "Solar Recharge Fins", icon: "☀️", desc: "Photovoltaic energy wings" },
  ];

  const DRIVE_OPTIONS = [
    { id: "two_wheel", name: "Dual Speed Wheels", icon: "🏎️", desc: "Agile balance steering motors" },
    { id: "tank_treads", name: "Heavy Tank Treads", icon: "🚜", desc: "All-terrain obstacle grip tracks" },
    { id: "hover_jets", name: "Plasma Hover Jets", icon: "🚀", desc: "Frictionless anti-gravity thrusters" },
  ];

  const ARM_OPTIONS = [
    { id: "standard_hands", name: "Standard Manipulators", icon: "🤖", desc: "Precise multi-purpose robot hands" },
    { id: "gripper_claw", name: "Power Gripper Claw", icon: "🦾", desc: "Motorized grabber for heavy scrap items" },
    { id: "magnet_tool", name: "Electromagnet Tool", icon: "🧲", desc: "Magnetic pulse coil for loose gears" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full bg-[#1e1e22] border-2 border-[#333338] rounded-2xl p-4 sm:p-6 shadow-xl">
      {/* LEFT: 3D / CANVAS BAY & INTERACTION */}
      <div className="lg:col-span-5 flex flex-col items-center justify-between bg-[#121214] border-2 border-[#333338] rounded-2xl p-6 shadow-inner relative overflow-hidden">
        <div className="w-full flex items-center justify-between z-10">
          <span className="text-xs font-mono text-[#00D1FF] font-bold bg-[#1e1e22] px-3 py-1 rounded-full border border-[#333338] flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5" /> WORKSHOP BAY 01
          </span>
          <div className="flex items-center gap-1.5 bg-[#2a2a2e] px-3.5 py-1 rounded-full border border-[#44444c] text-[#FFD700] font-black text-xs">
            <span>🪙 {scrapPoints} Scrap</span>
          </div>
        </div>

        {/* Robot Preview Canvas */}
        <div className="my-6 flex flex-col items-center">
          <RobotCanvas
            customization={customization}
            size="lg"
            isDancing={testAction === "dance"}
            expressionOverride={
              testAction === "laser"
                ? "laser"
                : testAction === "heart"
                ? "heart"
                : undefined
            }
          />
        </div>

        {/* Robot Rename Input */}
        <div className="w-full flex flex-col gap-1.5 z-10">
          <label className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Robot Companion Name:</label>
          <input
            type="text"
            value={customization.name}
            onChange={handleNameChange}
            maxLength={18}
            className="w-full bg-[#1e1e22] border border-[#404048] focus:border-[#FF6321] text-white font-bold text-sm px-3.5 py-2 rounded-xl outline-none transition"
            placeholder="e.g. Scrappy-9, Bolt, Sparky"
          />
        </div>

        {/* Test Move Buttons */}
        <div className="w-full mt-4 flex items-center justify-center gap-2 flex-wrap z-10">
          <button
            onClick={() => triggerTestMove("dance")}
            className="px-3 py-1.5 bg-[#2a2a2e] hover:bg-[#333338] border border-purple-500/40 text-purple-300 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            💃 Dance Spin
          </button>
          <button
            onClick={() => triggerTestMove("laser")}
            className="px-3 py-1.5 bg-[#2a2a2e] hover:bg-[#333338] border border-red-500/40 text-red-300 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            ⚡ Laser Eyes
          </button>
          <button
            onClick={() => triggerTestMove("heart")}
            className="px-3 py-1.5 bg-[#2a2a2e] hover:bg-[#333338] border border-pink-500/40 text-pink-300 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            💖 Love Eyes
          </button>
          <button
            onClick={() => triggerTestMove("honk")}
            className="px-3 py-1.5 bg-[#2a2a2e] hover:bg-[#333338] border border-[#FF6321]/40 text-[#FF6321] rounded-xl text-xs font-bold transition cursor-pointer"
          >
            📢 Honk Horn
          </button>
        </div>
      </div>

      {/* RIGHT: PART SELECTION TABS & CATALOG */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab("paint")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "paint" ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]" : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
            }`}
          >
            <Palette className="w-4 h-4" /> Paint Coat
          </button>
          <button
            onClick={() => setActiveTab("head")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "head" ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]" : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
            }`}
          >
            <Crown className="w-4 h-4" /> Antennas & Gear
          </button>
          <button
            onClick={() => setActiveTab("drive")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "drive" ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]" : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
            }`}
          >
            <Gauge className="w-4 h-4" /> Wheels & Treads
          </button>
          <button
            onClick={() => setActiveTab("arms")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "arms" ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]" : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
            }`}
          >
            <Wrench className="w-4 h-4" /> Arms & Claws
          </button>
        </div>

        {/* Options List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
          {activeTab === "paint" &&
            PAINT_OPTIONS.map((opt) => {
              const isSelected = customization.colorTheme === opt.id;
              return (
                <div
                  key={opt.id}
                  onClick={() => onCustomizationChange({ ...customization, colorTheme: opt.id })}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition ${
                    isSelected
                      ? "bg-[#2a2a2e] border-[#00D1FF] ring-2 ring-[#00D1FF]/40 shadow-[0_0_15px_rgba(0,209,255,0.2)]"
                      : "bg-[#18181c] border-[#333338] hover:border-[#404048]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg ${opt.color} shadow-md border border-white/20`} />
                    <div>
                      <h4 className="text-xs font-bold text-white">{opt.name}</h4>
                      <p className="text-[11px] text-zinc-400">{opt.desc}</p>
                    </div>
                  </div>
                  {isSelected && <Check className="w-5 h-5 text-[#00D1FF]" />}
                </div>
              );
            })}

          {activeTab === "head" &&
            HEAD_OPTIONS.map((opt) => {
              const isSelected = customization.headpiece === opt.id;
              return (
                <div
                  key={opt.id}
                  onClick={() => onCustomizationChange({ ...customization, headpiece: opt.id })}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition ${
                    isSelected
                      ? "bg-[#2a2a2e] border-[#00D1FF] ring-2 ring-[#00D1FF]/40 shadow-[0_0_15px_rgba(0,209,255,0.2)]"
                      : "bg-[#18181c] border-[#333338] hover:border-[#404048]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">{opt.name}</h4>
                      <p className="text-[11px] text-zinc-400">{opt.desc}</p>
                    </div>
                  </div>
                  {isSelected && <Check className="w-5 h-5 text-[#00D1FF]" />}
                </div>
              );
            })}

          {activeTab === "drive" &&
            DRIVE_OPTIONS.map((opt) => {
              const isSelected = customization.driveType === opt.id;
              return (
                <div
                  key={opt.id}
                  onClick={() => onCustomizationChange({ ...customization, driveType: opt.id })}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition ${
                    isSelected
                      ? "bg-[#2a2a2e] border-[#00D1FF] ring-2 ring-[#00D1FF]/40 shadow-[0_0_15px_rgba(0,209,255,0.2)]"
                      : "bg-[#18181c] border-[#333338] hover:border-[#404048]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">{opt.name}</h4>
                      <p className="text-[11px] text-zinc-400">{opt.desc}</p>
                    </div>
                  </div>
                  {isSelected && <Check className="w-5 h-5 text-[#00D1FF]" />}
                </div>
              );
            })}

          {activeTab === "arms" &&
            ARM_OPTIONS.map((opt) => {
              const isSelected = customization.armType === opt.id;
              return (
                <div
                  key={opt.id}
                  onClick={() => onCustomizationChange({ ...customization, armType: opt.id })}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition ${
                    isSelected
                      ? "bg-[#2a2a2e] border-[#00D1FF] ring-2 ring-[#00D1FF]/40 shadow-[0_0_15px_rgba(0,209,255,0.2)]"
                      : "bg-[#18181c] border-[#333338] hover:border-[#404048]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">{opt.name}</h4>
                      <p className="text-[11px] text-zinc-400">{opt.desc}</p>
                    </div>
                  </div>
                  {isSelected && <Check className="w-5 h-5 text-[#00D1FF]" />}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
