import { 
  type User, 
  type InsertUser,
  type HazardReport,
  type InsertHazardReport,
  type SosAlert,
  type InsertSosAlert,
  type ChatMessage,
  type InsertChatMessage,
  type Feedback,
  type InsertFeedback
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Hazard Reports
  createHazardReport(report: InsertHazardReport): Promise<HazardReport>;
  getHazardReports(limit?: number): Promise<HazardReport[]>;
  getHazardReportsByType(hazardType: string): Promise<HazardReport[]>;
  
  // SOS Alerts
  createSosAlert(alert: InsertSosAlert): Promise<SosAlert>;
  getSosAlerts(): Promise<SosAlert[]>;
  updateSosAlertStatus(id: string, status: string): Promise<void>;
  
  // Chat Messages
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatHistory(limit?: number): Promise<ChatMessage[]>;
  
  // Feedback
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getAllFeedback(): Promise<Feedback[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private hazardReports: Map<string, HazardReport>;
  private sosAlerts: Map<string, SosAlert>;
  private chatMessages: Map<string, ChatMessage>;
  private feedbacks: Map<string, Feedback>;

  constructor() {
    this.users = new Map();
    this.hazardReports = new Map();
    this.sosAlerts = new Map();
    this.chatMessages = new Map();
    this.feedbacks = new Map();
    
    // Add some initial sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample hazard reports
    const sampleReports: HazardReport[] = [
      {
        id: randomUUID(),
        description: "High waves and dangerous surf conditions observed near Mumbai coastline",
        latitude: 19.0760,
        longitude: 72.8777,
        hazardType: "high-waves",
        priority: "High",
        confidence: 0.85,
        isHazard: 1,
        reportedAt: new Date(Date.now() - 15 * 60 * 1000), // 15 mins ago
        userId: null,
      },
      {
        id: randomUUID(),
        description: "Storm surge warning issued for Chennai coastal areas",
        latitude: 13.0827,
        longitude: 80.2707,
        hazardType: "storm-surge",
        priority: "Medium",
        confidence: 0.78,
        isHazard: 1,
        reportedAt: new Date(Date.now() - 32 * 60 * 1000), // 32 mins ago
        userId: null,
      },
      {
        id: randomUUID(),
        description: "Coastal erosion noticed along Goa beaches after recent storms",
        latitude: 15.2993,
        longitude: 74.1240,
        hazardType: "coastal-erosion",
        priority: "Low",
        confidence: 0.65,
        isHazard: 1,
        reportedAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
        userId: null,
      }
    ];

    sampleReports.forEach(report => {
      this.hazardReports.set(report.id, report);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Hazard Report methods
  async createHazardReport(insertReport: InsertHazardReport): Promise<HazardReport> {
    const id = randomUUID();
    const report: HazardReport = { 
      ...insertReport,
      id, 
      reportedAt: new Date(),
      priority: insertReport.priority || 'Medium',
      confidence: insertReport.confidence ?? null,
      isHazard: insertReport.isHazard ?? 1,
      userId: insertReport.userId ?? null
    };
    this.hazardReports.set(id, report);
    return report;
  }

  async getHazardReports(limit = 50): Promise<HazardReport[]> {
    const reports = Array.from(this.hazardReports.values())
      .sort((a, b) => b.reportedAt.getTime() - a.reportedAt.getTime());
    return reports.slice(0, limit);
  }

  async getHazardReportsByType(hazardType: string): Promise<HazardReport[]> {
    return Array.from(this.hazardReports.values())
      .filter(report => report.hazardType === hazardType)
      .sort((a, b) => b.reportedAt.getTime() - a.reportedAt.getTime());
  }

  // SOS Alert methods
  async createSosAlert(insertAlert: InsertSosAlert): Promise<SosAlert> {
    const id = randomUUID();
    const alert: SosAlert = { 
      ...insertAlert, 
      id, 
      alertedAt: new Date(),
      status: 'Active'
    };
    this.sosAlerts.set(id, alert);
    return alert;
  }

  async getSosAlerts(): Promise<SosAlert[]> {
    return Array.from(this.sosAlerts.values())
      .sort((a, b) => b.alertedAt.getTime() - a.alertedAt.getTime());
  }

  async updateSosAlertStatus(id: string, status: string): Promise<void> {
    const alert = this.sosAlerts.get(id);
    if (alert) {
      alert.status = status;
      this.sosAlerts.set(id, alert);
    }
  }

  // Chat Message methods
  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = { 
      ...insertMessage, 
      id, 
      timestamp: new Date(),
      response: '', // Will be filled by AI service
      language: insertMessage.language || 'en'
    };
    this.chatMessages.set(id, message);
    return message;
  }

  async getChatHistory(limit = 20): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  // Feedback methods
  async createFeedback(insertFeedback: InsertFeedback): Promise<Feedback> {
    const id = randomUUID();
    const feedback: Feedback = { 
      ...insertFeedback, 
      id, 
      submittedAt: new Date() 
    };
    this.feedbacks.set(id, feedback);
    return feedback;
  }

  async getAllFeedback(): Promise<Feedback[]> {
    return Array.from(this.feedbacks.values())
      .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  }
}

export const storage = new MemStorage();
