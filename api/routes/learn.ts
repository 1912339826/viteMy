import { Router, Response } from 'express';
import { getDb } from '../database.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/:lang/vocabulary', (req: AuthRequest, res: Response) => {
  const unitId = req.query.unit as string;
  if (!unitId) {
    res.status(400).json({ success: false, error: 'unit query parameter is required' });
    return;
  }
  const db = getDb();
  const rows = db.prepare(
    'SELECT id, word, translation, pronunciation, example_sentence, audio_url FROM vocabulary_items WHERE unit_id = ?'
  ).all(Number(unitId));
  res.json({ success: true, data: rows });
});

router.post('/vocabulary/progress', (req: AuthRequest, res: Response) => {
  const { wordId, status } = req.body;
  if (!wordId || !status) {
    res.status(400).json({ success: false, error: 'wordId and status are required' });
    return;
  }
  if (!['known', 'fuzzy', 'forgot'].includes(status)) {
    res.status(400).json({ success: false, error: "status must be 'known', 'fuzzy', or 'forgot'" });
    return;
  }
  const db = getDb();
  const existing = db.prepare(
    'SELECT id FROM word_progress WHERE word_id = ? AND user_id = ?'
  ).get(wordId, req.userId);
  if (existing) {
    db.prepare(
      'UPDATE word_progress SET status = ?, review_count = review_count + 1, last_reviewed = CURRENT_TIMESTAMP WHERE word_id = ? AND user_id = ?'
    ).run(status, wordId, req.userId);
  } else {
    db.prepare(
      'INSERT INTO word_progress (word_id, user_id, status) VALUES (?, ?, ?)'
    ).run(wordId, req.userId, status);
  }
  res.json({ success: true });
});

router.get('/:lang/grammar', (req: AuthRequest, res: Response) => {
  const unitId = req.query.unit as string;
  if (!unitId) {
    res.status(400).json({ success: false, error: 'unit query parameter is required' });
    return;
  }
  const db = getDb();
  const rows = db.prepare(
    'SELECT id, type, question, options, correct_answer, explanation FROM grammar_exercises WHERE unit_id = ?'
  ).all(Number(unitId));
  const data = (rows as any[]).map(r => ({
    ...r,
    options: r.options ? JSON.parse(r.options) : undefined,
  }));
  res.json({ success: true, data });
});

router.post('/grammar/answer', (req: AuthRequest, res: Response) => {
  const { exerciseId, answer } = req.body;
  if (!exerciseId || answer === undefined) {
    res.status(400).json({ success: false, error: 'exerciseId and answer are required' });
    return;
  }
  const db = getDb();
  const exercise = db.prepare(
    'SELECT * FROM grammar_exercises WHERE id = ?'
  ).get(exerciseId) as any;
  if (!exercise) {
    res.status(404).json({ success: false, error: 'Exercise not found' });
    return;
  }
  const correct = exercise.correct_answer === answer;
  res.json({
    success: true,
    data: { correct, correctAnswer: exercise.correct_answer, explanation: exercise.explanation },
  });
});

router.get('/:lang/speaking', (req: AuthRequest, res: Response) => {
  const unitId = req.query.unit as string;
  if (!unitId) {
    res.status(400).json({ success: false, error: 'unit query parameter is required' });
    return;
  }
  const db = getDb();
  const rows = db.prepare(
    'SELECT id, sentence, translation, audio_url FROM speaking_exercises WHERE unit_id = ?'
  ).all(Number(unitId));
  res.json({ success: true, data: rows });
});

router.post('/speaking/score', (req: AuthRequest, res: Response) => {
  const { exerciseId, score } = req.body;
  if (!exerciseId || score === undefined) {
    res.status(400).json({ success: false, error: 'exerciseId and score are required' });
    return;
  }
  const db = getDb();
  const unitId = db.prepare('SELECT unit_id FROM speaking_exercises WHERE id = ?').get(exerciseId) as any;
  if (!unitId) {
    res.status(404).json({ success: false, error: 'Exercise not found' });
    return;
  }
  const existing = db.prepare(
    'SELECT id FROM learning_progress WHERE user_id = ? AND unit_id = ?'
  ).get(req.userId, unitId.unit_id);
  if (existing) {
    db.prepare(
      'UPDATE learning_progress SET score = ?, status = ? WHERE user_id = ? AND unit_id = ?'
    ).run(score, score >= 60 ? 'completed' : 'in_progress', req.userId, unitId.unit_id);
  } else {
    db.prepare(
      'INSERT INTO learning_progress (user_id, unit_id, score, status, xp_earned) VALUES (?, ?, ?, ?, ?)'
    ).run(req.userId, unitId.unit_id, score, score >= 60 ? 'completed' : 'in_progress', Math.floor(score / 10));
  }
  res.json({ success: true, data: { score } });
});

router.get('/:lang/listening', (req: AuthRequest, res: Response) => {
  const unitId = req.query.unit as string;
  if (!unitId) {
    res.status(400).json({ success: false, error: 'unit query parameter is required' });
    return;
  }
  const db = getDb();
  const rows = db.prepare(
    'SELECT id, audio_url, transcript, questions FROM listening_exercises WHERE unit_id = ?'
  ).all(Number(unitId)) as any[];
  const data = rows.map((row) => ({
    ...row,
    questions: JSON.parse(row.questions || '[]'),
  }));
  res.json({ success: true, data });
});

router.post('/listening/answer', (req: AuthRequest, res: Response) => {
  const { exerciseId, questionId, answer } = req.body;
  if (!exerciseId || !questionId || answer === undefined) {
    res.status(400).json({ success: false, error: 'exerciseId, questionId, and answer are required' });
    return;
  }
  const db = getDb();
  const exercise = db.prepare(
    'SELECT * FROM listening_exercises WHERE id = ?'
  ).get(exerciseId) as any;
  if (!exercise) {
    res.status(404).json({ success: false, error: 'Listening exercise not found' });
    return;
  }
  const questions = JSON.parse(exercise.questions);
  const question = questions.find((q: any) => q.id === questionId);
  if (!question) {
    res.status(404).json({ success: false, error: 'Question not found' });
    return;
  }
  const correct = question.correctAnswer === answer;
  res.json({
    success: true,
    data: { correct, correctAnswer: question.correctAnswer },
  });
});

export default router;