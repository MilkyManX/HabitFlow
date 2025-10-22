import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertHabitSchema,
  insertHabitCompletionSchema,
  updateHabitCompletionNoteSchema,
  insertChallengeSchema,
  insertUserChallengeSchema,
  insertGroupHabitSchema,
  insertNotificationSchema,
  updateUserProfileSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // ========== Auth Routes ==========
  
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ========== Habit Routes (Protected) ==========
  
  app.get('/api/habits', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const habits = await storage.getAllHabits(userId);
      res.json(habits);
    } catch (error) {
      console.error('Error fetching habits:', error);
      res.status(500).json({ error: 'Failed to fetch habits' });
    }
  });

  app.get('/api/habits/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const habit = await storage.getHabitById(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      // Verify ownership
      if (habit.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      res.json(habit);
    } catch (error) {
      console.error('Error fetching habit:', error);
      res.status(500).json({ error: 'Failed to fetch habit' });
    }
  });

  app.post('/api/habits', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertHabitSchema.parse(req.body);
      const habit = await storage.createHabit(userId, validatedData);
      res.status(201).json(habit);
    } catch (error: any) {
      console.error('Error creating habit:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid habit data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create habit' });
    }
  });

  app.put('/api/habits/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // First check ownership
      const existing = await storage.getHabitById(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      const validatedData = insertHabitSchema.parse(req.body);
      const habit = await storage.updateHabit(req.params.id, validatedData);
      res.json(habit);
    } catch (error: any) {
      console.error('Error updating habit:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid habit data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to update habit' });
    }
  });

  app.put('/api/habits/:id/archive', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existing = await storage.getHabitById(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      const success = await storage.archiveHabit(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error archiving habit:', error);
      res.status(500).json({ error: 'Failed to archive habit' });
    }
  });

  app.delete('/api/habits/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existing = await storage.getHabitById(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      const success = await storage.deleteHabit(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting habit:', error);
      res.status(500).json({ error: 'Failed to delete habit' });
    }
  });

  // ========== Completion Routes (Protected) ==========
  
  app.post('/api/habits/:id/complete', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const habit = await storage.getHabitById(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      // Verify ownership
      if (habit.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const completionData = insertHabitCompletionSchema.parse({
        habitId: req.params.id,
        date: req.body.date,
        value: req.body.value || 0,
        note: req.body.note || '',
      });

      const completion = await storage.createCompletion(userId, completionData);
      res.status(201).json(completion);
    } catch (error: any) {
      console.error('Error completing habit:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid completion data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to complete habit' });
    }
  });

  app.post('/api/habits/:id/restart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const habit = await storage.getHabitById(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      if (habit.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      await storage.deleteCompletionsByHabitId(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error restarting habit:', error);
      res.status(500).json({ error: 'Failed to restart habit' });
    }
  });

  app.patch('/api/completions/:id/note', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { note } = updateHabitCompletionNoteSchema.parse(req.body);
      
      // First check if completion exists
      const existing = await storage.getCompletionById(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'Completion not found' });
      }
      
      // Check ownership
      if (existing.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const completion = await storage.updateCompletionNote(req.params.id, note);
      if (!completion) {
        return res.status(500).json({ error: 'Failed to update note' });
      }
      res.json(completion);
    } catch (error: any) {
      console.error('Error updating completion note:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid note data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to update note' });
    }
  });

  // ========== User Profile Routes (Protected) ==========
  
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      console.error('Error fetching profile:', error);
      res.status(500).json({ error: 'Failed to fetch profile' });
    }
  });

  app.put('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = updateUserProfileSchema.parse(req.body);
      const user = await storage.updateUserProfile(userId, validatedData);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid profile data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  // ========== Achievement Routes (Protected) ==========
  
  app.get('/api/achievements', isAuthenticated, async (req, res) => {
    try {
      const achievements = await storage.getAchievements();
      res.json(achievements);
    } catch (error) {
      console.error('Error fetching achievements:', error);
      res.status(500).json({ error: 'Failed to fetch achievements' });
    }
  });

  app.get('/api/achievements/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userAchievements = await storage.getUserAchievements(userId);
      res.json(userAchievements);
    } catch (error) {
      console.error('Error fetching user achievements:', error);
      res.status(500).json({ error: 'Failed to fetch user achievements' });
    }
  });

  // ========== Challenge Routes (Protected) ==========
  
  app.get('/api/challenges', isAuthenticated, async (req, res) => {
    try {
      const challenges = await storage.getChallenges();
      res.json(challenges);
    } catch (error) {
      console.error('Error fetching challenges:', error);
      res.status(500).json({ error: 'Failed to fetch challenges' });
    }
  });

  app.get('/api/challenges/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userChallenges = await storage.getUserChallenges(userId);
      res.json(userChallenges);
    } catch (error) {
      console.error('Error fetching user challenges:', error);
      res.status(500).json({ error: 'Failed to fetch user challenges' });
    }
  });

  app.post('/api/challenges/join', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { challengeId, habitId } = req.body;
      
      if (!challengeId || !habitId) {
        return res.status(400).json({ error: 'Missing challengeId or habitId' });
      }

      const userChallenge = await storage.joinChallenge(userId, challengeId, habitId);
      res.status(201).json(userChallenge);
    } catch (error) {
      console.error('Error joining challenge:', error);
      res.status(500).json({ error: 'Failed to join challenge' });
    }
  });

  // ========== Group Habit Routes (Protected) ==========
  
  app.get('/api/group-habits', isAuthenticated, async (req, res) => {
    try {
      const groupHabits = await storage.getGroupHabits();
      res.json(groupHabits);
    } catch (error) {
      console.error('Error fetching group habits:', error);
      res.status(500).json({ error: 'Failed to fetch group habits' });
    }
  });

  app.get('/api/group-habits/:id', isAuthenticated, async (req, res) => {
    try {
      const groupHabit = await storage.getGroupHabit(req.params.id);
      if (!groupHabit) {
        return res.status(404).json({ error: 'Group habit not found' });
      }
      res.json(groupHabit);
    } catch (error) {
      console.error('Error fetching group habit:', error);
      res.status(500).json({ error: 'Failed to fetch group habit' });
    }
  });

  app.post('/api/group-habits', isAuthenticated, async (req: any, res) => {
    try {
      const ownerId = req.user.claims.sub;
      const validatedData = insertGroupHabitSchema.parse(req.body);
      const groupHabit = await storage.createGroupHabit(ownerId, validatedData);
      res.status(201).json(groupHabit);
    } catch (error: any) {
      console.error('Error creating group habit:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid group habit data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create group habit' });
    }
  });

  app.post('/api/group-habits/:id/join', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const member = await storage.joinGroupHabit(req.params.id, userId);
      res.status(201).json(member);
    } catch (error) {
      console.error('Error joining group habit:', error);
      res.status(500).json({ error: 'Failed to join group habit' });
    }
  });

  app.get('/api/group-habits/:id/members', isAuthenticated, async (req, res) => {
    try {
      const members = await storage.getGroupMembers(req.params.id);
      res.json(members);
    } catch (error) {
      console.error('Error fetching group members:', error);
      res.status(500).json({ error: 'Failed to fetch group members' });
    }
  });

  // ========== Notification Routes (Protected) ==========
  
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getUserNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  });

  app.patch('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // First check if notification exists
      const existing = await storage.getNotificationById(req.params.id);
      
      if (!existing) {
        return res.status(404).json({ error: 'Notification not found' });
      }
      
      // Check ownership
      if (existing.userId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const success = await storage.markNotificationAsRead(req.params.id);
      if (!success) {
        return res.status(500).json({ error: 'Failed to mark notification as read' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      res.status(500).json({ error: 'Failed to mark notification as read' });
    }
  });

  // ========== Leaderboard Routes (Protected) ==========
  
  app.get('/api/leaderboard', isAuthenticated, async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
