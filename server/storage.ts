import {
  type User,
  type InsertUser,
  type Report,
  type InsertReport,
  type Journal,
  type InsertJournal,
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;

  getReports(): Promise<Report[]>;
  createReport(report: any): Promise<Report>;

  getJournals(): Promise<Journal[]>;
  createJournal(journal: any): Promise<Journal>;
}

export class MemStorage implements IStorage {
  private users = new Map<number, User>();
  private reports = new Map<number, Report>();
  private journals = new Map<number, Journal>();

  private currentUserId = 1;
  private currentReportId = 1;
  private currentJournalId = 1;

  // ───────── USERS ─────────
  async getUser(id: number) {
    return this.users.get(id);
  }

  async getUserByEmail(email: string) {
    return Array.from(this.users.values()).find(
      (user) => user.email === email
    );
  }

  async createUser(insertUser: InsertUser) {
    const id = this.currentUserId++;

    const user: User = {
      ...insertUser,
      id,
      age: insertUser.age ?? null,
      phone: insertUser.phone ?? null,
      emergencyContact: insertUser.emergencyContact ?? null,
    };

    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, update: Partial<InsertUser>) {
    const user = await this.getUser(id);
    if (!user) throw new Error("User not found");

    const updatedUser = { ...user, ...update };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // ───────── REPORTS (FIXED) ─────────
  async getReports(): Promise<Report[]> {
    return Array.from(this.reports.values()).sort((a, b) => b.id - a.id);
  }

  async createReport(data: any): Promise<Report> {
    const id = this.currentReportId++;

    const report: Report = {
      id,
      userId: data.userId ?? null,

      // Flexible mapping (frontend-safe)
      date: data.date ?? new Date().toISOString().split("T")[0],
      time: data.time ?? new Date().toLocaleTimeString(),

      mothersHealth: data.mothersHealth ?? "Unknown",
      babysHealth: data.babysHealth ?? "Unknown",

      normalValue: data.normalValue ?? "",
      testedValue: data.testedValue ?? "",

      pressure: data.pressure ?? "",
      heartRate: data.heartRate ?? "",
      temperature: data.temperature ?? "",
      oxygenLevel: data.oxygenLevel ?? "",
    };

    this.reports.set(id, report);

    console.log("✅ Report saved:", report);

    return report;
  }

  // ───────── JOURNALS (FIXED) ─────────
  async getJournals(): Promise<Journal[]> {
    return Array.from(this.journals.values()).sort(
      (a, b) =>
        new Date(b.date as any).getTime() -
        new Date(a.date as any).getTime()
    );
  }

  async createJournal(data: any): Promise<Journal> {
    const id = this.currentJournalId++;

    const journal: Journal = {
      id,
      userId: data.userId ?? null,

      // FIX: map frontend → backend
      symptoms: data.symptoms || data.feeling || "No details",
      severity: data.severity ?? "Unknown",
      notes: data.notes ?? null,
      date: new Date(),
    };

    this.journals.set(id, journal);

    console.log("✅ Journal saved:", journal);

    return journal;
  }
}

// Export instance
export const storage = new MemStorage();

// ───────── OPTIONAL SEED DATA ─────────
storage.createJournal({
  feeling: "Mild nausea",
  severity: "Low",
  notes: "Felt dizzy in the morning",
});

storage.createReport({
  pressure: "120/80",
  heartRate: "75",
  temperature: "98.6",
  oxygenLevel: "99",
});