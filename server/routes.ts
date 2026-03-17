import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

// ------------------- Pregnancy Chatbot Logic -------------------
function getPregnancyReply(message: string): string {
  const msg = message.toLowerCase();

  if (msg.includes("headache")) {
    return "Headaches are common during pregnancy due to hormonal changes. Stay hydrated and rest well. If severe, consult your doctor.";
  }

  if (msg.includes("nausea") || msg.includes("vomit")) {
    return "Nausea is common in early pregnancy. Try small frequent meals and avoid strong smells.";
  }

  if (msg.includes("pain") || msg.includes("abdominal")) {
    return "Mild abdominal pain can be normal as your body changes. Severe pain should be checked by a doctor.";
  }

  if (msg.includes("diet") || msg.includes("food")) {
    return "Eat a balanced diet with fruits, vegetables, proteins, and plenty of water.";
  }

  if (msg.includes("exercise")) {
    return "Light exercises like walking or prenatal yoga are beneficial. Consult your doctor before starting.";
  }

  if (msg.includes("fever")) {
    return "Fever during pregnancy should not be ignored. Please consult your doctor immediately.";
  }

  if (msg.includes("baby movement")) {
    return "Baby movements are a good sign. If movements reduce, consult your doctor.";
  }

  return "I'm here to help with pregnancy-related questions. For specific medical concerns, please consult your doctor.";
}

// ------------------- Sensor Data -------------------
let latestSensorData: {
  temperature: number;
  heartRate: number;
  movement: number;
  rawAccel?: number[];
  rawGyro?: number[];
  timestamp: string;
} = {
  temperature: 36.8,
  heartRate: 75,
  movement: 1,
  timestamp: new Date().toISOString(),
};

function detectMovement(accel: number[]): number {
  const magnitude = Math.sqrt(accel.reduce((sum, v) => sum + v * v, 0));
  const rest = 16384;
  return Math.abs(magnitude - rest) > 3000 ? 1 : 0;
}

// ------------------- Routes -------------------
export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ── Sensor Data ─────────────────────────────
  app.post("/api/sensor-data", (req, res) => {
    try {
      const body = req.body;

      if (typeof body === "string" || body.raw) {
        const text: string = body.raw || body;

        const tempMatch = text.match(/Temperature:\s*([\d.]+)/i);
        const pulseMatch = text.match(/Pulse Value:\s*(\d+)/i);
        const accelMatch = text.match(/Accel:\s*([-\d]+)\s+([-\d]+)\s+([-\d]+)/i);

        const accel = accelMatch
          ? [parseInt(accelMatch[1]), parseInt(accelMatch[2]), parseInt(accelMatch[3])]
          : [0, 16384, 0];

        latestSensorData = {
          temperature: tempMatch ? parseFloat(tempMatch[1]) : latestSensorData.temperature,
          heartRate: pulseMatch ? parseInt(pulseMatch[1]) : latestSensorData.heartRate,
          movement: detectMovement(accel),
          rawAccel: accel,
          timestamp: new Date().toISOString(),
        };
      } else {
        const { temperature, heartRate, accel, movement } = body;
        const parsedAccel = Array.isArray(accel) ? accel : [0, 16384, 0];

        latestSensorData = {
          temperature: temperature ?? latestSensorData.temperature,
          heartRate: heartRate ?? latestSensorData.heartRate,
          movement: movement !== undefined ? movement : detectMovement(parsedAccel),
          rawAccel: parsedAccel,
          timestamp: new Date().toISOString(),
        };
      }

      res.status(200).json({ success: true, data: latestSensorData });
    } catch {
      res.status(400).json({ message: "Failed to parse sensor data" });
    }
  });

  app.get("/api/sensor-data/latest", (_req, res) => {
    res.status(200).json(latestSensorData);
  });
// ── Chat (Dummy Chatbot) ─────────────────────
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ message: "message is required" });
    }

    const msg = message.toLowerCase();
    let reply = "";

    if (msg.includes("food") || msg.includes("eat")) {
      reply =
        "You should eat healthy foods like spinach, fruits, nuts, and drink plenty of water. Small frequent meals help a lot.";
    } 
    else if (msg.includes("heart") || msg.includes("bpm")) {
      reply =
        "A normal heart rate during pregnancy is between 60–100 bpm. Your readings look safe if within this range.";
    } 
    else if (msg.includes("morning") || msg.includes("nausea")) {
      reply =
        "Morning sickness is common. Try ginger tea, light meals, and avoid oily or spicy foods.";
    } 
    else if (msg.includes("movement") || msg.includes("baby")) {
      reply =
        "Regular baby movement is a good sign. If movement reduces significantly, please consult a doctor.";
    } 
    else if (msg.includes("temperature")) {
      reply =
        "Normal body temperature during pregnancy is around 36.5°C to 37.5°C.";
    } 
    else if (msg.includes("pain")) {
      reply =
        "Mild pain can be normal, but persistent or severe pain should be checked by a doctor.";
    } 
    else {
      reply =
        "I'm here to help with pregnancy care 😊 You can ask about food, symptoms, baby movement, or health readings.";
    }

    res.status(200).json({ reply });

  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ message: "Chat service unavailable" });
  }
});

  // ── Authentication ──────────────────────────
  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);

      let user = await storage.getUserByEmail(input.email);
      if (!user) {
        user = await storage.createUser({
          name: "Test User",
          email: input.email,
          password: input.password,
        });
      }

      res.status(200).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(401).json({
          message: err.errors[0].message,
        });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post(api.auth.signup.path, async (req, res) => {
    try {
      const input = api.auth.signup.input.parse(req.body);
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  return httpServer;
}