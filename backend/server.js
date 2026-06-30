import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { body, query, validationResult } from 'express-validator';
import db from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// --- CATEGORIES ---
app.get('/api/categories', (req, res) => {
  res.json(db.prepare('SELECT * FROM categories').all());
});

// --- EXPENSES ---
app.get('/api/expenses', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1 }).toInt()
], validate, (req, res) => {
  const { search, category, start, end, sort = 'date', order = 'desc', page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let queryStr = `
    SELECT e.*, c.name as category_name, c.icon as category_icon, c.color as category_color 
    FROM expenses e 
    JOIN categories c ON e.category_id = c.id 
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    queryStr += ` AND (e.title LIKE ? OR e.note LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }
  if (category) {
    queryStr += ` AND e.category_id = ?`;
    params.push(category);
  }
  if (start && end) {
    queryStr += ` AND e.date BETWEEN ? AND ?`;
    params.push(start, end);
  }

  const countQuery = queryStr.replace('e.*, c.name as category_name, c.icon as category_icon, c.color as category_color', 'COUNT(*) as count');
  const totalCount = db.prepare(countQuery).get(...params).count;

  queryStr += ` ORDER BY e.${sort} ${order.toUpperCase()} LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  res.json({
    data: db.prepare(queryStr).all(...params),
    pagination: { total: totalCount, page, limit, pages: Math.ceil(totalCount / limit) }
  });
});

app.post('/api/expenses', [
  body('category_id').isInt(),
  body('title').notEmpty().trim(),
  body('amount').isNumeric({ min: 0.01 }),
  body('date').isDate()
], validate, (req, res) => {
  const { category_id, title, amount, date, note } = req.body;
  const info = db.prepare('INSERT INTO expenses (category_id, title, amount, date, note) VALUES (?, ?, ?, ?, ?)')
                 .run(category_id, title, amount, date, note || null);
  res.status(201).json({ id: info.lastInsertRowid, ...req.body });
});

app.delete('/api/expenses/:id', (req, res) => {
  const info = db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ message: 'Deleted' });
});

// --- BUDGETS ---
app.get('/api/budgets', (req, res) => {
  const queryStr = `
    SELECT b.id, b.amount as limit_amount, c.id as category_id, c.name, c.color, c.icon,
    COALESCE(SUM(e.amount), 0) as current_spend
    FROM categories c
    LEFT JOIN budgets b ON b.category_id = c.id
    LEFT JOIN expenses e ON e.category_id = c.id AND strftime('%Y-%m', e.date) = strftime('%Y-%m', 'now')
    GROUP BY c.id
  `;
  res.json(db.prepare(queryStr).all());
});

app.post('/api/budgets', [
  body('category_id').isInt(),
  body('amount').isNumeric({ min: 0 })
], validate, (req, res) => {
  const { category_id, amount } = req.body;
  db.prepare(`
    INSERT INTO budgets (category_id, amount) VALUES (?, ?)
    ON CONFLICT(category_id) DO UPDATE SET amount = excluded.amount
  `).run(category_id, amount);
  res.json({ message: 'Saved' });
});

// --- ANALYTICS ---
app.get('/api/analytics/summary', (req, res) => {
  const currentMonth = new Date().toISOString().substring(0, 7);
  
  const totalSpent = db.prepare(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE strftime('%Y-%m', date) = ?`).get(currentMonth).total;
  const prevSpent = db.prepare(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now', '-1 month')`).get().total;
  
  const categoryBreakdown = db.prepare(`
    SELECT c.name, SUM(e.amount) as value, c.color 
    FROM expenses e JOIN categories c ON e.category_id = c.id
    WHERE strftime('%Y-%m', e.date) = ? GROUP BY c.id
  `).all(currentMonth);

  const dailyTrend = db.prepare(`
    SELECT strftime('%d', date) as day, SUM(amount) as amount 
    FROM expenses WHERE strftime('%Y-%m', date) = ? GROUP BY day
  `).all(currentMonth);

  res.json({ totalSpent, prevSpent, categoryBreakdown, dailyTrend });
});

app.listen(PORT, () => console.log(`🚀 Backend live at http://localhost:${PORT}`));