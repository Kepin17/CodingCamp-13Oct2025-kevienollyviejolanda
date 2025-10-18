// ==================== TODO LIST APPLICATION ====================

// State Management
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// DOM Elements
const addTodoForm = document.getElementById('add-todo-form');
const todoInput = document.getElementById('tugas');
const dateInput = document.getElementById('tanggal');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const filterDate = document.getElementById('filter-date');
const dropdownBtn = document.querySelector('.dropdown-btn');
const dropdownContent = document.querySelector('.dropdown-content');
const dropdownItems = document.querySelectorAll('.dropdown-item');

// Error message elements
const todoError = document.getElementById('tugas-error');
const dateError = document.getElementById('tanggal-error');

// Status card elements
const statusCards = {
  total: document.querySelector('.status-card-item:nth-child(1) p'),
  completed: document.querySelector('.status-card-item:nth-child(2) p'),
  pending: document.querySelector('.status-card-item:nth-child(3) p'),
  progress: document.querySelector('.status-card-item:nth-child(4) progress')
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  renderTodos();
  updateStatusCards();
  setupEventListeners();
});

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
  // Add todo form submission
  addTodoForm.addEventListener('submit', handleAddTodo);

  // Search functionality
  searchInput.addEventListener('input', handleSearch);

  // Filter by date
  filterDate.addEventListener('change', handleDateFilter);

  // Dropdown functionality
  dropdownBtn.addEventListener('click', toggleDropdown);
  
  dropdownItems.forEach(item => {
    item.addEventListener('click', () => handleFilterChange(item));
  });

  // Close dropdown when clicking outside
  window.addEventListener('click', (e) => {
    if (!e.target.matches('.dropdown-btn')) {
      dropdownContent.style.display = 'none';
    }
  });
}

// ==================== VALIDATION ====================
function validateForm() {
  let isValid = true;
  
  // Clear previous errors
  todoError.textContent = '';
  dateError.textContent = '';
  todoInput.classList.remove('error');
  dateInput.classList.remove('error');

  // Validate todo input
  if (!todoInput.value.trim()) {
    todoError.textContent = 'Tugas tidak boleh kosong';
    todoInput.classList.add('error');
    isValid = false;
  } else if (todoInput.value.trim().length < 3) {
    todoError.textContent = 'Tugas minimal 3 karakter';
    todoInput.classList.add('error');
    isValid = false;
  }

  // Validate date input
  if (!dateInput.value) {
    dateError.textContent = 'Tanggal tidak boleh kosong';
    dateInput.classList.add('error');
    isValid = false;
  } else {
    const selectedDate = new Date(dateInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      dateError.textContent = 'Tanggal tidak boleh di masa lalu';
      dateInput.classList.add('error');
      isValid = false;
    }
  }

  return isValid;
}

// ==================== TODO OPERATIONS ====================
function handleAddTodo(e) {
  e.preventDefault();

  if (!validateForm()) {
    return;
  }

  const newTodo = {
    id: Date.now(),
    text: todoInput.value.trim(),
    date: dateInput.value,
    completed: false,
    createdAt: new Date().toISOString()
  };

  todos.push(newTodo);
  saveTodos();
  renderTodos();
  updateStatusCards();

  // Reset form
  addTodoForm.reset();
  todoError.textContent = '';
  dateError.textContent = '';
  todoInput.classList.remove('error');
  dateInput.classList.remove('error');

  // Show success feedback (optional)
  showNotification('Tugas berhasil ditambahkan!');
}

function deleteTodo(id) {
  if (confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
    updateStatusCards();
    showNotification('Tugas berhasil dihapus!');
  }
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    renderTodos();
    updateStatusCards();
  }
}

// ==================== FILTERING & SEARCH ====================
function handleSearch() {
  renderTodos();
}

function handleDateFilter() {
  renderTodos();
}

function handleFilterChange(item) {
  currentFilter = item.dataset.filter;
  dropdownBtn.textContent = item.textContent;
  dropdownContent.style.display = 'none';
  renderTodos();
}

function toggleDropdown() {
  dropdownContent.style.display = 
    dropdownContent.style.display === 'block' ? 'none' : 'block';
}

function getFilteredTodos() {
  let filtered = [...todos];

  // Filter by status
  if (currentFilter === 'completed') {
    filtered = filtered.filter(todo => todo.completed);
  } else if (currentFilter === 'pending') {
    filtered = filtered.filter(todo => !todo.completed);
  }

  // Filter by search
  const searchTerm = searchInput.value.toLowerCase().trim();
  if (searchTerm) {
    filtered = filtered.filter(todo => 
      todo.text.toLowerCase().includes(searchTerm)
    );
  }

  // Filter by date
  if (filterDate.value) {
    filtered = filtered.filter(todo => todo.date === filterDate.value);
  }

  return filtered;
}

// ==================== RENDERING ====================
function renderTodos() {
  const filteredTodos = getFilteredTodos();

  if (filteredTodos.length === 0) {
    todoList.style.display = 'none';
    emptyState.classList.add('show');
    return;
  }

  todoList.style.display = 'flex';
  emptyState.classList.remove('show');

  todoList.innerHTML = filteredTodos.map(todo => createTodoHTML(todo)).join('');

  // Attach event listeners to dynamically created elements
  filteredTodos.forEach(todo => {
    const checkbox = document.querySelector(`#todo-${todo.id} .todo-checkbox`);
    const deleteBtn = document.querySelector(`#todo-${todo.id} .btn-delete`);

    if (checkbox) {
      checkbox.addEventListener('change', () => toggleTodo(todo.id));
    }
    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
    }
  });
}

function createTodoHTML(todo) {
  const formattedDate = formatDate(todo.date);
  
  return `
    <div class="todo-item ${todo.completed ? 'completed' : ''}" id="todo-${todo.id}">
      <input 
        type="checkbox" 
        class="todo-checkbox" 
        ${todo.completed ? 'checked' : ''}
      />
      <div class="todo-content">
        <h3>${escapeHtml(todo.text)}</h3>
        <div class="todo-date">
          <i class="fa-solid fa-calendar"></i>
          <span>${formattedDate}</span>
        </div>
      </div>
      <div class="todo-actions">
        <button class="btn-delete">
          <i class="fa-solid fa-trash"></i>
          Hapus
        </button>
      </div>
    </div>
  `;
}

// ==================== STATUS CARDS ====================
function updateStatusCards() {
  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const pending = total - completed;
  const progressPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  if (statusCards.total) statusCards.total.textContent = total;
  if (statusCards.completed) statusCards.completed.textContent = completed;
  if (statusCards.pending) statusCards.pending.textContent = pending;
  if (statusCards.progress) {
    statusCards.progress.value = progressPercentage;
    statusCards.progress.setAttribute('aria-valuenow', progressPercentage);
  }
}

// ==================== UTILITY FUNCTIONS ====================
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function formatDate(dateString) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', options);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showNotification(message) {
  // Simple notification - you can enhance this with a toast library
  console.log(message);
}
