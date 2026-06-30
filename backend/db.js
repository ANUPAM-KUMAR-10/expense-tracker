import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, 'data.db'));

// Enable foreign keys for relational integrity
db.pragma('foreign_keys = ON');

// Initialize Database structure
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    icon TEXT,
    color TEXT
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL,
    note TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL UNIQUE,
    amount REAL NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  );
`);

// Seed Categories if empty
const checkCategories = db.prepare('SELECT COUNT(*) as count FROM categories').get();
if (checkCategories.count === 0) {
  const insertCategory = db.prepare('INSERT INTO categories (name, icon, color) VALUES (?, ?, ?)');
  const defaultCategories = [
    ['Food & Dining', '🍔', '#FF6B6B'],
    ['Shopping', '🛍️', '#4DABF7'],
    ['Housing & Rent', '🏠', '#51CF66'],
    ['Transportation', '🚗', '#FCC419'],
    ['Entertainment', '🎬', '#FF922B'],
    ['Medical & Health', '🏥', '#E599F7'],
    ['Education', '📚', '#20C997'],
    ['Investments', '📈', '#BE4BDB']
  ];
  
  const insertMany = db.transaction((categories) => {
    for (const cat of categories) insertCategory.run(cat[0], cat[1], cat[2]);
  });
  insertMany(defaultCategories);
}

export default db;