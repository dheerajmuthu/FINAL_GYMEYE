import express from 'express';
import WorkoutSession from '../models/WorkoutSession.js';
import Workout from '../models/Exercise.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get user's weekly workout plan
router.get('/plan', protect, async (req, res) => {
  try {
    const plan = await Workout.findOne({ userId: req.user._id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'No workout plan found' });
    }
    const { monday, tuesday, wednesday, thursday, friday, saturday, sunday } = plan;
    res.json({ success: true, plan: { monday, tuesday, wednesday, thursday, friday, saturday, sunday } });
  } catch (error) {
    console.error('Error fetching workout plan:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch workout plan' });
  }
});

// Save workout session
router.post('/sessions', protect, async (req, res) => {
  try {
    const { exerciseName, reps, calories, duration } = req.body;

    const session = await WorkoutSession.create({
      userId: req.user._id,
      exerciseName,
      reps,
      calories,
      duration
    });

    res.status(201).json({
      success: true,
      data: session
    });
  } catch (error) {
    console.error('Error saving workout session:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save workout session'
    });
  }
});

// Get recent workout sessions (last 4)
router.get('/sessions/recent', protect, async (req, res) => {
  try {
    const sessions = await WorkoutSession.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(4);

    res.status(200).json({
      success: true,
      data: sessions
    });
  } catch (error) {
    console.error('Error fetching workout sessions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch workout sessions'
    });
  }
});

export default router;
