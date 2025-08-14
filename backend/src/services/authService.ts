import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user';
import { config } from '../config/env';

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  static generateToken(userId: string, email: string): string {
    return jwt.sign(
      { id: userId, email },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRES_IN } as any
    );
  }

  static verifyToken(token: string): any {
    try {
      return jwt.verify(token, config.JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  static async findUserByEmail(email: string) {
    return await User.findOne({ email });
  }

  static async findUserById(id: string) {
    return await User.findById(id).select('-password');
  }

  static async createUser(userData: { name: string; email: string; password: string }) {
    const hashedPassword = await this.hashPassword(userData.password);
    const user = new User({
      ...userData,
      password: hashedPassword
    });
    return await user.save();
  }
} 