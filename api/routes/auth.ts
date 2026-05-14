import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../database.js';
import { authMiddleware, generateToken, type AuthRequest } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ success: false, error: '用户名、邮箱和密码不能为空' });
      return;
    }

    if (typeof username !== 'string' || username.length < 2 || username.length > 50) {
      res.status(400).json({ success: false, error: '用户名长度需要在 2-50 个字符之间' });
      return;
    }

    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ success: false, error: '邮箱格式不正确' });
      return;
    }

    if (typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ success: false, error: '密码长度不能少于 6 个字符' });
      return;
    }

    const db = getDb();

    const existingUser = db.prepare(
      'SELECT id FROM users WHERE username = ? OR email = ?'
    ).get(username, email);

    if (existingUser) {
      res.status(409).json({ success: false, error: '用户名或邮箱已被注册' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = db.prepare(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)'
    ).run(username, email, passwordHash);

    const userId = result.lastInsertRowid as number;
    const token = generateToken(userId);

    const user = db.prepare(
      'SELECT id, username, email, avatar, level, xp, streak_days, created_at FROM users WHERE id = ?'
    ).get(userId);

    res.status(201).json({
      success: true,
      data: { user, token },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, error: '服务器内部错误' });
  }
});

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, error: '邮箱和密码不能为空' });
      return;
    }

    const db = getDb();

    const user = db.prepare(
      'SELECT id, username, email, password_hash, avatar, level, xp, streak_days, created_at FROM users WHERE email = ?'
    ).get(email) as {
      id: number;
      username: string;
      email: string;
      password_hash: string;
      avatar: string;
      level: number;
      xp: number;
      streak_days: number;
      created_at: string;
    } | undefined;

    if (!user) {
      res.status(401).json({ success: false, error: '邮箱或密码不正确' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      res.status(401).json({ success: false, error: '邮箱或密码不正确' });
      return;
    }

    const token = generateToken(user.id);

    const { password_hash: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: { user: userWithoutPassword, token },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: '服务器内部错误' });
  }
});

router.get('/profile', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const db = getDb();

    const user = db.prepare(
      'SELECT id, username, email, avatar, level, xp, streak_days, created_at FROM users WHERE id = ?'
    ).get(req.userId) as {
      id: number;
      username: string;
      email: string;
      avatar: string;
      level: number;
      xp: number;
      streak_days: number;
      created_at: string;
    } | undefined;

    if (!user) {
      res.status(404).json({ success: false, error: '用户不存在' });
      return;
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ success: false, error: '服务器内部错误' });
  }
});

export default router;