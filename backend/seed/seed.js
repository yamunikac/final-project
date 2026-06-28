const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');
const fallbackStore = require('../config/fallbackStore');

dotenv.config();

const seedData = async () => {
  const books = [
    { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Classic', isbn: '9780743273565', year: 1925, quantity: 5, available: 5 },
    { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', isbn: '9780061120084', year: 1960, quantity: 3, available: 3 },
    { title: '1984', author: 'George Orwell', category: 'Dystopian', isbn: '9780451524935', year: 1949, quantity: 4, available: 4 },
    { title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', isbn: '9780735211292', year: 2018, quantity: 6, available: 6 },
  ];

  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/library-management-system');
    await Book.deleteMany({});
    await IssuedBook.deleteMany({});
    await Book.insertMany(books);
    console.log('Seed data inserted successfully');
    process.exit(0);
  } catch (error) {
    fallbackStore.seedBooks(books);
    console.log('MongoDB not available. Seed data stored in memory.');
    process.exit(0);
  }
};

seedData();
