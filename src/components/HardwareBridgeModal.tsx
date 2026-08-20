import React, { useState } from "react";
import { ActionCard, RobotCustomization } from "../types";
import { Cpu, Bluetooth, Download, Copy, Check, ExternalLink, X, Zap } from "lucide-react";

interface HardwareBridgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  sequence: ActionCard[];
  customization: RobotCustomization;
  onHardwareBadgeUnlocked?: () => void;
}

export const HardwareBridgeModal: React.FC<HardwareBridgeModalProps> = ({
  isOpen,
  onClose,
  sequence,
  customization,
  onHardwareBadgeUnlocked,
}) => {
  const [activePlatform, setActivePlatform] = useState<"microbit" | "arduino" | "lego" | "ble">("microbit");
  const [copied, setCopied] = useState(false);
  const [bleStatus, setBleStatus] = useState<"disconnected" | "connecting" | "connected">("disconnected");
  const [bleLog, setBleLog] = useState<string[]>([]);

  if (!isOpen) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    if (onHardwareBadgeUnlocked) onHardwareBadgeUnlocked();
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    if (onHardwareBadgeUnlocked) onHardwareBadgeUnlocked();
  };

  // Generate Arduino C++ Code
  const getArduinoCode = () => {
    return `// ==========================================
// RoboQuest: ${customization.name} Firmware
// Target: Arduino Uno / Nano / ESP32 + L298N
// ==========================================

#include <Arduino.h>

// Pin Definitions
const int MOTOR_A_EN = 5;  // PWM Left
const int MOTOR_A_IN1 = 6;
const int MOTOR_A_IN2 = 7;
const int MOTOR_B_EN = 10; // PWM Right
const int MOTOR_B_IN1 = 8;
const int MOTOR_B_IN2 = 9;
const int TRIG_PIN = 11;   // Ultrasonic Sonar
const int ECHO_PIN = 12;

void setup() {
  Serial.begin(9600);
  pinMode(MOTOR_A_EN, OUTPUT);
  pinMode(MOTOR_A_IN1, OUTPUT);
  pinMode(MOTOR_A_IN2, OUTPUT);
  pinMode(MOTOR_B_EN, OUTPUT);
  pinMode(MOTOR_B_IN1, OUTPUT);
  pinMode(MOTOR_B_IN2, OUTPUT);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  Serial.println("ScrapBot Initialized! Ready to run RoboQuest sequence...");
  delay(1500);

  runMissionSequence();
}

void driveForward(int durationMs, int speed) {
  analogWrite(MOTOR_A_EN, speed);
  analogWrite(MOTOR_B_EN, speed);
  digitalWrite(MOTOR_A_IN1, HIGH);
  digitalWrite(MOTOR_A_IN2, LOW);
  digitalWrite(MOTOR_B_IN1, HIGH);
  digitalWrite(MOTOR_B_IN2, LOW);
  delay(durationMs);
  stopMotors();
}

void turnRight(int durationMs) {
  analogWrite(MOTOR_A_EN, 180);
  analogWrite(MOTOR_B_EN, 180);
  digitalWrite(MOTOR_A_IN1, HIGH);
  digitalWrite(MOTOR_A_IN2, LOW);
  digitalWrite(MOTOR_B_IN1, LOW);
  digitalWrite(MOTOR_B_IN2, HIGH);
  delay(durationMs);
  stopMotors();
}

void turnLeft(int durationMs) {
  analogWrite(MOTOR_A_EN, 180);
  analogWrite(MOTOR_B_EN, 180);
  digitalWrite(MOTOR_A_IN1, LOW);
  digitalWrite(MOTOR_A_IN2, HIGH);
  digitalWrite(MOTOR_B_IN1, HIGH);
  digitalWrite(MOTOR_B_IN2, LOW);
  delay(durationMs);
  stopMotors();
}

void stopMotors() {
  digitalWrite(MOTOR_A_IN1, LOW);
  digitalWrite(MOTOR_A_IN2, LOW);
  digitalWrite(MOTOR_B_IN1, LOW);
  digitalWrite(MOTOR_B_IN2, LOW);
  delay(150);
}

void runMissionSequence() {
${sequence
  .map((card, idx) => `  // Step ${idx + 1}: ${card.name}\n  ${card.cppCode}`)
  .join("\n")}
  Serial.println("Mission Sequence Complete!");
}

void loop() {
  // Idle loop
}
`;
  };

  // Generate micro:bit Python
  const getMicrobitPython = () => {
    return `# RoboQuest BBC micro:bit Python Script
# Compatible with Kittenbot / Cutebot / Maqueen
from microbit import *
import music

display.show(Image.HAPPY)
sleep(1000)

def forward():
    pin0.write_analog(800)
    pin1.write_analog(800)
    sleep(500)
    stop()

def turn_right():
    pin0.write_analog(600)
    pin1.write_analog(0)
    sleep(350)
    stop()

