import React from "react";
import { Direction, GridItem, Obstacle, RobotCustomization } from "../types";
import { Zap, ShieldAlert, Sparkles, Heart } from "lucide-react";

interface SimulatorGridProps {
  gridWidth: number;
  gridHeight: number;
  robotPos: { x: number; y: number; dir: Direction };
  target: { x: number; y: number };
  obstacles: Obstacle[];
  items: GridItem[];
  pathHistory: { x: number; y: number }[];
  isSonarActive?: boolean;
  theme?: string;
  customization: RobotCustomization;
  collisionPos?: { x: number; y: number } | null;
  onCellClick?: (x: number, y: number) => void;
  isSandboxMode?: boolean;
}

export const SimulatorGrid: React.FC<SimulatorGridProps> = ({
  gridWidth,
  gridHeight,
  robotPos,
  target,
  obstacles,
  items,
  pathHistory,
  isSonarActive = false,
  theme = "junkyard",
  customization,
  collisionPos,
  onCellClick,
  isSandboxMode = false,
}) => {
  // Theme backgrounds and grid styling
  const getThemeBg = () => {
    switch (theme) {
      case "cave":
        return "bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-900 border-indigo-900/60";
      case "space":
        return "bg-gradient-to-br from-slate-950 via-purple-950/60 to-slate-900 border-purple-900/60";
      case "neon_city":
        return "bg-gradient-to-br from-slate-950 via-emerald-950/50 to-slate-900 border-emerald-900/60";
      case "junkyard":
      default:
        return "bg-gradient-to-br from-slate-950 via-amber-950/40 to-slate-900 border-amber-900/40";
    }
  };

  const getRotationDegrees = (dir: Direction) => {
    switch (dir) {
      case 0: return 0; // North
      case 1: return 90; // East
      case 2: return 180; // South
      case 3: return 270; // West
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border-2 border-[#333338] shadow-xl p-4 sm:p-6 select-none flex flex-col items-center justify-center min-h-[380px] bg-[#1e1e22]">
      {/* Grid Canvas Wrapper */}
      <div className={`relative rounded-xl border border-[#333338] p-2.5 sm:p-4 shadow-inner ${getThemeBg()}`}>
        {/* Background Grid Pattern */}
        <div
          className="grid gap-1 sm:gap-2"
          style={{
            gridTemplateColumns: `repeat(${gridWidth}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridHeight}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: gridHeight }).map((_, y) =>
            Array.from({ length: gridWidth }).map((_, x) => {
              const isTarget = target.x === x && target.y === y;
              const isObstacle = obstacles.find((o) => o.x === x && o.y === y);
              const item = items.find((i) => i.x === x && i.y === y && !i.collected);
              const isRobotHere = robotPos.x === x && robotPos.y === y;
              const isPath = pathHistory.some((p) => p.x === x && p.y === y);
              const isCollision = collisionPos && collisionPos.x === x && collisionPos.y === y;

              return (
                <div
                  key={`${x}-${y}`}
                  onClick={() => onCellClick && onCellClick(x, y)}
                  className={`relative w-12 h-12 sm:w-16 sm:h-16 rounded-xl border flex items-center justify-center transition-all duration-200 ${
                    isCollision
                      ? "border-[#FF6321] bg-[#FF6321]/20 animate-pulse ring-2 ring-[#FF6321]"
                      : isTarget
                      ? "border-[#FFD700]/80 bg-[#FFD700]/15 shadow-[0_0_15px_rgba(255,215,0,0.25)]"
                      : isPath
                      ? "border-[#00D1FF]/40 bg-[#00D1FF]/10"
                      : "border-[#2a2a2e] bg-[#18181c] hover:border-[#404048]"
                  } ${isSandboxMode ? "cursor-pointer hover:scale-105" : ""}`}
                >
                  {/* Grid Coordinate Label */}
                  <span className="absolute top-1 left-1.5 text-[9px] font-mono text-zinc-600 select-none">
                    {x},{y}
                  </span>

                  {/* Ghost-Code Trail Footprint */}
                  {isPath && !isRobotHere && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#00D1FF] shadow-[0_0_8px_rgba(0,209,255,0.8)] animate-pulse" />
                  )}

                  {/* Target Pad (Signal Beacon) */}
                  {isTarget && !isRobotHere && (
                    <div className="relative flex flex-col items-center justify-center">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#FFD700] to-yellow-200 border border-yellow-200 flex items-center justify-center shadow-[0_0_12px_rgba(255,215,0,0.5)] animate-bounce">
                        <Sparkles className="w-4 h-4 text-black" />
                      </div>
                      <span className="text-[8px] font-black tracking-widest text-[#FFD700] uppercase mt-0.5">
                        GOAL
                      </span>
                    </div>
                  )}

                  {/* Obstacle Items */}
                  {isObstacle && (
                    <div className="relative flex flex-col items-center justify-center animate-in fade-in">
                      {isObstacle.type === "laser_gate" ? (
                        <div className="w-8 h-8 rounded-lg bg-red-950 border border-red-500 flex items-center justify-center shadow-md shadow-red-500/50">
                          <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
                        </div>
                      ) : isObstacle.type === "rock" ? (
                        <div className="w-8 h-8 rounded-full bg-[#2a2a2e] border-2 border-[#404048] flex items-center justify-center text-zinc-300 text-xs font-black shadow-md">
                          🪨
                        </div>
                      ) : (
                        // Scrap Pile
                        <div className="w-9 h-9 rounded-lg bg-[#2a2a2e] border border-[#FF6321]/60 flex items-center justify-center text-[#FF6321] text-base shadow-md">
                          ⚙️
                        </div>
                      )}
                    </div>
                  )}

                  {/* Collectible Items */}
                  {item && (
                    <div className="relative flex flex-col items-center justify-center animate-bounce">
                      {item.type === "battery" ? (
                        <div className="w-7 h-7 rounded-md bg-gradient-to-t from-cyan-600 to-teal-400 border border-cyan-200 flex items-center justify-center shadow-md shadow-cyan-500/50">
                          <Zap className="w-4 h-4 text-slate-950 fill-slate-950" />
                        </div>
                      ) : item.type === "puppy" ? (
                        <div className="w-8 h-8 rounded-full bg-pink-900 border border-pink-400 flex items-center justify-center text-sm shadow-lg shadow-pink-500/40">
                          🐶
                          <Heart className="w-2.5 h-2.5 text-pink-400 fill-pink-400 absolute -top-1 -right-1 animate-ping" />
                        </div>
                      ) : item.type === "crystal" ? (
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-400 border border-purple-200 flex items-center justify-center text-sm shadow-md shadow-purple-500/50">
                          💎
                        </div>
                      ) : (
                        // Gear Coin
                        <div className="w-7 h-7 rounded-full bg-yellow-500 border border-yellow-200 flex items-center justify-center text-xs font-black text-slate-950 shadow-md">
                          🪙
                        </div>
                      )}
                    </div>
                  )}

                  {/* Robot Position on Grid */}
                  {isRobotHere && (
                    <div className="relative z-10 flex items-center justify-center">
                      {/* Ultrasonic Sonar Radar Waves (when active) */}
                      {isSonarActive && (
                        <div className="absolute -inset-4 rounded-full border-2 border-emerald-400/80 animate-ping pointer-events-none" />
                      )}

                      {/* Animated Robot Avatar on Grid */}
                      <div
                        className="transition-transform duration-300 ease-out flex items-center justify-center"
                        style={{
                          transform: `rotate(${getRotationDegrees(robotPos.dir)}deg)`,
                        }}
                      >
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-cyan-400 shadow-lg shadow-cyan-500/50 flex flex-col items-center justify-center relative">
                          {/* Heading Pointer (Nose) */}
                          <div className="w-2 h-2 bg-cyan-300 rotate-45 absolute -top-1.5 rounded-xs shadow-[0_0_8px_#22d3ee]" />

                          {/* Face Matrix LED */}
                          <div className="flex space-x-1.5 items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_4px_#22d3ee] animate-pulse" />
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_4px_#22d3ee] animate-pulse" />
                          </div>

                          {/* Body Color Stripe */}
                          <div
                            className={`w-6 h-1 rounded-full mt-1 ${
                              customization.colorTheme === "neon_lime"
                                ? "bg-emerald-400"
                                : customization.colorTheme === "rust_orange"
                                ? "bg-orange-400"
                                : customization.colorTheme === "cosmic_purple"
                                ? "bg-purple-400"
                                : customization.colorTheme === "gold_champ"
                                ? "bg-yellow-400"
                                : customization.colorTheme === "crimson_fire"
                                ? "bg-red-400"
                                : "bg-cyan-400"
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Grid Legend & Status Footer */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400 font-medium">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee]" />
          <span>{customization.name || "Scrappy"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-amber-400 shadow-[0_0_6px_#f59e0b]" />
          <span>Beacon Goal</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-teal-400 shadow-[0_0_6px_#14b8a6]" />
          <span>Energy Cells</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-slate-600" />
          <span>Scrap Obstacle</span>
        </div>
      </div>
    </div>
  );
};
