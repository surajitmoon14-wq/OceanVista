import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiService } from "./services/aiService";
import { 
  insertHazardReportSchema, 
  insertSosAlertSchema, 
  insertChatMessageSchema,
  insertFeedbackSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Hazard Reports API
  app.get("/api/hazard-reports", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const reports = await storage.getHazardReports(limit);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch hazard reports" });
    }
  });

  app.get("/api/hazard-reports/:type", async (req, res) => {
    try {
      const { type } = req.params;
      const reports = await storage.getHazardReportsByType(type);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch hazard reports by type" });
    }
  });

  app.post("/api/hazard-reports", async (req, res) => {
    try {
      const data = insertHazardReportSchema.parse(req.body);
      const report = await storage.createHazardReport(data);
      res.json(report);
    } catch (error) {
      res.status(400).json({ error: "Invalid hazard report data" });
    }
  });

  // AI Analysis API
  app.post("/api/analyze-hazard", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: "Text is required for analysis" });
      }
      
      const analysis = await aiService.analyzeHazardReport(text);
      res.json(analysis);
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ error: "Failed to analyze hazard report" });
    }
  });

  // SOS Alerts API
  app.get("/api/sos-alerts", async (req, res) => {
    try {
      const alerts = await storage.getSosAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch SOS alerts" });
    }
  });

  app.post("/api/sos-alerts", async (req, res) => {
    try {
      const data = insertSosAlertSchema.parse(req.body);
      const alert = await storage.createSosAlert(data);
      res.json(alert);
    } catch (error) {
      res.status(400).json({ error: "Invalid SOS alert data" });
    }
  });

  app.put("/api/sos-alerts/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await storage.updateSosAlertStatus(id, status);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update SOS alert status" });
    }
  });

  // Chat API
  app.get("/api/chat-history", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const messages = await storage.getChatHistory(limit);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat history" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const data = insertChatMessageSchema.parse(req.body);
      
      // Generate AI response
      const aiResponse = await aiService.generateChatResponse(data.message, data.language);
      
      // Save message with response
      const chatMessage = await storage.createChatMessage(data);
      chatMessage.response = aiResponse;
      
      res.json(chatMessage);
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // Feedback API
  app.get("/api/feedback", async (req, res) => {
    try {
      const feedback = await storage.getAllFeedback();
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch feedback" });
    }
  });

  app.post("/api/feedback", async (req, res) => {
    try {
      const data = insertFeedbackSchema.parse(req.body);
      const feedback = await storage.createFeedback(data);
      res.json(feedback);
    } catch (error) {
      res.status(400).json({ error: "Invalid feedback data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
