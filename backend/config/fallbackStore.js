const crypto = require('crypto');

const memoryBooks = [];
const memoryIssuedBooks = [];

const createBookData = (data) => ({
  _id: data._id || crypto.randomBytes(6).toString('hex'),
  title: data.title,
  author: data.author,
  category: data.category,
  isbn: data.isbn,
  year: data.year,
  quantity: data.quantity,
  available: data.available,
  createdAt: data.createdAt || new Date().toISOString(),
  updatedAt: data.updatedAt || new Date().toISOString(),
});

const createIssuedData = (data) => ({
  _id: data._id || crypto.randomBytes(6).toString('hex'),
  studentName: data.studentName,
  studentId: data.studentId,
  bookId: data.bookId,
  bookTitle: data.bookTitle,
  issueDate: data.issueDate || new Date().toISOString(),
  returnDate: data.returnDate || null,
  status: data.status || 'Issued',
  createdAt: data.createdAt || new Date().toISOString(),
  updatedAt: data.updatedAt || new Date().toISOString(),
});

const listBooks = (search = '') => {
  const normalized = search.trim().toLowerCase();
  const items = memoryBooks.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (!normalized) return items;

  return items.filter((book) => [book.title, book.author, book.isbn, book.category].some((value) => value.toLowerCase().includes(normalized)));
};

const countBooks = () => memoryBooks.length;
const sumAvailableBooks = () => memoryBooks.reduce((sum, book) => sum + Number(book.available || 0), 0);
const getBookById = (id) => memoryBooks.find((item) => item._id === id);
const createBook = (data) => {
  const book = createBookData(data);
  memoryBooks.unshift(book);
  return book;
};
const countUniqueStudents = () => new Set(memoryIssuedBooks.map((item) => item.studentId)).size;
const countReturnedToday = () => {
  const today = new Date().toISOString().slice(0, 10);
  return memoryIssuedBooks.filter((item) => item.status === 'Returned' && item.returnDate && item.returnDate.slice(0, 10) === today).length;
};
const updateBook = (id, data) => {
  const index = memoryBooks.findIndex((item) => item._id === id);
  if (index === -1) return null;
  const current = memoryBooks[index];
  const updated = {
    ...current,
    ...data,
    available: data.available ?? current.available,
    updatedAt: new Date().toISOString(),
  };
  memoryBooks[index] = updated;
  return updated;
};
const deleteBook = (id) => {
  const index = memoryBooks.findIndex((item) => item._id === id);
  if (index === -1) return false;
  memoryBooks.splice(index, 1);
  return true;
};
const countIssued = (status = 'Issued') => memoryIssuedBooks.filter((item) => item.status === status).length;
const countReturned = () => countIssued('Returned');
const listIssuedBooks = () => memoryIssuedBooks.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
const getIssuedBookById = (id) => memoryIssuedBooks.find((item) => item._id === id);
const createIssuedBook = (data) => {
  const issued = createIssuedData(data);
  memoryIssuedBooks.unshift(issued);
  return issued;
};
const updateIssuedBook = (id, data) => {
  const index = memoryIssuedBooks.findIndex((item) => item._id === id);
  if (index === -1) return null;
  const current = memoryIssuedBooks[index];
  const updated = {
    ...current,
    ...data,
    updatedAt: new Date().toISOString(),
  };
  memoryIssuedBooks[index] = updated;
  return updated;
};
const seedBooks = (books) => {
  memoryBooks.splice(0, memoryBooks.length, ...books.map((book) => createBookData(book)));
};
const seedIssuedBooks = (issues) => {
  memoryIssuedBooks.splice(0, memoryIssuedBooks.length, ...issues.map((issue) => createIssuedData(issue)));
};

module.exports = {
  memoryBooks,
  memoryIssuedBooks,
  listBooks,
  countBooks,
  sumAvailableBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  countIssued,
  countReturned,
  countUniqueStudents,
  countReturnedToday,
  listIssuedBooks,
  getIssuedBookById,
  createIssuedBook,
  updateIssuedBook,
  seedBooks,
  seedIssuedBooks,
};
