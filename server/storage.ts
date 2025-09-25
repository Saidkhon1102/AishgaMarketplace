import { 
  users, 
  profiles, 
  jobs, 
  applications, 
  savedJobs,
  type User, 
  type InsertUser,
  type Profile,
  type InsertProfile,
  type Job,
  type InsertJob,
  type Application,
  type InsertApplication,
  type SavedJob,
  type InsertSavedJob
} from "@shared/schema";
import { db } from "./db";
import { eq, and, ilike, or, desc, asc } from "drizzle-orm";
import session from "express-session";
import MemoryStore from "memorystore";

const MemStorage = MemoryStore(session);

export interface IStorage {
  // Auth
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Profiles
  getProfile(userId: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile>;
  
  // Jobs
  getJobs(filters?: { category?: string; location?: string; type?: string; search?: string }): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  getJobsByEmployer(employerId: string): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, updates: Partial<InsertJob>): Promise<Job>;
  deleteJob(id: string): Promise<void>;
  
  // Applications
  getApplicationsForJob(jobId: string): Promise<Application[]>;
  getApplicationsForWorker(workerId: string): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplicationStatus(id: string, status: "applied" | "accepted" | "rejected"): Promise<Application>;
  
  // Saved Jobs
  getSavedJobs(userId: string): Promise<SavedJob[]>;
  saveJob(savedJob: InsertSavedJob): Promise<SavedJob>;
  unsaveJob(userId: string, jobId: string): Promise<void>;
  
  // Workers
  getWorkers(filters?: { skills?: string[]; location?: string; search?: string }): Promise<(User & { profile: Profile })[]>;
  
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new MemStorage({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile || undefined;
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [newProfile] = await db
      .insert(profiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile> {
    const [profile] = await db
      .update(profiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(profiles.userId, userId))
      .returning();
    return profile;
  }

  async getJobs(filters?: { category?: string; location?: string; type?: string; search?: string }): Promise<Job[]> {
    let query = db.select().from(jobs).where(eq(jobs.isActive, true));
    
    if (filters) {
      const conditions = [];
      
      if (filters.category) {
        conditions.push(eq(jobs.category, filters.category));
      }
      
      if (filters.location) {
        conditions.push(ilike(jobs.location, `%${filters.location}%`));
      }
      
      if (filters.type) {
        conditions.push(eq(jobs.type, filters.type as any));
      }
      
      if (filters.search) {
        conditions.push(
          or(
            ilike(jobs.title, `%${filters.search}%`),
            ilike(jobs.description, `%${filters.search}%`)
          )
        );
      }
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
    }
    
    return await query.orderBy(desc(jobs.createdAt));
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job || undefined;
  }

  async getJobsByEmployer(employerId: string): Promise<Job[]> {
    return await db
      .select()
      .from(jobs)
      .where(eq(jobs.employerId, employerId))
      .orderBy(desc(jobs.createdAt));
  }

  async createJob(job: InsertJob): Promise<Job> {
    const [newJob] = await db
      .insert(jobs)
      .values(job)
      .returning();
    return newJob;
  }

  async updateJob(id: string, updates: Partial<InsertJob>): Promise<Job> {
    const [job] = await db
      .update(jobs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return job;
  }

  async deleteJob(id: string): Promise<void> {
    await db.delete(jobs).where(eq(jobs.id, id));
  }

  async getApplicationsForJob(jobId: string): Promise<Application[]> {
    return await db
      .select()
      .from(applications)
      .where(eq(applications.jobId, jobId))
      .orderBy(desc(applications.createdAt));
  }

  async getApplicationsForWorker(workerId: string): Promise<Application[]> {
    return await db
      .select()
      .from(applications)
      .where(eq(applications.workerId, workerId))
      .orderBy(desc(applications.createdAt));
  }

  async createApplication(application: InsertApplication): Promise<Application> {
    const [newApplication] = await db
      .insert(applications)
      .values(application)
      .returning();
    return newApplication;
  }

  async updateApplicationStatus(id: string, status: "applied" | "accepted" | "rejected"): Promise<Application> {
    const [application] = await db
      .update(applications)
      .set({ status, updatedAt: new Date() })
      .where(eq(applications.id, id))
      .returning();
    return application;
  }

  async getSavedJobs(userId: string): Promise<SavedJob[]> {
    return await db
      .select()
      .from(savedJobs)
      .where(eq(savedJobs.userId, userId))
      .orderBy(desc(savedJobs.createdAt));
  }

  async saveJob(savedJob: InsertSavedJob): Promise<SavedJob> {
    const [newSavedJob] = await db
      .insert(savedJobs)
      .values(savedJob)
      .returning();
    return newSavedJob;
  }

  async unsaveJob(userId: string, jobId: string): Promise<void> {
    await db
      .delete(savedJobs)
      .where(and(eq(savedJobs.userId, userId), eq(savedJobs.jobId, jobId)));
  }

  async getWorkers(filters?: { skills?: string[]; location?: string; search?: string }): Promise<(User & { profile: Profile })[]> {
    let query = db
      .select()
      .from(users)
      .innerJoin(profiles, eq(users.id, profiles.userId))
      .where(eq(users.role, "worker"));
    
    if (filters) {
      const conditions = [eq(users.role, "worker")];
      
      if (filters.location) {
        conditions.push(ilike(profiles.location, `%${filters.location}%`));
      }
      
      if (filters.search) {
        conditions.push(
          or(
            ilike(users.name, `%${filters.search}%`),
            ilike(profiles.bio, `%${filters.search}%`)
          )
        );
      }
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
    }
    
    const results = await query.orderBy(desc(profiles.rating));
    
    return results.map(result => ({
      ...result.users,
      profile: result.profiles
    }));
  }
}

export const storage = new DatabaseStorage();
