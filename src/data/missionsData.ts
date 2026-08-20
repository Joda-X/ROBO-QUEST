import { Mission, Badge } from "../types";

export const STORY_MISSIONS: Mission[] = [
  {
    id: "mission-1",
    chapter: 1,
    chapterTitle: "Chapter 1: The Crash Landing",
    title: "Reboot & Roll!",
    theme: "junkyard",
    story: "Scrappy crash-landed on Planet Rust! His memory cores are rebooting, and he needs to reach the Signal Beacon to phone home.",
    objective: "Drive Scrappy forward onto the glowing Beacon pad (Golden Hexagon).",
    gridWidth: 5,
    gridHeight: 5,
    robotStart: { x: 0, y: 2, dir: 1 }, // Facing East
    target: { x: 3, y: 2 },
    obstacles: [
      { x: 1, y: 1, type: "scrap_pile" },
      { x: 1, y: 3, type: "scrap_pile" }
    ],
    items: [
      { x: 1, y: 2, type: "battery", points: 20 },
      { x: 2, y: 2, type: "gear", points: 15 }
    ],
    suggestedMaxCards: 5,
    rewardScrap: 100,
    hint: "Use 3 'Turbo Forward' cards to roll straight to the beacon!",
  },
  {
    id: "mission-2",
    chapter: 1,
    chapterTitle: "Chapter 1: The Crash Landing",
    title: "Corner the Junkyard",
    theme: "junkyard",
    story: "Scrappy needs to navigate around giant piles of rusted rocket engines to collect spare battery cells!",
    objective: "Turn around the scrap heap corner and reach the charging pad.",
    gridWidth: 5,
    gridHeight: 5,
    robotStart: { x: 0, y: 0, dir: 1 }, // Facing East
    target: { x: 3, y: 3 },
    obstacles: [
      { x: 2, y: 0, type: "scrap_pile" },
      { x: 2, y: 1, type: "scrap_pile" },
      { x: 2, y: 2, type: "scrap_pile" }
    ],
    items: [
      { x: 1, y: 0, type: "battery", points: 30 },
      { x: 1, y: 3, type: "gear", points: 20 }
    ],
    suggestedMaxCards: 6,
    rewardScrap: 120,
    hint: "Go Forward 1 step, Turn Right 90°, go Forward 3 steps, Turn Left 90°, and go Forward 2 steps!",
  },
  {
    id: "mission-3",
    chapter: 2,
    chapterTitle: "Chapter 2: The Neon Caves",
    title: "Sonar in the Dark",
    theme: "cave",
    story: "The crystal cave is pitch black! Scrappy's camera is blinded, so he must use his Ultrasonic Sonar sensor to detect stalagmites.",
    objective: "Navigate the twisting cave corridor using Sonar and reach the cave exit.",
    gridWidth: 6,
    gridHeight: 6,
    robotStart: { x: 0, y: 1, dir: 1 },
    target: { x: 5, y: 4 },
    obstacles: [
      { x: 2, y: 0, type: "rock" },
      { x: 2, y: 1, type: "rock" },
      { x: 4, y: 2, type: "rock" },
      { x: 4, y: 3, type: "rock" },
      { x: 1, y: 4, type: "rock" },
      { x: 2, y: 4, type: "rock" }
    ],
    items: [
      { x: 1, y: 2, type: "crystal", points: 40 },
      { x: 3, y: 1, type: "crystal", points: 40 },
      { x: 3, y: 4, type: "battery", points: 25 }
    ],
    suggestedMaxCards: 9,
    rewardScrap: 160,
    hint: "Combine Sonar Ping or carefully sequenced Turns to wind between the rocks!",
  },
  {
    id: "mission-4",
    chapter: 2,
    chapterTitle: "Chapter 2: The Neon Caves",
    title: "The Magnetic Loop",
    theme: "cave",
    story: "A long straight energy railway stretches through the cavern! Coding individual forward steps takes too long—time for Loops!",
    objective: "Collect all 3 Energy Crystals in the straight tunnel and celebrate at the gate.",
    gridWidth: 6,
    gridHeight: 5,
    robotStart: { x: 0, y: 2, dir: 1 },
    target: { x: 5, y: 2 },
    obstacles: [
      { x: 1, y: 1, type: "scrap_pile" },
      { x: 2, y: 1, type: "scrap_pile" },
      { x: 3, y: 1, type: "scrap_pile" },
      { x: 4, y: 1, type: "scrap_pile" },
      { x: 1, y: 3, type: "scrap_pile" },
      { x: 2, y: 3, type: "scrap_pile" },
      { x: 3, y: 3, type: "scrap_pile" },
      { x: 4, y: 3, type: "scrap_pile" }
    ],
    items: [
      { x: 1, y: 2, type: "crystal", points: 30 },
      { x: 2, y: 2, type: "crystal", points: 30 },
      { x: 3, y: 2, type: "crystal", points: 30 },
      { x: 4, y: 2, type: "gear", points: 50 }
    ],
    suggestedMaxCards: 4,
    rewardScrap: 180,
    hint: "Use 'Loop 3 Times' + 'Turbo Forward' to zip down the tunnel with fewer code blocks!",
  },
  {
    id: "mission-5",
    chapter: 3,
    chapterTitle: "Chapter 3: Scrap Pup Rescue",
    title: "Save the Rust Pups!",
    theme: "space",
    story: "A tiny adorable Scrap-Pup got trapped inside a zero-gravity magnetic grid! Scrappy must navigate safely and open his Gripper Claw to rescue it.",
    objective: "Pick up the trapped Scrap-Pup and bring him safely to the Rocket Pad.",
    gridWidth: 6,
    gridHeight: 6,
    robotStart: { x: 0, y: 0, dir: 2 }, // Facing South
    target: { x: 5, y: 5 },
    obstacles: [
      { x: 1, y: 2, type: "laser_gate" },
      { x: 2, y: 2, type: "laser_gate" },
      { x: 3, y: 2, type: "laser_gate" },
      { x: 4, y: 4, type: "laser_gate" }
    ],
    items: [
      { x: 0, y: 4, type: "puppy", points: 100 },
      { x: 4, y: 1, type: "battery", points: 30 }
    ],
    suggestedMaxCards: 11,
    rewardScrap: 250,
    hint: "Navigate to row 4, reach the puppy, show Heart Eyes, then loop around the laser gate to reach the rocket pad!",
  }
];

