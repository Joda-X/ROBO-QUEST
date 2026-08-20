import React, { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import {
  ActionCard,
  Badge,
  Direction,
  GridItem,
  Mission,
  Obstacle,
  ParentReport,
  RobotCustomization,
} from "./types";
import { STORY_MISSIONS, INITIAL_BADGES } from "./data/missionsData";
import { RobotCanvas } from "./components/RobotCanvas";
import { SimulatorGrid } from "./components/SimulatorGrid";
import { ActionCardBuilder } from "./components/ActionCardBuilder";
import { ScrapWorkshop } from "./components/ScrapWorkshop";
import { GhostCodeAR } from "./components/GhostCodeAR";
import { HardwareBridgeModal } from "./components/HardwareBridgeModal";
import { CompanionAiChat } from "./components/CompanionAiChat";
import { ParentDashboard } from "./components/ParentDashboard";
import { soundFx } from "./utils/audioSynthesizer";
import {
  Bot,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Cpu,
  Shield,
  Layers,
  Wrench,
  Eye,
  Compass,
  Zap,
  HelpCircle,
  CheckCircle2,
  RotateCcw,
  ChevronRight,
  FlaskConical,
  Award
} from "lucide-react";

export default function App() {
  // Navigation View
  const [activeTab, setActiveTab] = useState<"missions" | "workshop" | "ar" | "sandbox">("missions");

  // Robot Customization State
  const [customization, setCustomization] = useState<RobotCustomization>({
    name: "Scrappy-9",
    colorTheme: "cyber_cyan",
    eyeStyle: "happy_dots",
    headpiece: "antenna_spring",
    driveType: "two_wheel",
    armType: "standard_hands",
    soundPack: "cute_chirps",
  });

  // Scrap Points & Badges
  const [scrapPoints, setScrapPoints] = useState(250);
  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);

  // Missions State
  const [missionsList, setMissionsList] = useState<Mission[]>(STORY_MISSIONS);
  const [currentMissionIndex, setCurrentMissionIndex] = useState(0);
  const currentMission = missionsList[currentMissionIndex] || STORY_MISSIONS[0];

  // Active Code Sequence
  const [sequence, setSequence] = useState<ActionCard[]>([]);

  // Simulation State
  const [robotPos, setRobotPos] = useState<{ x: number; y: number; dir: Direction }>({
    x: currentMission.robotStart.x,
    y: currentMission.robotStart.y,
    dir: currentMission.robotStart.dir,
  });
  const [items, setItems] = useState<GridItem[]>(currentMission.items);
  const [obstacles, setObstacles] = useState<Obstacle[]>(currentMission.obstacles);
  const [pathHistory, setPathHistory] = useState<{ x: number; y: number }[]>([
    { x: currentMission.robotStart.x, y: currentMission.robotStart.y },
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [execSpeed, setExecSpeed] = useState(600); // ms per step
  const [isSonarActive, setIsSonarActive] = useState(false);
  const [collisionPos, setCollisionPos] = useState<{ x: number; y: number } | null>(null);
  const [missionSolved, setMissionSolved] = useState(false);
  const [missionRewardInfo, setMissionRewardInfo] = useState<{ scrap: number; gears: number } | null>(null);
  const [expressionOverride, setExpressionOverride] = useState<string | undefined>();

  // Modals
  const [showAiChat, setShowAiChat] = useState(false);
  const [showHardwareModal, setShowHardwareModal] = useState(false);
  const [showParentDashboard, setShowParentDashboard] = useState(false);
  const [showBadgesModal, setShowBadgesModal] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Parent & Session Tracking
  const [playTimeSeconds, setPlayTimeSeconds] = useState(0);
  const [screenLimitMinutes, setScreenLimitMinutes] = useState(45);
  const [batteryWarningShown, setBatteryWarningShown] = useState(false);

  // Sync Mission when changed
  useEffect(() => {
    resetMission();
  }, [currentMissionIndex, missionsList]);

  // Session play timer
  useEffect(() => {
    const timer = setInterval(() => {
      setPlayTimeSeconds((prev) => {
        const next = prev + 1;
        if (next >= screenLimitMinutes * 60 && !batteryWarningShown) {
          setBatteryWarningShown(true);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [screenLimitMinutes, batteryWarningShown]);

  const unlockBadge = (badgeId: string) => {
    setBadges((prev) =>
      prev.map((b) =>
        b.id === badgeId ? { ...b, unlocked: true, unlockedAt: "Just now!" } : b
      )
    );
  };

  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundFx.isMuted = next;
  };

  const resetMission = () => {
    setIsRunning(false);
    setIsPaused(false);
    setCurrentStepIndex(-1);
    setCollisionPos(null);
    setIsSonarActive(false);
    setMissionSolved(false);
    setMissionRewardInfo(null);
    setExpressionOverride(undefined);
    setRobotPos({
      x: currentMission.robotStart.x,
      y: currentMission.robotStart.y,
      dir: currentMission.robotStart.dir,
    });
    setItems(currentMission.items.map((it) => ({ ...it, collected: false })));
    setObstacles(currentMission.obstacles);
    setPathHistory([{ x: currentMission.robotStart.x, y: currentMission.robotStart.y }]);
  };

  // EXECUTION ENGINE
  const runSequence = async () => {
    if (sequence.length === 0) return;
    setIsRunning(true);
    setIsPaused(false);
    setCollisionPos(null);
    soundFx.playRobotChirp();

    // Flatten loops if present
    const executionQueue: ActionCard[] = [];
    for (let i = 0; i < sequence.length; i++) {
      const card = sequence[i];
      if (card.type === "loop_3x" && i + 1 < sequence.length) {
        const nextCard = sequence[i + 1];
        executionQueue.push(nextCard, nextCard, nextCard);
        i++; // skip next since it's consumed by the loop
      } else {
        executionQueue.push(card);
      }
    }

    let curX = robotPos.x;
    let curY = robotPos.y;
    let curDir = robotPos.dir;
    let currentItems = [...items];

    for (let i = 0; i < executionQueue.length; i++) {
      setCurrentStepIndex(i);
      const card = executionQueue[i];

      // Execute Card Action
      if (card.type === "forward") {
        soundFx.playMotorDrive();
        let nextX = curX;
        let nextY = curY;
        if (curDir === 0) nextY -= 1; // North
        else if (curDir === 1) nextX += 1; // East
        else if (curDir === 2) nextY += 1; // South
        else if (curDir === 3) nextX -= 1; // West

        // Check Boundaries
        if (nextX < 0 || nextX >= currentMission.gridWidth || nextY < 0 || nextY >= currentMission.gridHeight) {
          soundFx.playCollision();
          setCollisionPos({ x: curX, y: curY });
          setIsRunning(false);
          return;
        }

        // Check Obstacles
        const hitObs = obstacles.find((o) => o.x === nextX && o.y === nextY);
        if (hitObs) {
          soundFx.playCollision();
          setCollisionPos({ x: nextX, y: nextY });
          setIsRunning(false);
          return;
        }

        curX = nextX;
        curY = nextY;
        setRobotPos({ x: curX, y: curY, dir: curDir });
        setPathHistory((prev) => [...prev, { x: curX, y: curY }]);

        // Check Items Collection
        const itemIdx = currentItems.findIndex((it) => it.x === curX && it.y === curY && !it.collected);
        if (itemIdx !== -1) {
          currentItems[itemIdx].collected = true;
          setItems([...currentItems]);
          soundFx.playCollectItem();
          setScrapPoints((prev) => prev + currentItems[itemIdx].points);
          if (currentItems[itemIdx].type === "puppy") {
            unlockBadge("badge-mechanic-ace");
          }
        }
      } else if (card.type === "turn_right") {
        soundFx.playMotorDrive();
        curDir = ((curDir + 1) % 4) as Direction;
        setRobotPos({ x: curX, y: curY, dir: curDir });
      } else if (card.type === "turn_left") {
        soundFx.playMotorDrive();
        curDir = ((curDir + 3) % 4) as Direction;
        setRobotPos({ x: curX, y: curY, dir: curDir });
      } else if (card.type === "reverse") {
        soundFx.playMotorDrive();
        let nextX = curX;
        let nextY = curY;
        if (curDir === 0) nextY += 1;
        else if (curDir === 1) nextX -= 1;
        else if (curDir === 2) nextY -= 1;
        else if (curDir === 3) nextX += 1;

        if (nextX >= 0 && nextX < currentMission.gridWidth && nextY >= 0 && nextY < currentMission.gridHeight) {
          curX = nextX;
          curY = nextY;
          setRobotPos({ x: curX, y: curY, dir: curDir });
          setPathHistory((prev) => [...prev, { x: curX, y: curY }]);
        }
      } else if (card.type === "check_ultrasonic") {
        soundFx.playSonarPing();
        setIsSonarActive(true);
        unlockBadge("badge-sonar-master");
        setTimeout(() => setIsSonarActive(false), 450);
      } else if (card.type === "spin_360") {
        soundFx.playVictoryFanfare();
        setExpressionOverride("happy");
      } else if (card.type === "face_smile") {
        setExpressionOverride("happy");
        soundFx.playRobotChirp();
      } else if (card.type === "face_heart") {
        setExpressionOverride("heart");
        soundFx.playRobotChirp();
      } else if (card.type === "face_laser") {
        setExpressionOverride("laser");
        soundFx.playLaserPew();
      } else if (card.type === "sound_chirp") {
        soundFx.playRobotChirp();
      } else if (card.type === "sound_laser") {
        soundFx.playLaserPew();
      } else if (card.type === "sound_honk") {
        soundFx.playHonk();
      } else if (card.type === "gripper_toggle") {
        soundFx.playRobotChirp();
      }

      // Check Target Goal Reached
      if (curX === currentMission.target.x && curY === currentMission.target.y) {
        setIsRunning(false);
        setMissionSolved(true);
        setMissionRewardInfo({ scrap: currentMission.rewardScrap, gears: 3 });
        setScrapPoints((prev) => prev + currentMission.rewardScrap);
        soundFx.playVictoryFanfare();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#06b6d4", "#eab308", "#10b981", "#ec4899"],
        });

        if (sequence.length <= currentMission.suggestedMaxCards) {
          unlockBadge("badge-loop-legend");
        }
        return;
      }

      // Wait between steps
      await new Promise((res) => setTimeout(res, execSpeed));
    }

    setIsRunning(false);
  };

  const handleNextMission = () => {
    if (currentMissionIndex < missionsList.length - 1) {
      setCurrentMissionIndex(currentMissionIndex + 1);
    } else {
      setActiveTab("workshop");
    }
  };

  const handleCustomMissionCreated = (newMission: Mission) => {
    setMissionsList((prev) => [...prev, newMission]);
    setCurrentMissionIndex(missionsList.length);
    setActiveTab("missions");
  };

  const parentReport: ParentReport = {
    totalPlayTimeSeconds: playTimeSeconds,
    missionsCompleted: currentMissionIndex + (missionSolved ? 1 : 0),
    linesOfCodeEquivalent: (currentMissionIndex + 1) * 14 + sequence.length * 3,
    conceptsMastered: [
      { name: "Algorithmic Sequence", description: "Ordering steps sequentially", level: 3 },
      { name: "Loops & Iteration", description: "Compressing repeated actions", level: 2 },
      { name: "Ultrasonic Sonar Sensing", description: "Distance obstacle detection", level: 2 },
      { name: "Hardware Logic & GPIO", description: "Translating to micro:bit / Arduino", level: 2 },
    ],
    lastSessionDate: new Date().toLocaleDateString(),
    screenTimeLimitMinutes: screenLimitMinutes,
  };

  return (
    <div className="min-h-screen geometric-grid-bg text-white flex flex-col selection:bg-[#FF6321] selection:text-white font-sans">
      {/* SCREEN TIME / BATTERY REMINDER MODAL */}
      {batteryWarningShown && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121214]/90 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#1e1e22] border-2 border-[#FF6321] rounded-3xl p-6 max-w-md w-full text-center shadow-[0_0_30px_rgba(255,99,33,0.3)] flex flex-col items-center gap-4">
            <span className="text-4xl animate-bounce">🪫</span>
            <h3 className="text-xl font-black text-[#FF6321]">Scrappy's Battery is at 10%!</h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              You've been building and coding awesome robots for {screenLimitMinutes} minutes! Even the greatest Scrap Mechanics need to drink water and recharge their gears!
            </p>
            <button
              onClick={() => setBatteryWarningShown(false)}
              className="bg-[#FF6321] hover:bg-[#ff773d] text-white font-black px-6 py-2.5 rounded-xl transition cursor-pointer shadow-[0_0_15px_rgba(255,99,33,0.4)]"
            >
              Recharge Battery (Continue)
            </button>
          </div>
        </div>
      )}

      {/* TOP STATUS BAR */}
      <header className="sticky top-0 z-40 bg-[#121214]/95 backdrop-blur-md border-b-2 border-[#333338] px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Robot Name */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FF6321] border border-[#ff834d] flex items-center justify-center shadow-[0_0_15px_rgba(255,99,33,0.4)]">
              <Bot className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                ROBOQUEST
                <span className="text-[10px] font-bold tracking-[0.2em] text-[#FF6321] bg-[#FF6321]/15 border border-[#FF6321]/40 px-2 py-0.5 rounded-md uppercase">
                  SCRAP SAGA
                </span>
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] font-mono text-zinc-400">Mechanic Lv. 12</span>
                <div className="w-24 h-1.5 bg-[#2a2a2e] rounded-full overflow-hidden border border-[#404048]">
                  <div className="h-full bg-gradient-to-r from-[#00D1FF] to-[#0085FF] w-[75%]" />
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-[#1e1e22] p-1 rounded-xl border border-[#333338] text-xs font-bold">
            <button
              onClick={() => setActiveTab("missions")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === "missions"
                  ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]"
                  : "text-zinc-400 hover:text-white hover:bg-[#2a2a2e]"
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Missions</span>
            </button>

            <button
              onClick={() => setActiveTab("workshop")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === "workshop"
                  ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]"
                  : "text-zinc-400 hover:text-white hover:bg-[#2a2a2e]"
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>Workshop</span>
            </button>

            <button
              onClick={() => setActiveTab("ar")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === "ar"
                  ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]"
                  : "text-zinc-400 hover:text-white hover:bg-[#2a2a2e]"
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Ghost-Code AR</span>
            </button>

            <button
              onClick={() => setActiveTab("sandbox")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === "sandbox"
                  ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]"
                  : "text-zinc-400 hover:text-white hover:bg-[#2a2a2e]"
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              <span className="hidden sm:inline">Sandbox Lab</span>
            </button>
          </nav>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2">
            {/* Scrap Points Pill */}
            <div className="flex items-center gap-1.5 bg-[#2a2a2e] border border-[#44444c] text-[#FFD700] font-black text-xs px-3.5 py-1.5 rounded-full shadow-inner">
              <span>🪙</span>
              <span>{scrapPoints}</span>
            </div>

            {/* AI Co-Pilot Button */}
            <button
              onClick={() => setShowAiChat(true)}
              className="flex items-center gap-1.5 bg-[#2a2a2e] hover:bg-[#333338] border border-[#FF6321]/50 text-[#FF6321] hover:text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow-md transition cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF6321]" />
              <span className="hidden sm:inline">Ask Scrappy AI</span>
            </button>

            {/* Hardware Bridge Button */}
            <button
              onClick={() => setShowHardwareModal(true)}
              className="p-2 bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 text-[#00D1FF] rounded-xl border border-[#333338] transition cursor-pointer"
              title="Hardware Bridge (micro:bit / Arduino / LEGO)"
            >
              <Cpu className="w-4 h-4" />
            </button>

            {/* Badges Modal Button */}
            <button
              onClick={() => setShowBadgesModal(true)}
              className="p-2 bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 text-[#FFD700] rounded-xl border border-[#333338] transition cursor-pointer"
              title="Badges & Achievements"
            >
              <Award className="w-4 h-4" />
            </button>

            {/* Parent Dashboard Button */}
            <button
              onClick={() => setShowParentDashboard(true)}
              className="p-2 bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 text-emerald-400 rounded-xl border border-[#333338] transition cursor-pointer"
              title="Parent & Educator Portal"
            >
              <Shield className="w-4 h-4" />
            </button>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              className="p-2 bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 text-zinc-400 hover:text-white rounded-xl border border-[#333338] transition cursor-pointer"
              title={isMuted ? "Unmute sounds" : "Mute sounds"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT CANVAS */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-6">
        {/* VIEW 1: STORY MISSIONS */}
        {activeTab === "missions" && (
          <div className="flex flex-col gap-6">
            {/* Mission Story Banner */}
            <div className="bg-[#1e1e22] border-2 border-[#333338] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-4">
                <RobotCanvas
                  customization={customization}
                  size="sm"
                  isDancing={missionSolved}
                  expressionOverride={expressionOverride}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-white font-black uppercase tracking-[0.15em] bg-[#FF6321] px-2.5 py-0.5 rounded-md shadow-sm">
                      {currentMission.chapterTitle}
                    </span>
                    <span className="text-xs text-zinc-400 font-medium">
                      Mission #{currentMissionIndex + 1} of {missionsList.length}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-white mt-1">
                    {currentMission.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-1 max-w-2xl leading-relaxed">
                    {currentMission.story}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setShowAiChat(true)}
                  className="flex items-center gap-1.5 bg-[#2a2a2e] hover:bg-[#333338] text-[#FFD700] font-bold text-xs px-3.5 py-2 rounded-xl border border-[#44444c] transition cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Need a Hint?</span>
                </button>
              </div>
            </div>

            {/* Mission Solved Celebration Banner */}
            {missionSolved && (
              <div className="bg-[#1e1e22] border-2 border-[#00D1FF] text-white rounded-2xl p-5 shadow-[0_0_30px_rgba(0,209,255,0.2)] flex flex-col sm:flex-row items-center justify-between gap-4 animate-in zoom-in-95">
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <span className="text-3xl">🎉</span>
                  <div>
                    <h3 className="text-base font-black text-[#00D1FF] flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#00D1FF]" /> Mission Solved, Mechanic!
                    </h3>
                    <p className="text-xs text-zinc-300 mt-0.5">
                      Earned <strong className="text-[#FFD700]">+{missionRewardInfo?.scrap} Scrap Points</strong> & 3 Golden Gears!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={resetMission}
                    className="flex items-center gap-1.5 bg-[#2a2a2e] hover:bg-[#333338] text-zinc-300 text-xs font-bold px-4 py-2.5 rounded-xl border border-[#404048] transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" /> Replay
                  </button>
                  <button
                    onClick={handleNextMission}
                    className="flex items-center gap-1.5 bg-[#00D1FF] hover:bg-[#38dcff] active:scale-95 text-black font-black text-xs px-5 py-2.5 rounded-xl shadow-[0_0_20px_rgba(0,209,255,0.4)] transition cursor-pointer uppercase tracking-wider"
                  >
                    <span>Next Mission</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Split Screen: Simulator Grid on Left, Card Builder on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Grid Simulator */}
              <div className="lg:col-span-6 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-zinc-400 font-bold px-1">
                  <span className="uppercase tracking-wider">🗺️ Virtual Twin Arena</span>
                  <span className="text-[#00D1FF] font-mono">
                    Objective: {currentMission.objective}
                  </span>
                </div>
                <SimulatorGrid
                  gridWidth={currentMission.gridWidth}
                  gridHeight={currentMission.gridHeight}
                  robotPos={robotPos}
                  target={currentMission.target}
                  obstacles={obstacles}
                  items={items}
                  pathHistory={pathHistory}
                  isSonarActive={isSonarActive}
                  theme={currentMission.theme}
                  customization={customization}
                  collisionPos={collisionPos}
                />
              </div>

              {/* Right Column: Visual Action Card Builder */}
              <div className="lg:col-span-6 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-zinc-400 font-bold px-1">
                  <span className="uppercase tracking-wider">⚡ Action-Card Pipeline</span>
                  <span className="text-[#FF6321] font-mono font-bold">Execution Engine</span>
                </div>
                <ActionCardBuilder
                  sequence={sequence}
                  onSequenceChange={setSequence}
                  onRun={runSequence}
                  onPause={() => setIsPaused(true)}
                  onStep={() => {}}
                  onReset={resetMission}
                  isRunning={isRunning}
                  isPaused={isPaused}
                  currentStepIndex={currentStepIndex}
                  speed={execSpeed}
                  onSpeedChange={setExecSpeed}
                  suggestedMaxCards={currentMission.suggestedMaxCards}
                />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: SCRAP WORKSHOP */}
        {activeTab === "workshop" && (
          <ScrapWorkshop
            customization={customization}
            onCustomizationChange={setCustomization}
            scrapPoints={scrapPoints}
            onSpendScrap={(amount) => {
              if (scrapPoints >= amount) {
                setScrapPoints(scrapPoints - amount);
                return true;
              }
              return false;
            }}
          />
        )}

        {/* VIEW 3: GHOST-CODE AR */}
        {activeTab === "ar" && (
          <GhostCodeAR sequence={sequence} customization={customization} />
        )}

        {/* VIEW 4: SANDBOX FREE-PLAY LAB */}
        {activeTab === "sandbox" && (
          <div className="flex flex-col gap-6">
            <div className="bg-[#1e1e22] border-2 border-[#333338] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-[#00D1FF]" />
                  Free-Play Robotics Sandbox Lab
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Click any cell on the grid to place scrap obstacles or battery crystals, then write custom code!
                </p>
              </div>
              <button
                onClick={() => {
                  setObstacles([
                    { x: 1, y: 1 },
                    { x: 3, y: 2 },
                  ]);
                  setItems([
                    { x: 2, y: 2, type: "battery", points: 30 },
                    { x: 4, y: 3, type: "crystal", points: 50 },
                  ]);
                }}
                className="bg-[#2a2a2e] hover:bg-[#333338] text-xs font-bold text-zinc-300 px-4 py-2 rounded-xl border border-[#404048] transition cursor-pointer"
              >
                Randomize Arena
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6">
                <SimulatorGrid
                  gridWidth={6}
                  gridHeight={6}
                  robotPos={robotPos}
                  target={{ x: 5, y: 5 }}
                  obstacles={obstacles}
                  items={items}
                  pathHistory={pathHistory}
                  isSonarActive={isSonarActive}
                  customization={customization}
                  collisionPos={collisionPos}
                  isSandboxMode={true}
                  onCellClick={(x, y) => {
                    // Toggle Obstacle in Sandbox
                    const existingObs = obstacles.find((o) => o.x === x && o.y === y);
                    if (existingObs) {
                      setObstacles(obstacles.filter((o) => !(o.x === x && o.y === y)));
                    } else {
                      setObstacles([...obstacles, { x, y, type: "scrap_pile" }]);
                      soundFx.playHonk();
                    }
                  }}
                />
              </div>

              <div className="lg:col-span-6">
                <ActionCardBuilder
                  sequence={sequence}
                  onSequenceChange={setSequence}
                  onRun={runSequence}
                  onPause={() => setIsPaused(true)}
                  onStep={() => {}}
                  onReset={resetMission}
                  isRunning={isRunning}
                  isPaused={isPaused}
                  currentStepIndex={currentStepIndex}
                  speed={execSpeed}
                  onSpeedChange={setExecSpeed}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* BADGES & HONORS MODAL */}
      {showBadgesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121214]/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#1e1e22] border-2 border-[#333338] rounded-2xl max-w-xl w-full p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#333338] pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#FFD700]" />
                <h3 className="text-base font-black text-white">Robotics Honors & Badges</h3>
              </div>
              <button
                onClick={() => setShowBadgesModal(false)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg bg-[#2a2a2e] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                    b.unlocked
                      ? "bg-[#2a2a2e] border-[#FFD700]/50 shadow-md"
                      : "bg-[#18181c] border-[#333338] opacity-50"
                  }`}
                >
                  <span className="text-2xl">{b.unlocked ? "🏆" : "🔒"}</span>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>{b.title}</span>
                      {b.unlocked && (
                        <span className="text-[9px] bg-[#FFD700]/20 text-[#FFD700] border border-[#FFD700]/40 px-1.5 py-0.2 rounded font-mono font-bold">
                          UNLOCKED
                        </span>
                      )}
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODALS */}
      <CompanionAiChat
        isOpen={showAiChat}
        onClose={() => setShowAiChat(false)}
        customization={customization}
        currentMission={currentMission}
        onCustomMissionCreated={handleCustomMissionCreated}
      />

      <HardwareBridgeModal
        isOpen={showHardwareModal}
        onClose={() => setShowHardwareModal(false)}
        sequence={sequence}
        customization={customization}
        onHardwareBadgeUnlocked={() => unlockBadge("badge-hardware-hero")}
      />

      <ParentDashboard
        isOpen={showParentDashboard}
        onClose={() => setShowParentDashboard(false)}
        report={parentReport}
        badges={badges}
        robotName={customization.name}
        onSetScreenLimit={setScreenLimitMinutes}
      />
    </div>
  );
}
