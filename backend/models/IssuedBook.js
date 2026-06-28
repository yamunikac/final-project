const mongoose = require('mongoose');

const issuedBookSchema = new mongoose.Schema({
  studentName: { type: String, required: true, trim: true },
  studentId: { type: String, required: true, trim: true },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  bookTitle: { type: String, required: true, trim: true },
  issueDate: { type: Date, default: Date.now },
  returnDate: { type: Date, default: null },
  status: { type: String, enum: ['Issued', 'Returned'], default: 'Issued' },
}, {
  timestamps: true,
});

module.exports = mongoose.model('IssuedBook', issuedBookSchema);
