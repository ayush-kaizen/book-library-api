const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://book-library-frontend-eosin.vercel.app'
  ],
  credentials: true
}));
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Book Library API with SQLite is running!' });
});

// GET all books
app.get('/api/books', (req, res) => {
  try {
    const books = db.prepare('SELECT * FROM books').all();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SEARCH books by title or author
app.get('/api/books/search/:query', (req, res) => {
  try {
    const query = req.params.query;
    const books = db.prepare(
      `SELECT * FROM books 
       WHERE title LIKE ? OR author LIKE ?`
    ).all(`%${query}%`, `%${query}%`);
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// FILTER by category
app.get('/api/books/category/:category', (req, res) => {
  try {
    const books = db.prepare('SELECT * FROM books WHERE category = ?').all(req.params.category);
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single book
app.get('/api/books/:id', (req, res) => {
  try {
    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
    if (book) {
      res.json(book);
    } else {
      res.status(404).json({ error: 'Book not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new book
app.post('/api/books', (req, res) => {
  try {
    const { title, author, year, category, rating, notes } = req.body;
    const result = db.prepare(
      'INSERT INTO books (title, author, year, category, rating, notes) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      title, 
      author, 
      year, 
      category || 'Uncategorized', 
      rating || 0, 
      notes || ''
    );
    
    const newBook = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT update book
app.put('/api/books/:id', (req, res) => {
  try {
    const { title, author, year, category, rating, notes } = req.body;
    db.prepare(
      'UPDATE books SET title = ?, author = ?, year = ?, category = ?, rating = ?, notes = ? WHERE id = ?'
    ).run(title, author, year, category, rating, notes, req.params.id);
    
    const updatedBook = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
    res.json(updatedBook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE book
app.delete('/api/books/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});