import React from "react";
import { Badge, ParentReport } from "../types";
import { ShieldCheck, Award, Clock, BatteryCharging, CheckCircle, Printer, X, BookOpen } from "lucide-react";

interface ParentDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  report: ParentReport;
  badges: Badge[];
  robotName: string;
  onSetScreenLimit: (minutes: number) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  isOpen,
  onClose,
  report,
  badges,
  robotName,
  onSetScreenLimit,
}) => {
  if (!isOpen) return null;

  const handlePrintCertificate = () => {
    window.print();
  };

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-[#1e1e22] border-2 border-[#333338] rounded-2xl shadow-2xl p-5 sm:p-6 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#333338] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#121214] text-[#00D1FF] border border-[#333338]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                Parent & Educator Portal
                <span className="text-[10px] font-bold bg-[#121214] text-[#00D1FF] border border-[#00D1FF]/40 px-2 py-0.5 rounded-full">
                  COPPA SAFE
                </span>
              </h3>
              <p className="text-xs text-zinc-400">
                Track computer science learning milestones, screen wellness, and certificates!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-xl bg-[#2a2a2e] hover:bg-[#333338] border border-[#404048] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto pr-1 py-4 flex flex-col gap-5">
          {/* TOP METRICS ROW */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#121214] border border-[#333338] p-3.5 rounded-xl flex flex-col">
              <span className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#00D1FF]" /> Play Time
              </span>
              <span className="text-xl font-black text-white mt-1">
                {Math.floor(report.totalPlayTimeSeconds / 60)} min
              </span>
              <span className="text-[10px] text-zinc-500 mt-0.5">Active session</span>
            </div>

            <div className="bg-[#121214] border border-[#333338] p-3.5 rounded-xl flex flex-col">
              <span className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Challenges
              </span>
              <span className="text-xl font-black text-white mt-1">
                {report.missionsCompleted} solved
              </span>
              <span className="text-[10px] text-zinc-500 mt-0.5">Missions completed</span>
            </div>

            <div className="bg-[#121214] border border-[#333338] p-3.5 rounded-xl flex flex-col">
              <span className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#FFD700]" /> Badges Earned
              </span>
              <span className="text-xl font-black text-white mt-1">
                {unlockedBadgesCount} / {badges.length}
              </span>
              <span className="text-[10px] text-zinc-500 mt-0.5">Robotics honors</span>
            </div>

            <div className="bg-[#121214] border border-[#333338] p-3.5 rounded-xl flex flex-col">
              <span className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-[#FF6321]" /> Code Lines
              </span>
              <span className="text-xl font-black text-white mt-1">
                {report.linesOfCodeEquivalent} lines
              </span>
              <span className="text-[10px] text-zinc-500 mt-0.5">Python/C++ equiv</span>
            </div>
          </div>

          {/* COMPUTER SCIENCE CONCEPTS MASTERED */}
          <div className="flex flex-col gap-3 bg-[#121214] border border-[#333338] rounded-xl p-4">
            <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#00D1FF]" /> Key Robotics & CS Concepts Learned
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  name: "Algorithmic Sequence",
                  desc: "Ordering instructions in precise chronological order.",
                  level: 3,
                },
                {
                  name: "Loops & Iteration",
                  desc: "Compressing code patterns to repeat actions efficiently.",
                  level: 2,
                },
                {
                  name: "Ultrasonic Sonar Sensing",
                  desc: "Using distance sensors to navigate around walls.",
                  level: 2,
                },
                {
                  name: "Event-Driven Robotics",
                  desc: "Conditionals, motor pulse width modulation (PWM), and servos.",
                  level: 2,
                },
              ].map((concept, idx) => (
                <div key={idx} className="bg-[#1e1e22] border border-[#333338] p-3 rounded-xl flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{concept.name}</span>
                    <span className="text-[10px] font-mono text-[#00D1FF] bg-[#121214] px-2 py-0.5 rounded border border-[#00D1FF]/40">
                      Level {concept.level} Mastered
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">{concept.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* SCREEN TIME WELLNESS SETTING */}
          <div className="bg-[#121214] border border-[#333338] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#1e1e22] text-[#FF6321] border border-[#333338]">
                <BatteryCharging className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">"Robot Battery Low" Break Reminder</h4>
                <p className="text-[11px] text-zinc-400">
                  Gently prompts your child to take a fun outdoor or water break after set playtime.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {[30, 45, 60].map((mins) => (
                <button
                  key={mins}
                  onClick={() => onSetScreenLimit(mins)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    report.screenTimeLimitMinutes === mins
                      ? "bg-[#FF6321] text-white shadow-[0_0_10px_rgba(255,99,33,0.35)]"
                      : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          {/* PRINTABLE CERTIFICATE CARD */}
          <div className="bg-[#121214] border-2 border-[#FFD700]/50 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-[#FFD700]" />
              <div>
                <h4 className="text-xs font-bold text-[#FFD700]">Official "Master Scrap Mechanic" Certificate</h4>
                <p className="text-[11px] text-zinc-400">
                  Print a personalized achievement certificate for {robotName}'s builder!
                </p>
              </div>
            </div>

            <button
              onClick={handlePrintCertificate}
              className="bg-[#FFD700] hover:bg-yellow-400 active:scale-95 text-black font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-[0_0_15px_rgba(255,215,0,0.35)]"
            >
              <Printer className="w-4 h-4" /> Print Certificate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
