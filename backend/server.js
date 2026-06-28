const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/database');
const bookRoutes = require('./routes/bookRoutes');
const errorHandler = require('./middleware/errorHandler');
const fallbackStore = require('./config/fallbackStore');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/', bookRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/books.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/books.html'));
});

app.get('/add-book.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/add-book.html'));
});

app.get('/issue-book.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/issue-book.html'));
});

app.get('/issued-books.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/issued-books.html'));
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.warn('MongoDB connection unavailable. Falling back to in-memory data store.');
    fallbackStore.seedBooks([
      { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Classic', isbn: '9780743273565', year: 1925, quantity: 5, available: 5 },
      { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', isbn: '9780061120084', year: 1960, quantity: 3, available: 3 },
      { title: '1984', author: 'George Orwell', category: 'Dystopian', isbn: '9780451524935', year: 1949, quantity: 4, available: 4 },
      { title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', isbn: '9780735211292', year: 2018, quantity: 6, available: 6 },
    ]);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
