const express = require('express');
const {
  getDashboardStats,
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
  issueBook,
  getIssuedBooks,
  returnBook,
} = require('../controllers/bookController');

const router = express.Router();

router.get('/dashboard', getDashboardStats);
router.post('/books', createBook);
router.get('/books', getBooks);
router.get('/books/:id', getBookById);
router.put('/books/:id', updateBook);
router.delete('/books/:id', deleteBook);
router.post('/issue', issueBook);
router.get('/issue', getIssuedBooks);
router.put('/return/:id', returnBook);

module.exports = router;
