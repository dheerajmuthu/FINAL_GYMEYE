import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Workout from "../models/Exercise.js";
import axios from "axios";

// @desc    Setup user profile
// @route   POST /api/profile/setup
// @access  Private
export const setupProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { fullName, age, gender, height, weight, targetWeight, fitnessGoal } = req.body;

    // Update user profile
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        fullName,
        age,
        gender,
        height,
        weight,
        targetWeight,
        fitnessGoal,
        profileCompleted: true
      },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Generate workout plan from RAG
    const ragResponse = await axios.post(
      "http://127.0.0.1:8000/generate_plan",
      { age, height, weight, targetWeight, fitnessGoal }
    );

    if (!ragResponse.data.success || !ragResponse.data.plan) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate workout plan",
      });
    }

    // Parse RAG plan safely
    let parsedPlan;
    try {
      parsedPlan = JSON.parse(ragResponse.data.plan);
    } catch (err) {
      console.error("Invalid JSON from RAG:", err);
      return res.status(500).json({
        success: false,
        message: "Invalid workout format received",
      });
    }

    // Save workout plan (upsert so re-setup replaces old plan)
    await Workout.findOneAndUpdate(
      { userId: user._id },
      { userId: user._id, ...parsedPlan },
      { upsert: true, new: true }
    );

    console.log("Workout plan saved for user:", user._id);

    // Send single response with user data and plan
    res.json({
      success: true,
      data: user,
      plan: parsedPlan,
    });

  } catch (error) {
    console.error('Profile setup error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during profile setup' 
    });
  }

  
};

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        goal: user.fitnessGoal,  // frontend reads userData.goal
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const { name, email, age, gender, height, weight, targetWeight, goal, profileImage } = req.body;

    const updateData = {};
    if (name)                      { updateData.name = name; updateData.fullName = name; }
    if (email)                       updateData.email = email;
    if (age !== undefined && age !== '') updateData.age = age;
    if (gender)                      updateData.gender = gender;
    if (height !== undefined && height !== '') updateData.height = height;
    if (weight !== undefined && weight !== '') updateData.weight = weight;
    if (targetWeight !== undefined && targetWeight !== '') updateData.targetWeight = targetWeight;
    if (goal)                        { updateData.fitnessGoal = goal; }
    if (profileImage !== undefined)  updateData.profileImage = profileImage;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Return data with normalised field names the frontend expects
    res.json({
      success: true,
      data: {
        ...user.toObject(),
        goal: user.fitnessGoal,   // frontend reads userData.goal
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during profile update' 
    });
  }
};

// @desc    Delete user profile
// @route   DELETE /api/profile
// @access  Private
export const deleteProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.user._id);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      message: 'Profile deleted successfully'
    });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during profile deletion' 
    });
  }
};

export const generateReport = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    const Rstatus = user.report;

    res.json({
      success: true,
      report: Rstatus
    });
    
  }catch (error) {
    console.error('Report generation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during report generation' 
    });
  }
};