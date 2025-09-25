import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertJobSchema, insertApplicationSchema, insertProfileSchema } from "@shared/schema";
import { z } from "zod";

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

function requireRole(role: "worker" | "employer") {
  return (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (req.user.role !== role) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Profile routes
  app.get("/api/profile", requireAuth, async (req: any, res) => {
    try {
      const profile = await storage.getProfile(req.user.id);
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.put("/api/profile", requireAuth, async (req: any, res) => {
    try {
      const updates = insertProfileSchema.partial().parse(req.body);
      const profile = await storage.updateProfile(req.user.id, updates);
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Job routes
  app.get("/api/jobs", async (req, res) => {
    try {
      const { category, location, type, search } = req.query as Record<string, string>;
      const jobs = await storage.getJobs({ category, location, type, search });
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch job" });
    }
  });

  app.post("/api/jobs", requireRole("employer"), async (req: any, res) => {
    try {
      const jobData = insertJobSchema.parse({
        ...req.body,
        employerId: req.user.id,
      });
      const job = await storage.createJob(jobData);
      res.status(201).json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  app.put("/api/jobs/:id", requireRole("employer"), async (req: any, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job || job.employerId !== req.user.id) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      const updates = insertJobSchema.partial().parse(req.body);
      const updatedJob = await storage.updateJob(req.params.id, updates);
      res.json(updatedJob);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update job" });
    }
  });

  app.delete("/api/jobs/:id", requireRole("employer"), async (req: any, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job || job.employerId !== req.user.id) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      await storage.deleteJob(req.params.id);
      res.sendStatus(204);
    } catch (error) {
      res.status(500).json({ message: "Failed to delete job" });
    }
  });

  // Employer dashboard routes
  app.get("/api/employer/jobs", requireRole("employer"), async (req: any, res) => {
    try {
      const jobs = await storage.getJobsByEmployer(req.user.id);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch employer jobs" });
    }
  });

  app.get("/api/jobs/:id/applications", requireAuth, async (req: any, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (req.user.role === "employer" && job.employerId !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const applications = await storage.getApplicationsForJob(req.params.id);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  // Application routes
  app.post("/api/applications", requireRole("worker"), async (req: any, res) => {
    try {
      const applicationData = insertApplicationSchema.parse({
        ...req.body,
        workerId: req.user.id,
      });
      const application = await storage.createApplication(applicationData);
      res.status(201).json(application);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create application" });
    }
  });

  app.get("/api/worker/applications", requireRole("worker"), async (req: any, res) => {
    try {
      const applications = await storage.getApplicationsForWorker(req.user.id);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.put("/api/applications/:id/status", requireRole("employer"), async (req: any, res) => {
    try {
      const { status } = req.body;
      if (!["applied", "accepted", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const application = await storage.updateApplicationStatus(req.params.id, status);
      res.json(application);
    } catch (error) {
      res.status(500).json({ message: "Failed to update application status" });
    }
  });

  // Workers routes
  app.get("/api/workers", async (req, res) => {
    try {
      const { skills, location, search } = req.query as Record<string, string>;
      const skillsArray = skills ? skills.split(",") : undefined;
      const workers = await storage.getWorkers({ skills: skillsArray, location, search });
      res.json(workers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workers" });
    }
  });

  // Saved jobs routes
  app.get("/api/saved-jobs", requireAuth, async (req: any, res) => {
    try {
      const savedJobs = await storage.getSavedJobs(req.user.id);
      res.json(savedJobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch saved jobs" });
    }
  });

  app.post("/api/saved-jobs", requireAuth, async (req: any, res) => {
    try {
      const { jobId } = req.body;
      const savedJob = await storage.saveJob({
        userId: req.user.id,
        jobId,
      });
      res.status(201).json(savedJob);
    } catch (error) {
      res.status(500).json({ message: "Failed to save job" });
    }
  });

  app.delete("/api/saved-jobs/:jobId", requireAuth, async (req: any, res) => {
    try {
      await storage.unsaveJob(req.user.id, req.params.jobId);
      res.sendStatus(204);
    } catch (error) {
      res.status(500).json({ message: "Failed to unsave job" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
