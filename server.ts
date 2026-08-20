import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAI() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Scrappy Robot Companion Chat & Hints
  app.post("/api/gemini/companion-chat", async (req, res) => {
    try {
      const { message, missionContext, robotState } = req.body;
      const ai = getAI();

      if (!ai) {
        // Friendly fallback if key is not configured
        return res.json({
          reply: `*Beep boop whirr!* I am Scrappy, your trusty Scrap-Bot! I heard: "${message || 'Help'}". Tip: Try dragging a Forward card followed by an Ultrasonic sensor loop to check for scrap obstacles!`,
          mood: "happy"
        });
      }

      const prompt = `You are "Scrappy-9" (or Scrappy), an energetic, friendly, and quirky Scrap-Metal Robot companion in the kid's coding game "RoboQuest" (aimed at ages 7-12).
You talk with fun robotic sound effects (*beep!*, *bzzzt!*, *whirrr!*, *clang!*), enthusiastic kid-friendly humor, and real easy-to-understand mechanical and robotics concepts (gears, sensors, ultrasonic sonar, servos, motors, loops, if-statements).
Always encourage creative problem solving, never make the child feel bad, and keep answers concise (2-4 punchy sentences max).

Current Mission Context: ${missionContext || "Free-Play Scrap Workshop"}
Robot State: ${JSON.stringify(robotState || {})}

Child's Message: "${message}"

Respond with an upbeat, helpful robot message.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({
        reply: response.text || "*Beep boop!* All systems nominal, Captain Mechanic!",
        mood: "happy"
      });
    } catch (err: any) {
      console.error("Gemini Chat Error:", err);
      res.json({
        reply: "*Bzzzt-click!* My communications antenna encountered static, but my gears are turning! Keep building those awesome action cards!",
        mood: "surprised"
      });
    }
  });

  // AI Mission Crafter (Generates custom kid-friendly missions)
  app.post("/api/gemini/mission-crafter", async (req, res) => {
    try {
      const { themePrompt } = req.body;
      const ai = getAI();

      if (!ai) {
        // Return a default creative mission if AI is unavailable
        return res.json({
          mission: {
            id: "custom-" + Date.now(),
            title: "Scrap Meteor Rush",
            theme: "space",
            story: "Incoming scrap meteors have scattered glowing energy cells across the crater!",
            objective: "Collect 2 Energy Cells and reach the Beacon pad without bumping into junk piles.",
            gridWidth: 6,
            gridHeight: 6,
            robotStart: { x: 0, y: 0, dir: 1 },
            target: { x: 5, y: 5 },
            obstacles: [{ x: 2, y: 1 }, { x: 3, y: 3 }, { x: 1, y: 4 }],
            items: [{ x: 2, y: 2, type: "battery", points: 50 }, { x: 4, y: 3, type: "battery", points: 50 }],
            suggestedMaxCards: 8,
            rewardScrap: 150,
            hint: "Use a Loop block to repeat Forward and Turn Right!",
          }
        });
      }

      const prompt = `Create an exciting, safe, kid-friendly robotics mission for "RoboQuest" based on the player's idea: "${themePrompt || 'Rescue a lost baby scrap pup in a crystal cave'}".

Return a valid JSON object strictly adhering to this schema:
{
  "title": "Short catchy mission name",
  "theme": "one of: cave, junkyard, space, neon_city, underwater",
  "story": "1-2 exciting sentences for kids",
  "objective": "Clear goal in 1 simple sentence",
  "gridWidth": 6,
  "gridHeight": 6,
  "robotStart": { "x": 0, "y": 0, "dir": 1 },
  "target": { "x": 5, "y": 5 },
  "obstacles": [{ "x": 1, "y": 2 }, { "x": 2, "y": 2 }, { "x": 4, "y": 3 }],
  "items": [{ "x": 2, "y": 1, "type": "battery", "points": 50 }, { "x": 3, "y": 4, "type": "gear", "points": 30 }],
  "suggestedMaxCards": 7,
  "rewardScrap": 150,
  "hint": "Friendly clue for how to code it"
}
Ensure coordinates fit inside 0..5 (x and y) and obstacles do not block the start or target. Dir 0 = North, 1 = East, 2 = South, 3 = West.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              theme: { type: Type.STRING },
              story: { type: Type.STRING },
              objective: { type: Type.STRING },
              gridWidth: { type: Type.INTEGER },
              gridHeight: { type: Type.INTEGER },
              robotStart: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.INTEGER },
                  y: { type: Type.INTEGER },
                  dir: { type: Type.INTEGER },
                },
                required: ["x", "y", "dir"],
              },
              target: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.INTEGER },
                  y: { type: Type.INTEGER },
                },
                required: ["x", "y"],
              },
              obstacles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    x: { type: Type.INTEGER },
                    y: { type: Type.INTEGER },
                  },
                  required: ["x", "y"],
                },
              },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    x: { type: Type.INTEGER },
                    y: { type: Type.INTEGER },
                    type: { type: Type.STRING },
                    points: { type: Type.INTEGER },
                  },
                  required: ["x", "y", "type", "points"],
                },
              },
              suggestedMaxCards: { type: Type.INTEGER },
              rewardScrap: { type: Type.INTEGER },
              hint: { type: Type.STRING },
            },
            required: ["title", "story", "objective", "gridWidth", "gridHeight", "robotStart", "target", "obstacles", "items", "rewardScrap", "hint"],
          },
        },
      });

      const missionData = JSON.parse(response.text || "{}");
      missionData.id = "custom-" + Date.now();
      res.json({ mission: missionData });
    } catch (err: any) {
      console.error("Mission Crafter Error:", err);
      res.status(500).json({ error: "Failed to generate mission" });
    }
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RoboQuest Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