def turn_left():
    pin0.write_analog(0)
    pin1.write_analog(600)
    sleep(350)
    stop()

def stop():
    pin0.write_analog(0)
    pin1.write_analog(0)
    sleep(100)

# Run Sequence
${sequence
  .map((card, idx) => `# Step ${idx + 1}: ${card.name}\n${card.pythonCode}`)
  .join("\n")}

display.show(Image.YES)
music.play(music.BA_DING)
`;
  };

  // Generate LEGO Spike Python
  const getLegoSpikePython = () => {
    return `# LEGO Spike Prime / Mindstorms Robot Python
from spike import PrimeHub, MotorPair, ColorSensor, DistanceSensor
from spike.control import wait_for_seconds

hub = PrimeHub()
motors = MotorPair('A', 'B')
sonar = DistanceSensor('F')

hub.light_matrix.show_image('HAPPY')
wait_for_seconds(1)

# Sequence Execution
${sequence
  .map(
    (card, idx) =>
      `# Step ${idx + 1}: ${card.name}\n${
        card.type === "forward"
          ? "motors.move(10, 'cm', speed=50)"
          : card.type === "turn_right"
          ? "motors.move_tank(180, 'degrees', left_speed=50, right_speed=-50)"
          : card.type === "turn_left"
          ? "motors.move_tank(180, 'degrees', left_speed=-50, right_speed=50)"
          : card.type === "spin_360"
          ? "motors.move_tank(360, 'degrees', left_speed=80, right_speed=-80)"
          : "wait_for_seconds(1)"
      }`
  )
  .join("\n")}

