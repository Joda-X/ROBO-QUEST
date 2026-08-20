import React, { useState, useRef, useEffect } from "react";
import { ActionCard, RobotCustomization } from "../types";
import { Camera, CameraOff, Sparkles, AlertTriangle, RefreshCw, Eye } from "lucide-react";
import { RobotCanvas } from "./RobotCanvas";

interface GhostCodeARProps {
  sequence: ActionCard[];
  customization: RobotCustomization;
}

export const GhostCodeAR: React.FC<GhostCodeARProps> = ({ sequence, customization }) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedScene, setSelectedScene] = useState<"bedroom" | "living_room" | "tabletop">("tabletop");
  const [scanProgress, setScanProgress] = useState(100);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Compute AR path and detect glitches
  const computeARPath = () => {
    let x = 0;
    let y = 0;
    let dir = 0; // 0: North, 1: East, 2: South, 3: West
    const steps: { x: number; y: number; dir: number; label: string; hasGlitch?: boolean }[] = [
      { x: 0, y: 0, dir: 0, label: "Start Pad" }
    ];

    let glitchDetected = false;
    let glitchReason = "";

    sequence.forEach((card, idx) => {
      if (card.type === "forward") {
        if (dir === 0) y -= 1;
        else if (dir === 1) x += 1;
        else if (dir === 2) y += 1;
        else if (dir === 3) x -= 1;
      } else if (card.type === "turn_right") {
        dir = (dir + 1) % 4;
      } else if (card.type === "turn_left") {
        dir = (dir + 3) % 4;
      } else if (card.type === "reverse") {
        if (dir === 0) y += 1;
        else if (dir === 1) x -= 1;
        else if (dir === 2) y -= 1;
        else if (dir === 3) x += 1;
      }

      // Check boundary glitch (wandering off the table)
      const isOutOfBounds = Math.abs(x) > 3 || Math.abs(y) > 3;
      if (isOutOfBounds && !glitchDetected) {
        glitchDetected = true;
        glitchReason = `Path wandered off the test area at step #${idx + 1}!`;
      }

      steps.push({
        x,
        y,
        dir,
        label: card.name,
        hasGlitch: isOutOfBounds,
      });
    });

    return { steps, glitchDetected, glitchReason };
  };

  const { steps, glitchDetected, glitchReason } = computeARPath();

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not supported on this device/browser.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn("Camera start error:", err);
      setCameraError("Camera unavailable in this view. Enjoying Simulated AR Tabletop mode!");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const triggerFloorScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          return 100;
        }
        return prev + 25;
      });
    }, 200);
  };

  return (
    <div className="flex flex-col gap-4 w-full bg-[#1e1e22] border-2 border-[#333338] rounded-2xl p-4 sm:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#333338] pb-4">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <Eye className="w-5 h-5 text-[#00D1FF]" />
            Ghost-Code™ AR Floor Vision
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Project glowing digital footprints and scan your real or virtual floor!
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {!cameraActive ? (
            <button
              onClick={startCamera}
              className="flex items-center gap-1.5 bg-[#00D1FF] hover:bg-[#3be0ff] active:scale-95 text-black text-xs font-black px-3.5 py-2 rounded-xl transition cursor-pointer shadow-[0_0_15px_rgba(0,209,255,0.35)]"
            >
              <Camera className="w-4 h-4" />
              <span>ENABLE CAMERA</span>
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="flex items-center gap-1.5 bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 text-zinc-300 text-xs font-bold px-3.5 py-2 rounded-xl border border-[#404048] transition cursor-pointer"
            >
              <CameraOff className="w-4 h-4" />
              <span>STOP CAMERA</span>
            </button>
          )}

          <button
            onClick={triggerFloorScan}
            disabled={isScanning}
            className="flex items-center gap-1.5 bg-[#FF6321] hover:bg-[#ff773d] active:scale-95 text-white text-xs font-black px-3 py-2 rounded-xl transition cursor-pointer shadow-[0_0_12px_rgba(255,99,33,0.35)]"
          >
            <RefreshCw className={`w-4 h-4 ${isScanning ? "animate-spin" : ""}`} />
            <span>RE-SCAN FLOOR</span>
          </button>
        </div>
      </div>

      {cameraError && (
        <div className="bg-[#121214] border border-[#FF6321]/50 text-[#FF6321] text-xs p-3 rounded-xl flex items-center justify-between">
          <span>{cameraError}</span>
        </div>
      )}

      {/* AR VIEWPORT */}
      <div className="relative w-full h-[400px] sm:h-[460px] rounded-2xl overflow-hidden border-2 border-[#00D1FF]/40 bg-[#121214] flex items-center justify-center shadow-2xl">
        {/* Live Camera Stream */}
        {cameraActive && (
          <video
            ref={videoRef}
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Simulated AR Background (when camera is off) */}
        {!cameraActive && (
          <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#121214] via-[#18181c] to-[#121214] flex flex-col justify-end">
            {/* Grid Floor Mesh with 3D Perspective */}
            <div
              className="w-full h-3/4 opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #00D1FF 1px, transparent 1px), linear-gradient(to bottom, #00D1FF 1px, transparent 1px)",
                backgroundSize: "40px 40px",
                transform: "perspective(300px) rotateX(60deg)",
                transformOrigin: "bottom center",
              }}
            />
            {/* Virtual Scene Environment Accent */}
            <div className="absolute top-4 left-4 bg-[#1e1e22]/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#333338] text-xs text-zinc-300 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#00D1FF]" />
              <span>Simulated Floor Target: Workshop Arena</span>
            </div>
          </div>
        )}

        {/* AR HUD OVERLAY */}
        <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
          {/* Top HUD Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-[#121214]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#00D1FF]/40 text-xs text-[#00D1FF] font-mono">
              <span className="w-2 h-2 rounded-full bg-[#00D1FF] animate-ping" />
              <span>AR TRACKING: {isScanning ? `CALIBRATING (${scanProgress}%)` : "LOCKED"}</span>
            </div>

            <div className="bg-[#121214]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#333338] text-xs text-zinc-300">
              Steps Projected: <strong className="text-white">{steps.length}</strong>
            </div>
          </div>

          {/* Glitch Monster Warning (if bug detected!) */}
          {glitchDetected && (
            <div className="self-center bg-[#121214]/95 backdrop-blur-md border-2 border-[#FF6321] text-zinc-200 px-4 py-2.5 rounded-2xl flex items-center gap-3 shadow-2xl shadow-[#FF6321]/40 animate-bounce">
              <span className="text-2xl">👾</span>
              <div>
                <p className="text-xs font-black text-[#FF6321] uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4 text-[#FF6321]" /> Glitch Monster Detected!
                </p>
                <p className="text-xs">{glitchReason}</p>
              </div>
            </div>
          )}

          {/* AR Path Visualizer on Screen */}
          <div className="relative w-full h-48 flex items-center justify-center">
            {/* Center Scrappy AR Hologram */}
            <div className="relative flex flex-col items-center">
              <RobotCanvas customization={customization} size="sm" interactive={false} />

              {/* Glowing AR Footprints connecting the steps */}
              <div className="absolute -bottom-6 flex items-center gap-2">
                {steps.slice(0, 7).map((step, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-center w-7 h-7 rounded-full text-[10px] font-black border ${
                      step.hasGlitch
                        ? "bg-[#FF6321] border-[#ff9161] text-white animate-ping"
                        : "bg-[#00D1FF] border-[#66e4ff] text-black shadow-[0_0_12px_#00D1FF]"
                    }`}
                  >
                    #{idx + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom HUD Legend */}
          <div className="flex items-center justify-between text-[11px] text-zinc-400 bg-[#121214]/80 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-[#333338]">
            <span>✨ Ghost-Code visualizes motion paths before physical execution.</span>
            <span className="text-[#00D1FF] font-mono">SLAM 60 FPS</span>
          </div>
        </div>
      </div>
    </div>
  );
};
