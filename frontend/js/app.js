const API_BASE = '/';

function showNotification(message, type = 'success') {
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();

  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 3000);
}

async function apiRequest(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || 'Request failed');
  return result;
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

async function loadDashboardStats() {
  const container = document.getElementById('stats-grid');
  if (!container) return;

  try {
    const { data } = await apiRequest('dashboard');
    container.innerHTML = `
      <div class="card"><h3>Total Books</h3><p>${data.totalBooks}</p></div>
      <div class="card"><h3>Available Books</h3><p>${data.availableBooks}</p></div>
      <div class="card"><h3>Issued Books</h3><p>${data.totalIssued}</p></div>
      <div class="card"><h3>Returned Today</h3><p>${data.returnedToday || 0}</p></div>
      <div class="card"><h3>Total Students</h3><p>${data.totalStudents || 0}</p></div>
    `;
  } catch (error) {
    container.innerHTML = '<div class="card"><h3>Error</h3><p>Unable to load stats</p></div>';
  }
}

async function loadBooksTable() {
  const tbody = document.getElementById('books-table-body');
  if (!tbody) return;

  const search = document.getElementById('search-input');
  const query = search ? search.value.trim() : '';

  try {
    const { data } = await apiRequest(`books${query ? `?search=${encodeURIComponent(query)}` : ''}`);
    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="7">No books found.</td></tr>';
      return;
    }

    tbody.innerHTML = data.map((book) => `
      <tr>
        <td>${book.title}</td>
        <td>${book.author}</td>
        <td>${book.category}</td>
        <td>${book.isbn}</td>
        <td>${book.quantity}</td>
        <td>${book.available}</td>
        <td>
          <div class="actions">
            <a class="btn btn-secondary" href="add-book.html?id=${book._id}">Edit</a>
            <button class="btn btn-danger" data-delete-id="${book._id}">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="7">Unable to load books.</td></tr>';
  }
}

async function populateBookSelect() {
  const select = document.getElementById('bookSelect');
  if (!select) return;

  try {
    const { data } = await apiRequest('books');
    select.innerHTML = data.filter((book) => book.available > 0).map((book) => `<option value="${book._id}">${book.title} (${book.available} available)</option>`).join('');
  } catch (error) {
    select.innerHTML = '<option value="">Unable to load books</option>';
  }
}

async function loadIssuedBooks() {
  const tbody = document.getElementById('issued-table-body');
  if (!tbody) return;

  try {
    const { data } = await apiRequest('issue');
    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="6">No issued books.</td></tr>';
      return;
    }

    tbody.innerHTML = data.map((entry) => `
      <tr>
        <td>${entry.studentName}</td>
        <td>${entry.studentId}</td>
        <td>${entry.bookTitle}</td>
        <td>${new Date(entry.issueDate).toLocaleDateString()}</td>
        <td><span class="badge ${entry.status.toLowerCase()}">${entry.status}</span></td>
        <td>
          ${entry.status === 'Issued' ? `<button class="btn btn-secondary" data-return-id="${entry._id}">Return</button>` : '-'}
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="6">Unable to load issued books.</td></tr>';
  }
}

async function loadBookForEdit() {
  const id = getQueryParam('id');
  const formTitle = document.getElementById('form-title');
  const submitBtn = document.getElementById('submit-btn');
  const bookIdInput = document.getElementById('book-id');
  if (!id || !formTitle || !submitBtn || !bookIdInput) return;

  try {
    const { data } = await apiRequest(`books/${id}`);
    document.getElementById('title').value = data.title;
    document.getElementById('author').value = data.author;
    document.getElementById('category').value = data.category;
    document.getElementById('isbn').value = data.isbn;
    document.getElementById('year').value = data.year;
    document.getElementById('quantity').value = data.quantity;
    bookIdInput.value = data._id;
    formTitle.textContent = 'Edit Book';
    submitBtn.textContent = 'Update Book';
  } catch (error) {
    showNotification(error.message, 'error');
  }
}

function attachBookFormHandler() {
  const form = document.getElementById('book-form');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = {
      title: document.getElementById('title').value.trim(),
      author: document.getElementById('author').value.trim(),
      category: document.getElementById('category').value.trim(),
      isbn: document.getElementById('isbn').value.trim(),
      year: Number(document.getElementById('year').value),
      quantity: Number(document.getElementById('quantity').value),
    };

    const bookId = document.getElementById('book-id').value;
    try {
      if (bookId) {
        await apiRequest(`books/${bookId}`, { method: 'PUT', body: JSON.stringify(payload) });
        showNotification('Book updated successfully');
      } else {
        await apiRequest('books', { method: 'POST', body: JSON.stringify(payload) });
        showNotification('Book added successfully');
      }
      form.reset();
      window.location.href = 'books.html';
    } catch (error) {
      showNotification(error.message, 'error');
    }
  });
}

function attachIssueFormHandler() {
  const form = document.getElementById('issue-form');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = {
      studentName: document.getElementById('studentName').value.trim(),
      studentId: document.getElementById('studentId').value.trim(),
      bookId: document.getElementById('bookSelect').value,
      issueDate: document.getElementById('issueDate').value || undefined,
    };

    try {
      await apiRequest('issue', { method: 'POST', body: JSON.stringify(payload) });
      showNotification('Book issued successfully');
      form.reset();
      populateBookSelect();
    } catch (error) {
      showNotification(error.message, 'error');
    }
  });
}

function attachBookTableHandlers() {
  document.addEventListener('click', async (event) => {
    const deleteButton = event.target.closest('[data-delete-id]');
    const returnButton = event.target.closest('[data-return-id]');

    if (deleteButton) {
      const bookId = deleteButton.getAttribute('data-delete-id');
      const confirmed = confirm('Are you sure you want to delete this book?');
      if (!confirmed) return;

      try {
        await apiRequest(`books/${bookId}`, { method: 'DELETE' });
        showNotification('Book deleted successfully');
        loadBooksTable();
      } catch (error) {
        showNotification(error.message, 'error');
      }
    }

    if (returnButton) {
      const issuedId = returnButton.getAttribute('data-return-id');
      const confirmed = confirm('Return this book?');
      if (!confirmed) return;

      try {
        await apiRequest(`return/${issuedId}`, { method: 'PUT' });
        showNotification('Book returned successfully');
        loadIssuedBooks();
      } catch (error) {
        showNotification(error.message, 'error');
      }
    }
  });
}

function attachSearchHandler() {
  const searchInput = document.getElementById('search-input');
  if (!searchInput) return;

  let timeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(timeout);
    timeout = setTimeout(loadBooksTable, 250);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboardStats();
  loadBooksTable();
  loadIssuedBooks();
  populateBookSelect();
  attachBookFormHandler();
  attachIssueFormHandler();
  attachBookTableHandlers();
  attachSearchHandler();
  loadBookForEdit();
});
