import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHabitSchema, insertHabitCompletionSchema, updateHabitCompletionNoteSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all habits with progress
  app.get('/api/habits', async (req, res) => {
    try {
      const habits = await storage.getAllHabits();
      res.json(habits);
    } catch (error) {
      console.error('Error fetching habits:', error);
      res.status(500).json({ error: 'Failed to fetch habits' });
    }
  });

  // Get single habit
  app.get('/api/habits/:id', async (req, res) => {
    try {
      const habit = await storage.getHabitById(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      res.json(habit);
    } catch (error) {
      console.error('Error fetching habit:', error);
      res.status(500).json({ error: 'Failed to fetch habit' });
    }
  });

  // Create new habit
  app.post('/api/habits', async (req, res) => {
    try {
      const validatedData = insertHabitSchema.parse(req.body);
      const habit = await storage.createHabit(validatedData);
      res.status(201).json(habit);
    } catch (error: any) {
      console.error('Error creating habit:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid habit data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create habit' });
    }
  });

  // Update habit
  app.put('/api/habits/:id', async (req, res) => {
    try {
      const validatedData = insertHabitSchema.parse(req.body);
      const habit = await storage.updateHabit(req.params.id, validatedData);
      if (!habit) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      res.json(habit);
    } catch (error: any) {
      console.error('Error updating habit:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid habit data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to update habit' });
    }
  });

  // Archive habit
  app.put('/api/habits/:id/archive', async (req, res) => {
    try {
      const success = await storage.archiveHabit(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Error archiving habit:', error);
      res.status(500).json({ error: 'Failed to archive habit' });
    }
  });

  // Delete habit
  app.delete('/api/habits/:id', async (req, res) => {
    try {
      const success = await storage.deleteHabit(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Habit not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting habit:', error);
      res.status(500).json({ error: 'Failed to delete habit' });
    }
  });

  // Complete habit for a date
  app.post('/api/habits/:id/complete', async (req, res) => {
    try {
      const habit = await storage.getHabitById(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: 'Habit not found' });
      }

      const completionData = insertHabitCompletionSchema.parse({
        habitId: req.params.id,
        date: req.body.date,
        value: req.body.value || 0,
        note: req.body.note || '',
      });

      const completion = await storage.createCompletion(completionData);
      res.status(201).json(completion);
    } catch (error: any) {
      console.error('Error completing habit:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: 'Invalid completion data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to complete habit' });
    }
  });

  // Restart habit streak (delete all completions)
  app.post('/api/habits/:id/restart', async (req, res) => {
    try {
      const habit = await storage.getHabitById(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: 'Habit not found' });
      }

      await storage.deleteCompletionsByHabitId(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error restarting habit:', error);
      res.status(500).json({ error: 'Failed to restart habit' });
    }
  });

  // Update completion note
  app.patch('/api/completions/:id/note', async (req, res) => {
    try {
      const validatedData = updateHabitCompletionNoteSchema.parse(req.body);
      const completion = await storage.updateCompletionNote(req.params.id, validatedData.note);
      if (!completion) {
        return res.status(404).json({ error: 'Completion not found' });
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

  const httpServer = createServer(app);
  return httpServer;
}