export const INITIAL_BADGES: Badge[] = [
  {
    id: "badge-first-step",
    title: "First Spark",
    description: "Successfully run your very first robotics Action-Card code.",
    icon: "Zap",
    unlocked: true,
    unlockedAt: "Day 1",
  },
  {
    id: "badge-sonar-master",
    title: "Sonar Sorcerer",
    description: "Navigate a cave mission using ultrasonic obstacle distance detection.",
    icon: "Radio",
    unlocked: false,
  },
  {
    id: "badge-loop-legend",
    title: "Loop Legend",
    description: "Complete a mission using 5 or fewer cards with Iteration Loops.",
    icon: "Repeat",
    unlocked: false,
  },
  {
    id: "badge-mechanic-ace",
    title: "Scrap-Pup Savior",
    description: "Rescue the lost scrap-pup and activate gripper claw mechanics.",
    icon: "Heart",
    unlocked: false,
  },
  {
    id: "badge-hardware-hero",
    title: "Hardware Hacker",
    description: "Export real Python or C++ code to a micro:bit or Arduino.",
    icon: "Cpu",
    unlocked: false,
  },
  {
    id: "badge-ar-visionary",
    title: "Ghost-Code Master",
    description: "Test your robot's path using AR Augmented Reality footprints.",
    icon: "Eye",
    unlocked: false,
  }
];
