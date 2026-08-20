import React, { useState } from "react";
import { Mission, RobotCustomization } from "../types";
import { soundFx } from "../utils/audioSynthesizer";
import {
  Bot,
  Send,
  Sparkles,
  HelpCircle,
  Lightbulb,
  Wand2,
  Smile,
  Volume2,
  X,
  PlusCircle
} from "lucide-react";

interface CompanionAiChatProps {
  customization: RobotCustomization;
  currentMission?: Mission;
  onCustomMissionCreated?: (mission: Mission) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: "user" | "scrappy";
  text: string;
  mood?: "happy" | "thinking" | "surprised";
}

export const CompanionAiChat: React.FC<CompanionAiChatProps> = ({
  customization,
  currentMission,
  onCustomMissionCreated,
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-0",
      sender: "scrappy",
      text: `*Beep boop whirrr!* Hey there, Captain Mechanic! I'm ${customization.name || "Scrappy-9"}! Ask me anything about robotics, sensors, or ask for a hint on your current mission!`,
      mood: "happy",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showMissionCrafter, setShowMissionCrafter] = useState(false);
  const [missionPrompt, setMissionPrompt] = useState("");
  const [isCraftingMission, setIsCraftingMission] = useState(false);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: "user-" + Date.now(),
      sender: "user",
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);
    soundFx.playRobotChirp();

    try {
      const res = await fetch("/api/gemini/companion-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          missionContext: currentMission
            ? `Mission: ${currentMission.title}, Objective: ${currentMission.objective}, Hint: ${currentMission.hint}`
            : "Scrap Workshop Free-Play",
          robotState: { name: customization.name, theme: customization.colorTheme },
        }),
      });

      const data = await res.json();
      const botMsg: ChatMessage = {
        id: "scrappy-" + Date.now(),
        sender: "scrappy",
        text: data.reply || "*Bzzzt!* My gears are spinning! Try adding a Turn card!",
        mood: data.mood || "happy",
      };
      setMessages((prev) => [...prev, botMsg]);
      soundFx.speakRobot(botMsg.text);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: "scrappy-" + Date.now(),
          sender: "scrappy",
          text: "*Whirrr!* My radio antenna hit static, but I'm ready to roll! Keep testing those awesome action cards!",
          mood: "happy",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCraftMission = async () => {
    if (!missionPrompt.trim() || isCraftingMission) return;
    setIsCraftingMission(true);
    soundFx.playSonarPing();

    try {
      const res = await fetch("/api/gemini/mission-crafter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themePrompt: missionPrompt }),
      });

      const data = await res.json();
      if (data.mission && onCustomMissionCreated) {
        onCustomMissionCreated(data.mission);
        setShowMissionCrafter(false);
        setMissionPrompt("");
        soundFx.playVictoryFanfare();
        onClose();
      }
    } catch {
      soundFx.playCollision();
    } finally {
      setIsCraftingMission(false);
    }
  };

  const QUICK_QUESTIONS = [
    "Give me a hint for this level!",
    "How does an Ultrasonic Sensor work?",
    "Why do robots use loops?",
    "Tell me a funny robot joke!",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-[#1e1e22] border-2 border-[#333338] rounded-2xl shadow-2xl p-5 flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#333338] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#121214] text-[#00D1FF] border border-[#333338]">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-1.5">
                <span>{customization.name || "Scrappy-9"} Co-Pilot</span>
                <span className="text-[10px] font-bold bg-[#121214] text-[#00D1FF] border border-[#00D1FF]/40 px-2 py-0.5 rounded-full">
                  AI ASSIST
                </span>
              </h3>
              <p className="text-xs text-zinc-400">Ask coding questions or create custom story missions!</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-xl bg-[#2a2a2e] hover:bg-[#333338] border border-[#404048] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Mission Crafter Toggle Banner */}
        <div className="mt-3 bg-[#121214] border border-[#FF6321]/40 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-[#FF6321]" />
            <span className="text-xs font-bold text-zinc-200">
              Want a custom adventure? Have Scrappy generate a unique mission!
            </span>
          </div>
          <button
            onClick={() => setShowMissionCrafter(!showMissionCrafter)}
            className="px-3 py-1.5 bg-[#FF6321] hover:bg-[#ff773d] active:scale-95 text-white text-xs font-black rounded-xl transition cursor-pointer shadow-[0_0_10px_rgba(255,99,33,0.35)]"
          >
            {showMissionCrafter ? "Close Maker" : "Create Mission"}
          </button>
        </div>

        {/* Mission Crafter Input Box */}
        {showMissionCrafter && (
          <div className="mt-2 bg-[#121214] border border-[#FF6321]/50 rounded-xl p-3 flex flex-col gap-2 animate-in fade-in">
            <label className="text-xs text-[#FF6321] font-bold">
              Describe your dream mission (e.g. "Escape a volcanic cavern full of ruby crystals" or "Deliver scrap pizza"):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={missionPrompt}
                onChange={(e) => setMissionPrompt(e.target.value)}
                placeholder="Type your story idea..."
                className="flex-1 bg-[#1e1e22] border border-[#404048] text-white text-xs px-3 py-2 rounded-xl outline-none focus:border-[#FF6321]"
              />
              <button
                onClick={handleCraftMission}
                disabled={isCraftingMission || !missionPrompt.trim()}
                className="bg-[#FF6321] hover:bg-[#ff773d] disabled:opacity-40 text-white font-black text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-[0_0_12px_rgba(255,99,33,0.35)]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isCraftingMission ? "Building..." : "Generate!"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto py-3 pr-1 flex flex-col gap-3 min-h-[220px]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                msg.sender === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  msg.sender === "user"
                    ? "bg-[#00D1FF] text-black font-black"
                    : "bg-[#2a2a2e] text-[#00D1FF] border border-[#404048]"
                }`}
              >
                {msg.sender === "user" ? "ME" : "🤖"}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-[#00D1FF] text-black font-semibold rounded-tr-none shadow-md"
                    : "bg-[#2a2a2e] text-zinc-200 border border-[#404048] rounded-tl-none shadow-md"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-zinc-400 italic">
              <span className="w-2 h-2 rounded-full bg-[#00D1FF] animate-ping" />
              <span>Scrappy is calculating answer...</span>
            </div>
          )}
        </div>

        {/* Quick Questions */}
        <div className="pt-2 border-t border-[#333338] flex items-center gap-1.5 overflow-x-auto pb-2">
          {QUICK_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="whitespace-nowrap px-2.5 py-1 rounded-xl bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 text-zinc-300 hover:text-white text-[11px] font-medium border border-[#404048] transition cursor-pointer"
            >
              💡 {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Ask Scrappy anything..."
            className="flex-1 bg-[#121214] border border-[#333338] focus:border-[#00D1FF] text-white text-xs px-3.5 py-2.5 rounded-xl outline-none transition"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || isLoading}
            className="bg-[#00D1FF] hover:bg-[#3be0ff] active:scale-95 disabled:opacity-40 text-black font-black p-2.5 rounded-xl transition cursor-pointer shadow-[0_0_12px_rgba(0,209,255,0.35)]"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