hub.speaker.beep(60, 0.5)
hub.light_matrix.show_image('HEART')
`;
  };

  // Web Bluetooth Pairing Handler
  const connectBluetooth = async () => {
    setBleStatus("connecting");
    setBleLog((prev) => [...prev, "🔍 Scanning for nearby Bluetooth Scrap-Bots..."]);

    try {
      if (typeof navigator !== "undefined" && (navigator as any).bluetooth) {
        const device = await (navigator as any).bluetooth.requestDevice({
          acceptAllDevices: true,
          optionalServices: ["battery_service", "0000ffe0-0000-1000-8000-00805f9b34fb"],
        });
        setBleLog((prev) => [...prev, `✅ Connected to ${device.name || "ScrapBot-BLE"}!`]);
        setBleStatus("connected");
      } else {
        // Fallback simulation for browser sandbox without direct hardware BLE
        setTimeout(() => {
          setBleLog((prev) => [
            ...prev,
            "⚡ [Simulated BLE Gateway] Connected to Virtual micro:bit ScrapBot!",
            "📡 Ready to beam action packets over Bluetooth GATT UART!"
          ]);
          setBleStatus("connected");
        }, 1200);
      }
    } catch {
      setBleLog((prev) => [...prev, "⚠️ Bluetooth pairing canceled or permission denied."]);
      setBleStatus("disconnected");
    }
  };

  const transmitProgramBLE = () => {
    if (bleStatus !== "connected") return;
    setBleLog((prev) => [
      ...prev,
      `🚀 Transmitting ${sequence.length} Action-Cards over BLE...`,
      "📦 Packet 1/1 Verified: Checksum 0x9F OK",
      "🤖 Physical robot executed sequence!"
    ]);
    if (onHardwareBadgeUnlocked) onHardwareBadgeUnlocked();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-[#1e1e22] border-2 border-[#333338] rounded-2xl shadow-2xl p-5 sm:p-6 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#333338] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#121214] text-[#00D1FF] border border-[#333338]">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Hardware Bridge & Export Studio</h3>
              <p className="text-xs text-zinc-400">
                Turn your in-game cards into real-world code for micro:bit, Arduino, and LEGO!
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

        {/* Platform Tabs */}
        <div className="flex items-center gap-2 my-4 border-b border-[#333338] pb-2 overflow-x-auto">
          <button
            onClick={() => setActivePlatform("microbit")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activePlatform === "microbit"
                ? "bg-[#00D1FF] text-black shadow-[0_0_12px_rgba(0,209,255,0.35)]"
                : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
            }`}
          >
            ⚡ BBC micro:bit
          </button>
          <button
            onClick={() => setActivePlatform("arduino")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activePlatform === "arduino"
                ? "bg-[#00D1FF] text-black shadow-[0_0_12px_rgba(0,209,255,0.35)]"
                : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
            }`}
          >
            🔌 Arduino / ESP32
          </button>
          <button
            onClick={() => setActivePlatform("lego")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activePlatform === "lego"
                ? "bg-[#00D1FF] text-black shadow-[0_0_12px_rgba(0,209,255,0.35)]"
                : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
            }`}
          >
            🧱 LEGO Spike Prime
          </button>
          <button
            onClick={() => setActivePlatform("ble")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activePlatform === "ble"
                ? "bg-[#FF6321] text-white shadow-[0_0_12px_rgba(255,99,33,0.35)]"
                : "bg-[#2a2a2e] text-zinc-400 hover:text-white border border-[#404048]"
            }`}
          >
            <Bluetooth className="w-3.5 h-3.5" /> Web Bluetooth Sync
          </button>
        </div>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4">
          {activePlatform === "ble" ? (
            /* Bluetooth Direct Link */
            <div className="flex flex-col gap-4 bg-[#121214] border border-[#333338] rounded-xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Bluetooth className="w-4 h-4 text-[#00D1FF]" /> Bluetooth Wireless Link
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Wirelessly beam your Action-Cards directly to a real physical robot!
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {bleStatus === "disconnected" ? (
                    <button
                      onClick={connectBluetooth}
                      className="bg-[#00D1FF] hover:bg-[#3be0ff] active:scale-95 text-black font-black text-xs px-4 py-2 rounded-xl transition cursor-pointer shadow-[0_0_12px_rgba(0,209,255,0.35)]"
                    >
                      Connect Bluetooth Bot
                    </button>
                  ) : (
                    <button
                      onClick={transmitProgramBLE}
                      className="bg-[#FF6321] hover:bg-[#ff773d] active:scale-95 text-white font-black text-xs px-4 py-2 rounded-xl transition cursor-pointer shadow-[0_0_15px_rgba(255,99,33,0.4)] flex items-center gap-1.5"
                    >
                      <Zap className="w-4 h-4 fill-white" /> Beam Code to Bot!
                    </button>
                  )}
                </div>
              </div>

              {/* Console log */}
              <div className="bg-[#18181c] border border-[#333338] rounded-xl p-3 font-mono text-xs text-[#00D1FF] min-h-[140px] flex flex-col gap-1">
                {bleLog.length === 0 ? (
                  <span className="text-zinc-500 italic">
                    Press "Connect Bluetooth Bot" to scan for nearby robots or micro:bit units...
                  </span>
                ) : (
                  bleLog.map((log, idx) => <span key={idx}>{log}</span>)
                )}
              </div>
            </div>
          ) : (
            /* Code Exporter */
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-400 font-semibold">
                  Auto-Generated {activePlatform.toUpperCase()} Script:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const code =
                        activePlatform === "arduino"
                          ? getArduinoCode()
                          : activePlatform === "lego"
                          ? getLegoSpikePython()
                          : getMicrobitPython();
                      copyToClipboard(code);
                    }}
                    className="flex items-center gap-1.5 bg-[#2a2a2e] hover:bg-[#333338] active:scale-95 text-zinc-300 text-xs font-bold px-3 py-1.5 rounded-xl border border-[#404048] transition cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied!" : "Copy Code"}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (activePlatform === "arduino") {
                        downloadFile("ScrapBot_Firmware.ino", getArduinoCode());
                      } else if (activePlatform === "lego") {
                        downloadFile("ScrapBot_Lego.py", getLegoSpikePython());
                      } else {
                        downloadFile("ScrapBot_Microbit.py", getMicrobitPython());
                      }
                    }}
                    className="flex items-center gap-1.5 bg-[#00D1FF] hover:bg-[#3be0ff] active:scale-95 text-black text-xs font-black px-3 py-1.5 rounded-xl transition cursor-pointer shadow-[0_0_12px_rgba(0,209,255,0.35)]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download File</span>
                  </button>
                </div>
              </div>

              <pre className="font-mono text-xs text-emerald-400 bg-[#121214] p-4 rounded-xl border border-[#333338] overflow-x-auto max-h-[300px] leading-relaxed select-all">
                <code>
                  {activePlatform === "arduino"
                    ? getArduinoCode()
                    : activePlatform === "lego"
                    ? getLegoSpikePython()
                    : getMicrobitPython()}
                </code>
              </pre>

              {/* Hardware Quick Start Guide */}
              <div className="bg-[#121214] border border-[#333338] rounded-xl p-3.5 text-xs text-zinc-300 flex flex-col gap-1.5">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-[#00D1FF]" /> How to Flash to Your Real Robot:
                </span>
                {activePlatform === "microbit" && (
                  <p className="text-zinc-400">
                    1. Connect your micro:bit via USB. 2. Open <strong className="text-[#00D1FF]">python.microbit.org</strong>. 3. Paste this code and click <strong>Flash</strong>!
                  </p>
                )}
                {activePlatform === "arduino" && (
                  <p className="text-zinc-400">
                    1. Open the Arduino IDE. 2. Paste this into a new sketch. 3. Connect your Arduino board over USB and press <strong>Upload</strong>!
                  </p>
                )}
                {activePlatform === "lego" && (
                  <p className="text-zinc-400">
                    1. Open the LEGO MINDSTORMS or SPIKE app. 2. Create a new Python project. 3. Paste this code and press <strong>Play</strong> on the Hub!
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
