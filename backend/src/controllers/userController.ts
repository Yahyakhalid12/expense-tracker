import { Request, Response } from 'express';
import User from '../models/user'; // adjust if your User model is in a different path

// @desc   Register new user
// @route  POST /api/users/register
// @access Public
export const registerUser = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const newUser = await User.create({
      name,
      email,
      password,
      authProvider: 'local',
    });

    res.status(201).json({
      message: 'User registered successfully',
      userId: newUser._id,
    });
  } catch (error: any) {
    console.error('Register Error:', error);
    res.status(500).json({ message: 'Server error during registration', error });
  }
};
 