const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');
const fallbackStore = require('../config/fallbackStore');

const useMongo = process.env.MONGODB_URI && process.env.MONGODB_URI !== '';

const getDashboardStats = async (req, res, next) => {
  try {
    if (!useMongo) {
      res.json({
        success: true,
        data: {
          totalBooks: fallbackStore.countBooks(),
          availableBooks: fallbackStore.sumAvailableBooks(),
          totalIssued: fallbackStore.countIssued('Issued'),
          returnedToday: fallbackStore.countReturnedToday(),
          totalStudents: fallbackStore.countUniqueStudents(),
        },
      });
      return;
    }

    const totalBooks = await Book.countDocuments();
    const totalIssued = await IssuedBook.countDocuments({ status: 'Issued' });
    const returnedToday = await IssuedBook.countDocuments({ status: 'Returned', returnDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)), $lte: new Date() } });
    const totalStudents = await IssuedBook.distinct('studentId').then((items) => items.length);
    const availableBooks = await Book.aggregate([{ $group: { _id: null, available: { $sum: '$available' } } }]);

    res.json({
      success: true,
      data: {
        totalBooks,
        availableBooks: availableBooks[0]?.available || 0,
        totalIssued,
        returnedToday,
        totalStudents,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createBook = async (req, res, next) => {
  try {
    const { title, author, category, isbn, year, quantity } = req.body;

    if (!title || !author || !category || !isbn || !year || !quantity) {
      res.status(400);
      throw new Error('Please provide all required fields');
    }

    if (!useMongo) {
      const existingBook = fallbackStore.listBooks().find((item) => item.isbn === isbn);
      if (existingBook) {
        res.status(409);
        throw new Error('Book with this ISBN already exists');
      }
      const book = fallbackStore.createBook({ title, author, category, isbn, year, quantity, available: quantity });
      res.status(201).json({ success: true, data: book });
      return;
    }

    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      res.status(409);
      throw new Error('Book with this ISBN already exists');
    }

    const book = await Book.create({
      title,
      author,
      category,
      isbn,
      year,
      quantity,
      available: quantity,
    });

    res.status(201).json({ success: true, data: book });
  } catch (error) {
    next(error);
  }
};

const getBooks = async (req, res, next) => {
  try {
    const search = req.query.search || '';

    if (!useMongo) {
      res.json({ success: true, data: fallbackStore.listBooks(search) });
      return;
    }

    const query = search
      ? {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { author: { $regex: search, $options: 'i' } },
            { isbn: { $regex: search, $options: 'i' } },
            { category: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const books = await Book.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: books });
  } catch (error) {
    next(error);
  }
};

const getBookById = async (req, res, next) => {
  try {
    if (!useMongo) {
      const book = fallbackStore.getBookById(req.params.id);
      if (!book) {
        res.status(404);
        throw new Error('Book not found');
      }
      res.json({ success: true, data: book });
      return;
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      res.status(404);
      throw new Error('Book not found');
    }

    res.json({ success: true, data: book });
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  try {
    const { title, author, category, isbn, year, quantity } = req.body;

    if (!useMongo) {
      const existing = fallbackStore.getBookById(req.params.id);
      if (!existing) {
        res.status(404);
        throw new Error('Book not found');
      }
      const updatedBook = fallbackStore.updateBook(req.params.id, {
        title: title || existing.title,
        author: author || existing.author,
        category: category || existing.category,
        isbn: isbn || existing.isbn,
        year: year || existing.year,
        quantity: quantity !== undefined ? quantity : existing.quantity,
        available: quantity !== undefined ? Math.max(quantity - (existing.quantity - existing.available), 0) : existing.available,
      });
      res.json({ success: true, data: updatedBook });
      return;
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      res.status(404);
      throw new Error('Book not found');
    }

    const updatedQuantity = quantity !== undefined ? quantity : book.quantity;
    const newAvailable = quantity !== undefined ? Math.max(quantity - (book.quantity - book.available), 0) : book.available;

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      {
        title: title || book.title,
        author: author || book.author,
        category: category || book.category,
        isbn: isbn || book.isbn,
        year: year || book.year,
        quantity: updatedQuantity,
        available: newAvailable,
      },
      { new: true, runValidators: true },
    );

    res.json({ success: true, data: updatedBook });
  } catch (error) {
    next(error);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    if (!useMongo) {
      const deleted = fallbackStore.deleteBook(req.params.id);
      if (!deleted) {
        res.status(404);
        throw new Error('Book not found');
      }
      res.json({ success: true, message: 'Book deleted successfully' });
      return;
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      res.status(404);
      throw new Error('Book not found');
    }

    await Book.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Book deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const issueBook = async (req, res, next) => {
  try {
    const { studentName, studentId, bookId, issueDate } = req.body;

    if (!studentName || !studentId || !bookId) {
      res.status(400);
      throw new Error('Please provide all required fields');
    }

    const issuePayload = {
      studentName,
      studentId,
      bookId,
      issueDate: issueDate ? new Date(issueDate) : new Date(),
      status: 'Issued',
    };

    if (!useMongo) {
      const book = fallbackStore.getBookById(bookId);
      if (!book) {
        res.status(404);
        throw new Error('Book not found');
      }
      if (book.available <= 0) {
        res.status(400);
        throw new Error('This book is currently unavailable');
      }
      const issuedBook = fallbackStore.createIssuedBook({ ...issuePayload, bookTitle: book.title });
      fallbackStore.updateBook(bookId, { available: book.available - 1 });
      res.status(201).json({ success: true, data: issuedBook });
      return;
    }

    const book = await Book.findById(bookId);
    if (!book) {
      res.status(404);
      throw new Error('Book not found');
    }

    if (book.available <= 0) {
      res.status(400);
      throw new Error('This book is currently unavailable');
    }

    const issuedBook = await IssuedBook.create({
      ...issuePayload,
      bookTitle: book.title,
    });

    book.available -= 1;
    await book.save();

    res.status(201).json({ success: true, data: issuedBook });
  } catch (error) {
    next(error);
  }
};

const getIssuedBooks = async (req, res, next) => {
  try {
    if (!useMongo) {
      res.json({ success: true, data: fallbackStore.listIssuedBooks() });
      return;
    }

    const issuedBooks = await IssuedBook.find().sort({ createdAt: -1 }).populate('bookId');
    res.json({ success: true, data: issuedBooks });
  } catch (error) {
    next(error);
  }
};

const returnBook = async (req, res, next) => {
  try {
    if (!useMongo) {
      const issuedBook = fallbackStore.getIssuedBookById(req.params.id);
      if (!issuedBook) {
        res.status(404);
        throw new Error('Issued book record not found');
      }
      if (issuedBook.status === 'Returned') {
        res.status(400);
        throw new Error('This book has already been returned');
      }
      const book = fallbackStore.getBookById(issuedBook.bookId);
      if (book) {
        fallbackStore.updateBook(issuedBook.bookId, { available: book.available + 1 });
      }
      const updatedIssued = fallbackStore.updateIssuedBook(req.params.id, { status: 'Returned', returnDate: new Date().toISOString() });
      res.json({ success: true, data: updatedIssued });
      return;
    }

    const issuedBook = await IssuedBook.findById(req.params.id);
    if (!issuedBook) {
      res.status(404);
      throw new Error('Issued book record not found');
    }

    if (issuedBook.status === 'Returned') {
      res.status(400);
      throw new Error('This book has already been returned');
    }

    const book = await Book.findById(issuedBook.bookId);
    if (book) {
      book.available += 1;
      await book.save();
    }

    issuedBook.status = 'Returned';
    issuedBook.returnDate = new Date();
    await issuedBook.save();

    res.json({ success: true, data: issuedBook });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
  issueBook,
  getIssuedBooks,
  returnBook,
};
