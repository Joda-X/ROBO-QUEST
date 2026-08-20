import React, { useState } from "react";
import { ActionCard, CardCategory } from "../types";
import { ACTION_CARD_CATALOG } from "../data/actionCardsData";
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Trash2,
  Code2,
  Sparkles,
  ArrowUp,
  RotateCw,
  ArrowDown,
  Radio,
  Repeat,
  Clock,
  Smile,
  Zap,
  Heart,
  Volume2,
  Flame,
  Megaphone,
  Hand,
  Magnet,
  Layers,
  HelpCircle
} from "lucide-react";

interface ActionCardBuilderProps {
  sequence: ActionCard[];
  onSequenceChange: (cards: ActionCard[]) => void;
  onRun: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
  isRunning: boolean;
  isPaused: boolean;
  currentStepIndex: number;
  speed: number;
  onSpeedChange: (speed: number) => void;
  suggestedMaxCards?: number;
}

export const ActionCardBuilder: React.FC<ActionCardBuilderProps> = ({
  sequence,
  onSequenceChange,
  onRun,
  onPause,
  onStep,
  onReset,
  isRunning,
  isPaused,
  currentStepIndex,
  speed,
  onSpeedChange,
  suggestedMaxCards = 8,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CardCategory | "all">("all");
  const [showCodeView, setShowCodeView] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState<"python" | "cpp" | "microbit">("python");
  const [hoveredCard, setHoveredCard] = useState<ActionCard | null>(null);

  // Icon mapper helper
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "ArrowUp": return <ArrowUp className="w-5 h-5" />;
      case "RotateCw": return <RotateCw className="w-5 h-5" />;
      case "RotateCcw": return <RotateCcw className="w-5 h-5" />;
      case "ArrowDown": return <ArrowDown className="w-5 h-5" />;
      case "Radio": return <Radio className="w-5 h-5" />;
      case "Repeat": return <Repeat className="w-5 h-5" />;
      case "Clock": return <Clock className="w-5 h-5" />;
      case "Smile": return <Smile className="w-5 h-5" />;
      case "Zap": return <Zap className="w-5 h-5" />;
      case "Heart": return <Heart className="w-5 h-5" />;
      case "Volume2": return <Volume2 className="w-5 h-5" />;
      case "Flame": return <Flame className="w-5 h-5" />;
      case "Megaphone": return <Megaphone className="w-5 h-5" />;
      case "Hand": return <Hand className="w-5 h-5" />;
      case "Magnet": return <Magnet className="w-5 h-5" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  const filteredCatalog = ACTION_CARD_CATALOG.filter(
    (c) => selectedCategory === "all" || c.category === selectedCategory
  );

  const addCard = (card: ActionCard) => {
    const newCard: ActionCard = {
      ...card,
      id: `${card.type}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    onSequenceChange([...sequence, newCard]);
  };

  const removeCard = (index: number) => {
    const next = [...sequence];
    next.splice(index, 1);
    onSequenceChange(next);
  };

  const clearSequence = () => {
    onSequenceChange([]);
    onReset();
  };

  // Compile full code string for Python / C++ view
  const generateFullCode = () => {
    if (sequence.length === 0) return "# Drag or click action cards to build your program!\n";

    if (codeLanguage === "python") {
      let code = "# Scrappy-9 Autonomous Mission Script\nimport roboquest\n\nrobot = roboquest.ScrapBot()\nmotor = robot.motors\nsonar = robot.ultrasonic\nscreen = robot.display\nbuzzer = robot.speaker\n\ndef main():\n";
      sequence.forEach((card, idx) => {
        const lines = card.pythonCode.split("\n");
        lines.forEach(l => {
          code += `    ${l}  # Step ${idx + 1}: ${card.name}\n`;
        });
      });
      code += "\nif __name__ == '__main__':\n    main()\n";
      return code;
    } else if (codeLanguage === "cpp") {
      let code = "// Arduino / ESP32 ScrapBot Firmware\n#include <RoboQuest.h>\n\nScrapBot robot;\n\nvoid setup() {\n  robot.begin();\n}\n\nvoid loop() {\n";
      sequence.forEach((card, idx) => {
        const lines = card.cppCode.split("\n");
        lines.forEach(l => {
          code += `  ${l}  // Step ${idx + 1}\n`;
        });
      });
      code += "  delay(2000);\n}\n";
      return code;
    } else {
      let code = "// BBC micro:bit MakeCode JavaScript / Blocks\ninput.onButtonPressed(Button.A, function () {\n";
      sequence.forEach((card, idx) => {
        const lines = card.microbitCode.split("\n");
        lines.forEach(l => {
          code += `    ${l}\n`;
        });
      });
      code += "})\n";
      return code;
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full bg-[#1e1e22] border-2 border-[#333338] rounded-2xl p-4 sm:p-5 shadow-xl">
      {/* HEADER CONTROLS */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#333338] pb-4">
        {/* Left Execution Buttons */}
        <div className="flex items-center gap-2">
          {!isRunning || isPaused ? (
            <button
              onClick={onRun}
              disabled={sequence.length === 0}
              className="flex items-center gap-2 bg-[#00D1FF] hover:bg-[#3de0ff] active:scale-95 disabled:opacity-40 text-black font-black uppercase tracking-wider text-xs px-4 py-2.5 rounded-xl shadow-[0_0_20px_rgba(0,209,255,0.4)] transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-black" />
              <span>{isPaused ? "RESUME" : "RUN CODE"}</span>
            </button>
          ) : (
            <button
              onClick={onPause}
              className="flex items-center gap-2 bg-[#FF6321] hover:bg-[#ff773d] active:scale-95 text-white font-black uppercase tracking-wider text-xs px-4 py-2.5 rounded-xl shadow-[0_0_15px_rgba(255,99,33,0.4)] transition cursor-pointer"
            >
              <Pause className="w-4 h-4 fill-white" />
              <span>PAUSE</span>
            </button>
          )}

          <button
            onClick={onStep}
            disabled={sequence.length === 0 || isRunning}
            className="flex items-center gap-1.5 bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 disabled:opacity-40 text-[#00D1FF] font-bold text-xs px-3.5 py-2.5 rounded-xl border border-[#404048] transition cursor-pointer"
            title="Step-by-step single card execution"
          >
            <StepForward className="w-4 h-4" />
            <span className="hidden sm:inline">STEP</span>
          </button>

          <button
            onClick={onReset}
            className="flex items-center gap-1.5 bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 text-zinc-300 font-bold text-xs px-3 py-2.5 rounded-xl border border-[#404048] transition cursor-pointer"
            title="Reset robot to starting position"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">RESET</span>
          </button>
        </div>

        {/* Speed Controls */}
        <div className="flex items-center gap-1.5 bg-[#121214] p-1 rounded-xl border border-[#333338] text-xs">
          <span className="text-zinc-500 font-semibold px-2">Speed:</span>
          <button
            onClick={() => onSpeedChange(1200)}
            className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
              speed === 1200 ? "bg-[#00D1FF] text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            🐢 Slow
          </button>
          <button
            onClick={() => onSpeedChange(600)}
            className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
              speed === 600 ? "bg-[#00D1FF] text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            🤖 Normal
          </button>
          <button
            onClick={() => onSpeedChange(250)}
            className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
              speed === 250 ? "bg-[#00D1FF] text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            🚀 Fast
          </button>
        </div>

        {/* Right Toggle Code / Action Cards */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCodeView(!showCodeView)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
              showCodeView
                ? "bg-[#FF6321] border-[#ff834d] text-white shadow-[0_0_15px_rgba(255,99,33,0.35)]"
                : "bg-[#2a2a2e] border-[#404048] text-zinc-300 hover:text-white"
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>{showCodeView ? "VIEW CARDS" : "PEEK CODE"}</span>
          </button>

          {sequence.length > 0 && (
            <button
              onClick={clearSequence}
              className="p-2 rounded-xl bg-[#2a2a2e] hover:bg-red-950 hover:text-red-400 text-zinc-400 border border-[#404048] transition cursor-pointer"
              title="Clear all cards"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* CODE VIEW OR CARD SEQUENCE */}
      {showCodeView ? (
        /* Real Code Behind the Curtain */
        <div className="flex flex-col gap-3 bg-[#121214] border border-[#333338] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-400">Target Language:</span>
              <div className="flex gap-1 bg-[#1e1e22] p-1 rounded-lg border border-[#333338]">
                <button
                  onClick={() => setCodeLanguage("python")}
                  className={`px-2.5 py-0.5 rounded text-xs font-bold transition ${
                    codeLanguage === "python" ? "bg-[#00D1FF] text-black" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Python (Raspberry Pi/LEGO)
                </button>
                <button
                  onClick={() => setCodeLanguage("cpp")}
                  className={`px-2.5 py-0.5 rounded text-xs font-bold transition ${
                    codeLanguage === "cpp" ? "bg-[#00D1FF] text-black" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  C++ (Arduino)
                </button>
                <button
                  onClick={() => setCodeLanguage("microbit")}
                  className={`px-2.5 py-0.5 rounded text-xs font-bold transition ${
                    codeLanguage === "microbit" ? "bg-[#00D1FF] text-black" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  micro:bit
                </button>
              </div>
            </div>
            <span className="text-[11px] text-[#00D1FF] font-mono flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Auto-Generated Real Syntax
            </span>
          </div>

          <pre className="font-mono text-xs sm:text-sm text-emerald-400 bg-[#18181c] p-3 rounded-lg overflow-x-auto border border-[#333338] leading-relaxed max-h-56">
            <code>{generateFullCode()}</code>
          </pre>
        </div>
      ) : (
        /* ACTION CARD TIMELINE */
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold px-1">
            <span className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#00D1FF]" />
              <span>Program Sequence Timeline ({sequence.length} / {suggestedMaxCards} suggested)</span>
            </span>
            {sequence.length > suggestedMaxCards && (
              <span className="text-[#FFD700] text-[11px]">
                Tip: Try using Loop blocks to complete with fewer cards!
              </span>
            )}
          </div>

          <div className="min-h-[105px] max-h-[145px] overflow-x-auto flex items-center gap-2.5 p-3 bg-[#121214] border-2 border-[#333338] rounded-xl scrollbar-thin">
            {sequence.length === 0 ? (
              <div className="w-full flex flex-col items-center justify-center text-zinc-500 text-xs py-4">
                <span className="font-bold text-zinc-400 mb-1">Your timeline is empty!</span>
                <span>Click any Action Card from the toolbox below to program Scrappy.</span>
              </div>
            ) : (
              sequence.map((card, idx) => {
                const isActive = isRunning && currentStepIndex === idx;

                return (
                  <div
                    key={card.id}
                    className={`group relative flex-shrink-0 flex flex-col items-center justify-between w-24 h-24 rounded-xl p-2 bg-[#2a2a2e] border-2 text-white shadow-md transition-all duration-200 ${
                      isActive
                        ? "border-[#00D1FF] ring-4 ring-[#00D1FF]/40 scale-105 shadow-[0_0_20px_rgba(0,209,255,0.5)] animate-pulse"
                        : "border-[#404048] hover:border-[#666] hover:scale-105"
                    }`}
                  >
                    {/* Step Number Tag */}
                    <div className="w-full flex items-center justify-between">
                      <span className="text-[10px] font-black bg-[#FF6321] text-white px-1.5 py-0.5 rounded shadow-sm">
                        #{idx + 1}
                      </span>
                      <button
                        onClick={() => removeCard(idx)}
                        className="opacity-0 group-hover:opacity-100 bg-red-600 hover:bg-red-500 text-white rounded-full p-0.5 transition cursor-pointer"
                        title="Remove block"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Icon */}
                    <div className="my-auto text-[#00D1FF] drop-shadow">{getIcon(card.iconName)}</div>

                    {/* Label */}
                    <span className="text-[10px] font-bold text-center leading-tight truncate w-full text-zinc-200">
                      {card.name}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* CARD TOOLBOX */}
      <div className="flex flex-col gap-3 pt-2">
        {/* Category Filter Pills */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {(
              [
                { id: "all", label: "✨ All Cards" },
                { id: "motion", label: "🚀 Drive & Motion" },
                { id: "sensor", label: "👁️ Sensors & Sonar" },
                { id: "logic", label: "🧠 Loops & Logic" },
                { id: "display", label: "💡 Face & Lights" },
                { id: "sound", label: "🎵 Beeps & Tunes" },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#FF6321] text-white shadow-[0_0_10px_rgba(255,99,33,0.35)]"
                    : "bg-[#2a2a2e] text-zinc-400 hover:text-white hover:bg-[#333338] border border-[#404048]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="text-[11px] text-zinc-500 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Click cards to add to timeline</span>
          </div>
        </div>

        {/* Action Cards Library Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-[220px] overflow-y-auto pr-1">
          {filteredCatalog.map((card) => (
            <button
              key={card.id}
              onClick={() => addCard(card)}
              onMouseEnter={() => setHoveredCard(card)}
              onMouseLeave={() => setHoveredCard(null)}
              className="group flex flex-col items-start justify-between p-3 rounded-xl bg-[#2a2a2e] hover:bg-[#323238] text-white shadow-md hover:border-[#FF6321]/60 hover:shadow-[0_0_12px_rgba(255,99,33,0.2)] hover:scale-102 active:scale-95 transition-all text-left border border-[#404048] cursor-pointer h-24"
            >
              <div className="flex items-center justify-between w-full">
                <div className="p-1.5 rounded-lg bg-[#1e1e22] text-[#00D1FF] border border-[#333338]">{getIcon(card.iconName)}</div>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-[#121214] px-1.5 py-0.5 rounded text-zinc-400 border border-[#333338]">
                  {card.category}
                </span>
              </div>
              <span className="text-xs font-black leading-snug drop-shadow-sm line-clamp-1 text-zinc-200 group-hover:text-white">
                {card.name}
              </span>
            </button>
          ))}
        </div>

        {/* Hovered Card Tooltip / Explain */}
        {hoveredCard && (
          <div className="bg-[#121214] border border-[#00D1FF]/40 rounded-xl p-2.5 flex items-center justify-between text-xs text-zinc-300 animate-in fade-in">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#00D1FF]">{hoveredCard.name}:</span>
              <span>{hoveredCard.description}</span>
            </div>
            <span className="text-[10px] font-mono text-[#FF6321] bg-[#FF6321]/15 px-2 py-0.5 rounded border border-[#FF6321]/40">
              Python: {hoveredCard.pythonCode.split("\n")[0]}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
