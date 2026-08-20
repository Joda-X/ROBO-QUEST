export type Direction = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West

export type CardCategory = "motion" | "display" | "sound" | "sensor" | "logic";

export interface ActionCard {
  id: string;
  type: string;
  name: string;
  category: CardCategory;
  iconName: string;
  color: string;
  param?: number | string;
  paramLabel?: string;
  pythonCode: string;
  cppCode: string;
  microbitCode: string;
  description: string;
}

export interface GridItem {
  x: number;
  y: number;
  type: "battery" | "gear" | "crystal" | "puppy";
  points: number;
  collected?: boolean;
}

export interface Obstacle {
  x: number;
  y: number;
  type?: "scrap_pile" | "laser_gate" | "rock" | "oil_slick";
}

export interface Mission {
  id: string;
  chapter: number;
  chapterTitle: string;
  title: string;
  theme: "junkyard" | "cave" | "neon_city" | "space" | "underwater";
  story: string;
  objective: string;
  gridWidth: number;
  gridHeight: number;
  robotStart: { x: number; y: number; dir: Direction };
  target: { x: number; y: number };
  obstacles: Obstacle[];
  items: GridItem[];
  suggestedMaxCards: number;
  rewardScrap: number;
  hint: string;
  requiredBadge?: string;
}

export interface RobotCustomization {
  name: string;
  colorTheme: string; // "cyber_cyan" | "neon_lime" | "rust_orange" | "cosmic_purple" | "gold_champ" | "crimson_fire"
  eyeStyle: string; // "happy_dots" | "cyber_visor" | "anime_sparkle" | "pixel_8bit" | "scanner"
  headpiece: string; // "antenna_spring" | "radar_dish" | "beanie_propeller" | "solar_fin" | "mech_horns"
  driveType: string; // "two_wheel" | "tank_treads" | "hover_jets" | "quad_legs"
  armType: string; // "standard_hands" | "gripper_claw" | "magnet_tool" | "laser_pointer"
  soundPack: string; // "retro_8bit" | "cute_chirps" | "sci_fi_heavy" | "arcade_synth"
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface ParentReport {
  totalPlayTimeSeconds: number;
  missionsCompleted: number;
  linesOfCodeEquivalent: number;
  conceptsMastered: {
    name: string;
    description: string;
    level: number; // 1 to 5
  }[];
  lastSessionDate: string;
  screenTimeLimitMinutes: number;
}
