/**
 * Enterprise Library Admin System
 * Features: LocalStorage, Search filtering, Custom Toasts, Dynamic KPIs, and Lucide Icons.
 */

// ==========================================
// 1. STATE MANAGEMENT (LocalStorage)
// ==========================================
const STORAGE_KEY = 'library_admin_books';
const USERS_KEY = 'library_admin_users';
const SESSION_KEY = 'library_admin_current_user';

// Load books or use default mock data
let books = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
    { id: 1, title: "The Design of Everyday Things", author: "Don Norman", genre: "Design", year: 2013, isBorrowed: false },
    { id: 2, title: "Clean Code", author: "Robert C. Martin", genre: "Tech", year: 2008, isBorrowed: true, borrowerName: "jdoe" },
    { id: 3, title: "Refactoring UI", author: "Adam Wathan", genre: "Design", year: 2018, isBorrowed: false }
];

// Load registered users array
let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [
    { username: 'admin', password: 'password', role: 'Super Admin', status: 'Active', lastActive: '2 mins ago', permissions: { inventory: true, delete: true } }
];

// Load currently logged in user (if any)
let currentUser = JSON.parse(localStorage.getItem(SESSION_KEY)) || null;

let searchQuery = '';

// Save methods
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(books)); }
function saveUsers() { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
function saveSession() {
    if (currentUser) localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
    else localStorage.removeItem(SESSION_KEY);
}

// ==========================================
// 2. THEME MANAGEMENT
// ==========================================
const THEME_KEY = 'library_admin_theme';
const THEMES = ['dark', 'light', 'system'];
let currentThemeIndex = THEMES.indexOf(localStorage.getItem(THEME_KEY) || 'system');
if (currentThemeIndex === -1) currentThemeIndex = 0;

function applyTheme() {
    const theme = THEMES[currentThemeIndex];
    let activeTheme = theme;
    
    if (theme === 'system') {
        const wantsLight = window.matchMedia('(prefers-color-scheme: light)').matches;
        activeTheme = wantsLight ? 'light' : 'dark';
    }

    document.documentElement.setAttribute('data-theme', activeTheme);
    localStorage.setItem(THEME_KEY, theme);
    
    // Update Theme Toggle Button UI
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.title = `Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`;
        let iconName = 'monitor';
        if (theme === 'dark') iconName = 'moon';
        if (theme === 'light') iconName = 'sun';
        
        themeToggleBtn.innerHTML = `<i data-lucide="${iconName}"></i>`;
        if (window.lucide) window.lucide.createIcons({ root: themeToggleBtn });
    }
}

// Watch for system theme changes if set to system
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
    if (THEMES[currentThemeIndex] === 'system') applyTheme();
});

// ==========================================
// 3. DOM ELEMENTS
// ==========================================
// Auth Views
const authView = document.getElementById('auth-view');
const appView = document.getElementById('app-view');
const loginContainer = document.getElementById('login-container');
const registerContainer = document.getElementById('register-container');

// Auth Forms
const loginForm = document.getElementById('login-form');
const loginUsernameInput = document.getElementById('login-username');
const loginPasswordInput = document.getElementById('login-password');

const registerForm = document.getElementById('register-form');
const regUsernameInput = document.getElementById('reg-username');
const regPasswordInput = document.getElementById('reg-password');

// App Header User Details
const displayUsername = document.getElementById('display-username');
const logoutBtn = document.getElementById('logout-btn');

// App Inputs
const addBookForm = document.getElementById('add-book-form');
const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const genreInput = document.getElementById('genre');
const yearInput = document.getElementById('year');
const searchInput = document.getElementById('search-input');
const inventorySearchInput = document.getElementById('inventory-search');
const filterStatus = document.getElementById('filter-status');
const filterGenre = document.getElementById('filter-genre');
const themeToggleBtn = document.getElementById('theme-toggle');

const allBooksList = document.getElementById('all-books-list');
const borrowedBooksList = document.getElementById('borrowed-books-list');

const statTotal = document.getElementById('stat-total');
const statAvailable = document.getElementById('stat-available');
const statBorrowed = document.getElementById('stat-borrowed');
const toastContainer = document.getElementById('toast-container');

// Nav & Views
const sidebarNavItems = document.querySelectorAll('.sidebar-nav .nav-item');
const viewSections = document.querySelectorAll('.view-section');

// Modals
const appModal = document.getElementById('app-modal');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const modalFooter = document.getElementById('modal-footer');

const fullInventoryList = document.getElementById('full-inventory-list');
const fullMembersList = document.getElementById('full-members-list');
const settingsThemeBtn = document.getElementById('settings-theme-btn');

const notificationsBtn = document.getElementById('notifications-btn');
const notificationsDropdown = document.getElementById('notifications-dropdown');
const notificationsList = document.getElementById('notifications-list');
const notificationCount = document.getElementById('notification-count');
const helpBtn = document.getElementById('help-btn');
const compactViewToggle = document.getElementById('compact-view-toggle');

// ==========================================
// 3b. MODALS & POPUPS
// ==========================================
function openModal(title, bodyHTML, footerHTML) {
    if (!appModal) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHTML;
    modalFooter.innerHTML = footerHTML;
    appModal.style.display = 'flex';
    if (window.lucide) window.lucide.createIcons({ root: appModal });
}

function closeModal() {
    if (appModal) appModal.style.display = 'none';
}

function confirmDelete(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    openModal(
        "Confirm Deletion",
        `<p style="color: var(--text-primary);">Are you sure you want to remove <strong>"${book.title}"</strong> from the inventory?</p>
         <p class="text-sm" style="color: var(--danger); margin-top: 0.5rem;">This action cannot be undone.</p>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
         <button class="btn btn-danger" onclick="executeDelete(${book.id}); closeModal();"><i data-lucide="trash-2"></i> Delete</button>`
    );
}

function executeDelete(bookId) {
    deleteBook(bookId);
}

function openClearDataModal() {
    openModal(
        "Clear System Data",
        `<p style="color: var(--text-primary);">Are you sure you want to delete all local storage data?</p>
         <p class="text-sm" style="color: var(--danger); margin-top: 0.5rem;">This will log you out and permanently remove all books and users.</p>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
         <button class="btn btn-danger" onclick="executeClearData(); closeModal();"><i data-lucide="trash-2"></i> Yes, Clear Data</button>`
    );
}

function executeClearData() {
    localStorage.clear();
    location.reload();
}

function openAddBookModal() {
    switchView('dashboard-view');
    showToast("Info", "Use the Add Book form on the dashboard.", "success");
}

function openAddMemberModal() {
    openModal(
        "Add New Member",
        `<p style="color: var(--text-primary);">To add a new member, they must securely register from the authentication screen.</p>`,
        `<button class="btn btn-primary" onclick="closeModal()">Understood</button>`
    );
}

// Global Exposure
window.closeModal = closeModal;
window.confirmDelete = confirmDelete;
window.executeDelete = executeDelete;
window.openClearDataModal = openClearDataModal;
window.executeClearData = executeClearData;
window.openAddBookModal = openAddBookModal;
window.openAddMemberModal = openAddMemberModal;

function mockSocialLogin(provider) {
    showToast(`${provider} Login`, `Interactive mock: Setting up secure connection to ${provider}...`, "info");
    
    // Simulate short network delay
    setTimeout(() => {
        showToast("Social Login Failed", `Third-party login via ${provider} is disabled in this environment.`, "error");
        
        // Add minimal feedback to the form container itself
        const formToShake = !registerContainer.classList.contains('d-none') ? registerForm : loginForm;
        if (formToShake) {
            formToShake.classList.remove('shake');
            void formToShake.offsetWidth;
            formToShake.classList.add('shake');
        }

        const msgElement = !registerContainer.classList.contains('d-none') ? null : document.getElementById('login-error-msg');
        if (msgElement) {
            msgElement.textContent = `Authentication via ${provider} could not be completed.`;
            msgElement.classList.remove('d-none');
        }
    }, 800);
}
window.mockSocialLogin = mockSocialLogin;

// ==========================================
// 3. TOAST NOTIFICATIONS
// ==========================================
function showToast(title, message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconName = 'check-circle';
    if(type === 'error') iconName = 'x-circle';
    if(type === 'warning') iconName = 'alert-triangle';

    toast.innerHTML = `
        <i data-lucide="${iconName}" class="toast-icon"></i>
        <div class="toast-content">
            <h4 class="toast-title">${title}</h4>
            <p class="toast-message">${message}</p>
        </div>
    `;

    toastContainer.appendChild(toast);
    
    // Initialize icon for the new toast
    if (window.lucide) {
        window.lucide.createIcons({ root: toast });
    }

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300); // Wait for transition
    }, 3000);
}

// ==========================================
// 4. AUTHENTICATION LOGIC
// ==========================================

function toggleAuthMode() {
    loginContainer.classList.toggle('d-none');
    registerContainer.classList.toggle('d-none');
}

function handleLogin(event) {
    event.preventDefault();
    const user = loginUsernameInput.value.trim();
    const pass = loginPasswordInput.value.trim();
    const errorMsgElement = document.getElementById('login-error-msg');

    if (!user || !pass) {
        if (errorMsgElement) {
            errorMsgElement.textContent = "Username and password required.";
            errorMsgElement.classList.remove('d-none');
        }
        showToast("Error", "Username and password required.", "error");
        
        // Trigger shake
        loginForm.classList.remove('shake');
        void loginForm.offsetWidth; // force reflow
        loginForm.classList.add('shake');
        return;
    }

    const foundUser = users.find(u => u.username === user && u.password === pass);
    if (foundUser) {
        currentUser = foundUser;
        if (errorMsgElement) errorMsgElement.classList.add('d-none');
        saveSession();
        checkAuth();
        showToast("Success", `Welcome back, ${user}!`, "success");
    } else {
        if (errorMsgElement) {
            errorMsgElement.textContent = "Invalid username or password.";
            errorMsgElement.classList.remove('d-none');
        }
        showToast("Access Denied", "Invalid username or password.", "error");
        
        // Trigger shake
        loginForm.classList.remove('shake');
        void loginForm.offsetWidth; // force reflow
        loginForm.classList.add('shake');
    }
}

function handleSignup(event) {
    event.preventDefault();
    const user = regUsernameInput.value.trim();
    const pass = regPasswordInput.value.trim();

    if (!user || !pass) {
        showToast("Error", "Username and password required.", "error");
        return;
    }

    const existingUser = users.find(u => u.username === user);
    if (existingUser) {
        showToast("Error", "Username already exists.", "warning");
        return;
    }

    const newUser = { username: user, password: pass, role: 'Super Admin', status: 'Active', lastActive: 'Just now', permissions: { inventory: true, delete: false } };
    users.push(newUser);
    saveUsers();

    // Auto login after signup
    currentUser = newUser;
    saveSession();
    checkAuth();
    showToast("Account Created", "You have successfully registered.", "success");
}

function handleLogout() {
    currentUser = null;
    saveSession();
    
    // Clear forms
    loginUsernameInput.value = "";
    loginPasswordInput.value = "";
    regUsernameInput.value = "";
    regPasswordInput.value = "";
    
    checkAuth();
    showToast("Signed Out", "You have been logged out securely.", "warning");
}

function checkAuth() {
    if (currentUser) {
        authView.classList.add('d-none');
        appView.style.display = 'block';
        
        displayUsername.textContent = currentUser.username;
        const displayUserRole = document.getElementById('display-user-role');
        if (displayUserRole) displayUserRole.textContent = currentUser.role || 'Member';
        
        const displayUserAvatar = document.getElementById('display-user-avatar');
        if (displayUserAvatar) {
            displayUserAvatar.innerHTML = `${currentUser.username.charAt(0).toUpperCase()}
                <span id="user-status-dot" class="status-dot online"></span>`;
        }

        renderBooksUI(); // Initial render data when logged in
    } else {
        appView.style.display = 'none';
        authView.classList.remove('d-none');
    }
}

// Profile Context Menu Logic
const profileMenuToggle = document.getElementById('profile-menu-toggle');
const profileContextMenu = document.getElementById('profile-context-menu');

if (profileMenuToggle && profileContextMenu) {
    profileMenuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = profileContextMenu.style.display === 'none';
        profileContextMenu.style.display = isHidden ? 'block' : 'none';
    });
}

function toggleUserStatus(statusString) {
    const mainDot = document.getElementById('user-status-dot');
    if (mainDot) {
        if (statusString === 'online') {
            mainDot.className = 'status-dot online';
        } else {
            mainDot.className = 'status-dot away';
        }
    }
    if (profileContextMenu) profileContextMenu.style.display = 'none';
}
window.toggleUserStatus = toggleUserStatus;

function openMyBorrowedBooks() {
    if (!currentUser) return;
    
    // Filter books borrowed explicitly by this user
    const borrowedByMe = books.filter(b => b.isBorrowed && b.borrowerName === currentUser.username);
    
    let htmlContent = '<div class="content-grid" style="grid-template-columns: 1fr; gap: 1rem;">';
    if (borrowedByMe.length === 0) {
        htmlContent += `<div style="text-align: center; color: var(--text-muted); padding: 1rem;">You have not borrowed any books.</div>`;
    } else {
        borrowedByMe.forEach(book => {
            htmlContent += `
                <div class="book-item">
                    <div class="book-info">
                        <div class="book-icon"><i data-lucide="book"></i></div>
                        <div class="book-details">
                            <h3>${book.title}</h3>
                            <p>${book.author}</p>
                        </div>
                    </div>
                </div>`;
        });
    }
    htmlContent += '</div>';

    openModal(
        "My Borrowed Books",
        htmlContent,
        `<button class="btn btn-primary" onclick="closeModal()">Close</button>`
    );
    if (profileContextMenu) profileContextMenu.style.display = 'none';
}
window.openMyBorrowedBooks = openMyBorrowedBooks;

// Global Click Handler Additions
document.addEventListener('click', (e) => {
    // Existing notifications code...
    if (notificationsDropdown && notificationsBtn) {
        if (!notificationsDropdown.contains(e.target) && !notificationsBtn.contains(e.target)) {
            notificationsDropdown.style.display = 'none';
        }
    }
    // Profile Menu Click Away
    if (profileContextMenu && profileMenuToggle) {
        if (!profileContextMenu.contains(e.target) && !profileMenuToggle.contains(e.target)) {
            profileContextMenu.style.display = 'none';
        }
    }
});

// ==========================================
// 5. CORE LOGIC
// ==========================================

function handleAddBook(event) {
    event.preventDefault();

    const titleValue = titleInput.value.trim();
    const authorValue = authorInput.value.trim();
    const genreValue = genreInput.value;
    const yearValue = yearInput.value;

    if (titleValue === "" || authorValue === "" || !genreValue || !yearValue) {
        showToast("Validation Error", "Please provide all book details.", "error");
        return;
    }

    const newBook = {
        id: Date.now(),
        title: titleValue,
        author: authorValue,
        genre: genreValue,
        year: parseInt(yearValue, 10),
        isBorrowed: false
    };

    books.push(newBook);
    saveState();
    
    titleInput.value = "";
    authorInput.value = "";
    genreInput.value = "";
    yearInput.value = "";
    
    showToast("Book Added", `"${titleValue}" has been added to the inventory.`, "success");
    renderBooksUI();
}

function deleteBook(bookId) {
    const bookToDelete = books.find(b => b.id === bookId);
    books = books.filter(book => book.id !== bookId);
    
    saveState();
    showToast("Book Deleted", `"${bookToDelete.title}" was removed.`, "warning");
    renderBooksUI();
}

function toggleBorrowStatus(bookId) {
    const book = books.find(b => b.id === bookId);
    if(book) {
        if(book.isBorrowed) {
            book.isBorrowed = false;
            book.borrowerName = null;
            saveState();
            showToast("Status Updated", `"${book.title}" is returned and Available.`, "success");
            renderBooksUI();
        } else {
            openModal(
                "Lend Book",
                `<p style="color: var(--text-primary); margin-bottom: 0.5rem;">Who is borrowing <strong>"${book.title}"</strong>?</p>
                 <div class="input-group">
                    <div class="input-wrapper">
                        <i data-lucide="user" class="input-icon"></i>
                        <input type="text" id="borrower-input" placeholder="e.g., student username or ID" required style="width: 100%;" autocomplete="off">
                    </div>
                 </div>`,
                 `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
                  <button class="btn btn-primary" onclick="confirmLend(${book.id})"><i data-lucide="corner-down-left"></i> Confirm Lend</button>`
            );
            setTimeout(() => {
                const bInput = document.getElementById('borrower-input');
                if (bInput) bInput.focus();
            }, 50);
        }
    }
}

function confirmLend(bookId) {
    const bInput = document.getElementById('borrower-input');
    const borrower = bInput ? bInput.value.trim() : "Unknown";
    
    if(!borrower) {
        showToast("Error", "Please provide a borrower name.", "error"); return;
    }
    
    const book = books.find(b => b.id === bookId);
    if(book) {
        book.isBorrowed = true;
        book.borrowerName = borrower;
        saveState();
        showToast("Status Updated", `"${book.title}" loaned to ${borrower}.`, "success");
        renderBooksUI();
        closeModal();
    }
}
window.confirmLend = confirmLend;

function handleSearch(event) {
    searchQuery = event.target.value.toLowerCase();
    renderBooksUI();
}

let inventoryFilterStatus = 'all';
let inventoryFilterGenre = 'all';
let inventorySearchQuery = '';

// Inventory Listeners
if (filterStatus) filterStatus.addEventListener('change', (e) => { inventoryFilterStatus = e.target.value; renderInventoryUI(); });
if (filterGenre) filterGenre.addEventListener('change', (e) => { inventoryFilterGenre = e.target.value; renderInventoryUI(); });
if (inventorySearchInput) inventorySearchInput.addEventListener('input', (e) => { inventorySearchQuery = e.target.value.toLowerCase(); renderInventoryUI(); });

// Member Listeners
let memberFilterRole = 'all';
let memberSearchQuery = '';
const memberSearchInput = document.getElementById('member-search');
const filterMemberRole = document.getElementById('filter-member-role');

if (filterMemberRole) filterMemberRole.addEventListener('change', (e) => { memberFilterRole = e.target.value; renderMembersUI(); });
if (memberSearchInput) memberSearchInput.addEventListener('input', (e) => { memberSearchQuery = e.target.value.toLowerCase(); renderMembersUI(); });

function renderInventoryUI() {
    if (!fullInventoryList) return;
    fullInventoryList.innerHTML = "";

    const filteredBooks = books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(inventorySearchQuery) || book.author.toLowerCase().includes(inventorySearchQuery);
        const matchesStatus = inventoryFilterStatus === 'all' ? true : (inventoryFilterStatus === 'borrowed' ? book.isBorrowed : !book.isBorrowed);
        const matchesGenre = inventoryFilterGenre === 'all' ? true : book.genre === inventoryFilterGenre;
        return matchesSearch && matchesStatus && matchesGenre;
    });

    if (filteredBooks.length === 0) {
        fullInventoryList.innerHTML = `
            <div class="empty-state">
                <i data-lucide="filter"></i>
                <p>No books match your filters.</p>
            </div>
        `;
    } else {
        filteredBooks.forEach(book => {
            const statusBadge = book.isBorrowed 
                ? '<span class="badge badge-amber">Borrowed</span>'
                : '<span class="badge badge-emerald">Available</span>';
            
            const actionIcon = book.isBorrowed ? 'corner-down-left' : 'external-link';
            const actionText = book.isBorrowed ? 'Return' : 'Lend';
            const btnClass = book.isBorrowed ? 'btn-outline' : 'btn-outline';

            const bookItem = document.createElement('div');
            bookItem.className = 'book-item';
            bookItem.innerHTML = `
                <div class="book-info">
                    <div class="book-icon"><i data-lucide="book"></i></div>
                    <div class="book-details">
                        <h3>${book.title}</h3>
                        <p>${book.author} &bull; ${book.genre || 'Unknown'} &bull; ${book.year || 'N/A'}</p>
                    </div>
                </div>
                <div class="book-status">
                    ${statusBadge}
                </div>
                <div class="book-actions">
                    <button class="btn btn-small btn-outline" onclick="openEditBookModal(${book.id})" title="Edit">
                        <i data-lucide="edit"></i>
                    </button>
                    <button class="btn btn-small ${btnClass}" onclick="toggleBorrowStatus(${book.id})" title="${actionText}">
                        <i data-lucide="${actionIcon}"></i>
                    </button>
                    <button class="btn btn-small btn-danger" onclick="confirmDelete(${book.id})" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
            fullInventoryList.appendChild(bookItem);
        });
    }

    if (window.lucide) {
        window.lucide.createIcons({ root: fullInventoryList });
    }
}

function openEditBookModal(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    openModal(
        "Edit Book",
        `<form id="edit-book-form">
            <div class="input-group">
                <label>Title</label>
                <div class="input-wrapper"><input type="text" id="edit-title" value="${book.title}" required style="width: 100%;"></div>
            </div>
            <div class="input-group">
                <label>Author</label>
                <div class="input-wrapper"><input type="text" id="edit-author" value="${book.author}" required style="width: 100%;"></div>
            </div>
            <div class="input-group" style="display: flex; gap: 1rem;">
                <div style="flex:1;">
                    <label>Genre</label>
                    <select id="edit-genre" class="form-select">
                        <option value="Tech" ${book.genre === 'Tech' ? 'selected' : ''}>Tech</option>
                        <option value="Fiction" ${book.genre === 'Fiction' ? 'selected' : ''}>Fiction</option>
                        <option value="Design" ${book.genre === 'Design' ? 'selected' : ''}>Design</option>
                        <option value="Non-Fiction" ${book.genre === 'Non-Fiction' ? 'selected' : ''}>Non-Fiction</option>
                        <option value="Science" ${book.genre === 'Science' ? 'selected' : ''}>Science</option>
                    </select>
                </div>
                <div style="flex:1;">
                    <label>Year</label>
                    <div class="input-wrapper"><input type="number" id="edit-year" value="${book.year || ''}" required style="width: 100%;"></div>
                </div>
            </div>
        </form>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
         <button class="btn btn-primary" onclick="saveEditedBook(${book.id})"><i data-lucide="save"></i> Save Changes</button>`
    );
}
window.openEditBookModal = openEditBookModal;

function saveEditedBook(bookId) {
    const title = document.getElementById('edit-title').value.trim();
    const author = document.getElementById('edit-author').value.trim();
    const genre = document.getElementById('edit-genre').value;
    const year = document.getElementById('edit-year').value;

    if (!title || !author || !genre || !year) {
        showToast("Error", "Please fill in all details.", "error"); return;
    }

    const book = books.find(b => b.id === bookId);
    if (book) {
        book.title = title;
        book.author = author;
        book.genre = genre;
        book.year = parseInt(year, 10);
        saveState();
        showToast("Success", "Book updated successfully.", "success");
        renderBooksUI();
        closeModal();
    }
}
window.saveEditedBook = saveEditedBook;

// ==========================================
// 5. RENDERING & UI UPDATES
// ==========================================

function updateKPIs() {
    const total = books.length;
    const borrowed = books.filter(b => b.isBorrowed).length;
    const available = total - borrowed;

    statTotal.textContent = total;
    statAvailable.textContent = available;
    statBorrowed.textContent = borrowed;
}

function renderBooksUI() {
    allBooksList.innerHTML = "";
    borrowedBooksList.innerHTML = "";

    updateKPIs();

    // Apply Search Filter
    const filteredBooks = books.filter(book => {
        return book.title.toLowerCase().includes(searchQuery) || 
               book.author.toLowerCase().includes(searchQuery);
    });

    if (filteredBooks.length === 0) {
        allBooksList.innerHTML = `
            <div class="empty-state">
                <i data-lucide="search-x"></i>
                <p>No books found matching your criteria.</p>
            </div>
        `;
    } else {
        filteredBooks.forEach(book => {
            // Main Inventory List
            const statusBadge = book.isBorrowed 
                ? '<span class="badge badge-amber">Borrowed</span>'
                : '<span class="badge badge-emerald">Available</span>';
            
            const actionIcon = book.isBorrowed ? 'corner-down-left' : 'external-link';
            const actionText = book.isBorrowed ? 'Return' : 'Lend';
            const btnClass = book.isBorrowed ? 'btn-outline' : 'btn-outline';

            const bookItem = document.createElement('div');
            bookItem.className = 'book-item';
            bookItem.innerHTML = `
                <div class="book-info">
                    <div class="book-icon"><i data-lucide="book"></i></div>
                    <div class="book-details">
                        <h3>${book.title}</h3>
                        <p>${book.author}</p>
                    </div>
                </div>
                <div class="book-status">
                    ${statusBadge}
                </div>
                <div class="book-actions">
                    <button class="btn btn-small ${btnClass}" onclick="toggleBorrowStatus(${book.id})" title="${actionText}">
                        <i data-lucide="${actionIcon}"></i>
                    </button>
                    <button class="btn btn-small btn-danger" onclick="confirmDelete(${book.id})" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
            allBooksList.appendChild(bookItem);
        });
    }

    // Borrowed Books List (ignores search query for full visibility of active loans)
    const borrowedBooks = books.filter(b => b.isBorrowed);
    
    if (borrowedBooks.length === 0) {
        borrowedBooksList.innerHTML = `
            <div class="empty-state" style="padding: 2rem;">
                <i data-lucide="check-circle" class="text-emerald"></i>
                <p>All books are currently available.</p>
            </div>
        `;
    } else {
        borrowedBooks.forEach(book => {
            const bItem = document.createElement('div');
            bItem.className = 'book-item';
            
            // Mock time remaining progress
            const mockProgress = Math.floor(Math.random() * 60) + 30; // 30 to 90
            const isCritical = mockProgress > 80;
            const barColor = isCritical ? 'var(--danger)' : 'var(--primary)';
            
            bItem.innerHTML = `
                <div class="book-info">
                    <div class="book-icon" style="color: var(--amber);"><i data-lucide="clock"></i></div>
                    <div class="book-details" style="min-width: 150px;">
                        <h3>${book.title}</h3>
                        <p>Loaned to: <strong>${book.borrowerName || 'Unknown'}</strong></p>
                        <div style="margin-top: 0.5rem; width: 100%; height: 6px; background: var(--border-color); border-radius: var(--radius-full); overflow: hidden;">
                            <div style="height: 100%; width: ${mockProgress}%; background: ${barColor}; border-radius: var(--radius-full);"></div>
                        </div>
                    </div>
                </div>
                <div class="book-status">
                    <span class="badge badge-amber">${isCritical ? 'Overdue Soon' : 'Active'}</span>
                </div>
                <div class="book-actions">
                    <button class="btn btn-small btn-outline" onclick="showToast('Reminder Sent', 'Pinged ${book.borrowerName || 'user'}!', 'info')" title="Send Reminder">
                        <i data-lucide="send"></i>
                    </button>
                    <button class="btn btn-small btn-success" onclick="toggleBorrowStatus(${book.id})" title="Mark Returned">
                        <i data-lucide="check"></i> Mark Returned
                    </button>
                </div>
            `;
            borrowedBooksList.appendChild(bItem);
        });
    }

    renderInventoryUI();

    renderMembersUI();

    // Since we dynamically injected new icons into the DOM, we need to tell Lucide to render them.
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function renderMembersUI() {
    if (!fullMembersList) return;
    fullMembersList.innerHTML = "";
    
    const filteredUsers = users.filter(user => {
        const matchesSearch = user.username.toLowerCase().includes(memberSearchQuery);
        const matchesRole = memberFilterRole === 'all' ? true : user.role === memberFilterRole;
        return matchesSearch && matchesRole;
    });
    
    if (filteredUsers.length === 0) {
        fullMembersList.innerHTML = `
            <div class="empty-state">
                <i data-lucide="users"></i>
                <p>No registered members match your criteria.</p>
            </div>
        `;
    } else {
        filteredUsers.forEach(user => {
            const isSuspended = user.status === 'Suspended';
            const statusBadge = isSuspended ? '<span class="badge badge-gray">Suspended</span>' : '<span class="badge badge-emerald">Active</span>';
            const roleText = user.role || 'Member';
            const lastActive = user.lastActive || 'Never';

            const mItem = document.createElement('div');
            mItem.className = 'book-item';
            mItem.innerHTML = `
                <div class="book-info">
                    <div class="book-icon"><i data-lucide="user"></i></div>
                    <div class="book-details">
                        <h3>${user.username} <span class="text-xs text-muted" style="font-weight:normal; margin-left:8px;">Last active: ${lastActive}</span></h3>
                        <p>${roleText}</p>
                    </div>
                </div>
                <div class="book-status">
                    ${statusBadge}
                </div>
                <div class="book-actions">
                    <button class="btn btn-small btn-outline" onclick="showMemberInfo('${user.username}')" title="Details">
                        <i data-lucide="info"></i>
                    </button>
                    <button class="btn btn-small btn-outline" onclick="editMemberModal('${user.username}')" title="Edit Role">
                        <i data-lucide="edit"></i>
                    </button>
                    <button class="btn btn-small btn-danger" onclick="deleteMember('${user.username}')" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
            fullMembersList.appendChild(mItem);
        });
    }
}

function showMemberInfo(username) {
    const user = users.find(u => u.username === username);
    if (!user) return;
    
    // Mock Timeline Data
    const mockTimeline = `
        <div class="activity-timeline" style="text-align: left; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
            <h4 style="margin-bottom: 1rem; color: var(--text-primary); font-size: 0.9rem;">Recent Activity</h4>
            <div style="display: flex; gap: 0.75rem; margin-bottom: 0.75rem;">
                <div style="color: var(--primary);"><i data-lucide="log-in" style="width: 16px; height: 16px;"></i></div>
                <div><p style="font-size: 0.85rem; color: var(--text-primary);">Logged into dashboard</p><span style="font-size: 0.75rem; color: var(--text-muted);">${user.lastActive || 'Today, 09:41 AM'}</span></div>
            </div>
            <div style="display: flex; gap: 0.75rem; margin-bottom: 0.75rem;">
                <div style="color: var(--emerald);"><i data-lucide="book-open" style="width: 16px; height: 16px;"></i></div>
                <div><p style="font-size: 0.85rem; color: var(--text-primary);">Processed returned book</p><span style="font-size: 0.75rem; color: var(--text-muted);">Yesterday, 04:20 PM</span></div>
            </div>
            <div style="display: flex; gap: 0.75rem;">
                <div style="color: var(--amber);"><i data-lucide="settings" style="width: 16px; height: 16px;"></i></div>
                <div><p style="font-size: 0.85rem; color: var(--text-primary);">Updated system settings</p><span style="font-size: 0.75rem; color: var(--text-muted);">Mar 28, 11:05 AM</span></div>
            </div>
        </div>
    `;

    openModal(
        "Member Details",
        `<div style="text-align: center;">
            <div class="avatar" style="width: 64px; height: 64px; margin: 0 auto 1rem auto; font-size: 1.5rem; background: var(--primary-light); color: var(--primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">${user.username.charAt(0).toUpperCase()}</div>
            <h3 style="color: var(--text-primary); font-size: 1.25rem;">${user.username}</h3>
            <p style="color: var(--text-muted); margin-bottom: 0.5rem;">${user.role || 'Member'}</p>
            <span class="badge ${user.status === 'Suspended' ? 'badge-gray' : 'badge-emerald'}">${user.status || 'Active'}</span>
            ${mockTimeline}
        </div>`,
        `<button class="btn btn-primary" onclick="closeModal()">Done</button>`
    );
}

function editMemberModal(username) {
    const user = users.find(u => u.username === username);
    if (!user) return;
    
    // Ensure permissions exist
    const perms = user.permissions || { inventory: false, delete: false };

    openModal(
        "Edit Member Permissions",
        `<div class="input-group">
            <label>Role</label>
            <select id="edit-member-role" class="form-select">
                <option value="Super Admin" ${user.role === 'Super Admin' ? 'selected' : ''}>Super Admin</option>
                <option value="Librarian" ${user.role === 'Librarian' ? 'selected' : ''}>Librarian</option>
                <option value="Member" ${user.role === 'Member' ? 'selected' : ''}>Member</option>
            </select>
         </div>
         <div class="input-group">
            <label>Account Status</label>
            <select id="edit-member-status" class="form-select">
                <option value="Active" ${user.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Suspended" ${user.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
            </select>
         </div>
         <div style="margin-top: 1.5rem;">
            <p style="font-weight: 500; font-size: 0.9rem; margin-bottom: 1rem;">Specific Permissions</p>
            <div class="setting-item">
                <div class="setting-info">
                    <h4>Manage Inventory</h4>
                    <p>Add & edit standard details.</p>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" id="edit-perm-inventory" ${perms.inventory ? 'checked' : ''}>
                    <span class="slider"></span>
                </label>
            </div>
            <div class="setting-item">
                <div class="setting-info">
                    <h4>Destructive Actions</h4>
                    <p>Allows deleting books & members.</p>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" id="edit-perm-delete" ${perms.delete ? 'checked' : ''}>
                    <span class="slider"></span>
                </label>
            </div>
         </div>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
         <button class="btn btn-primary" onclick="saveMemberStatus('${user.username}')"><i data-lucide="save"></i> Save Changes</button>`
    );
}

function saveMemberStatus(username) {
    const role = document.getElementById('edit-member-role').value;
    const status = document.getElementById('edit-member-status').value;
    const permInventory = document.getElementById('edit-perm-inventory').checked;
    const permDelete = document.getElementById('edit-perm-delete').checked;
    
    const user = users.find(u => u.username === username);
    if (user) {
        user.role = role;
        user.status = status;
        user.permissions = { inventory: permInventory, delete: permDelete };
        
        saveUsers();
        showToast("Updated", `Permissions for ${username} saved successfully.`, "success");
        renderMembersUI();
        closeModal();
    }
}

function deleteMember(username) {
    openModal(
        "Confirm Deletion",
        `<p style="color: var(--text-primary);">Are you sure you want to remove user <strong>${username}</strong>?</p>
         <p class="text-sm" style="color: var(--danger); margin-top: 0.5rem;">This cannot be undone.</p>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
         <button class="btn btn-danger" onclick="executeDeleteMember('${username}');"><i data-lucide="trash-2"></i> Delete</button>`
    );
}

function executeDeleteMember(username) {
    if (currentUser && currentUser.username === username) {
        showToast("Error", "You cannot delete yourself.", "error");
        closeModal();
        return;
    }
    users = users.filter(u => u.username !== username);
    saveUsers();
    showToast("Deleted", `User ${username} removed.`, "warning");
    renderMembersUI();
    closeModal();
}

window.showMemberInfo = showMemberInfo;
window.editMemberModal = editMemberModal;
window.saveMemberStatus = saveMemberStatus;
window.deleteMember = deleteMember;
window.executeDeleteMember = executeDeleteMember;

// ==========================================
// 8. INITIALIZATION
// ==========================================

addBookForm.addEventListener('submit', handleAddBook);
searchInput.addEventListener('input', handleSearch);

loginForm.addEventListener('submit', handleLogin);
registerForm.addEventListener('submit', handleSignup);
logoutBtn.addEventListener('click', handleLogout);

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        currentThemeIndex = (currentThemeIndex + 1) % THEMES.length;
        applyTheme();
        showToast("Theme Updated", `Switched to ${THEMES[currentThemeIndex]} mode.`, "success");
    });
}

if (settingsThemeBtn) {
    settingsThemeBtn.addEventListener('click', () => {
        currentThemeIndex = (currentThemeIndex + 1) % THEMES.length;
        applyTheme();
        showToast("Theme Updated", `Switched to ${THEMES[currentThemeIndex]} mode.`, "success");
    });
}

// -----------------------------
// NAVIGATION VIEW SWITCHER
// -----------------------------
function switchView(targetId) {
    viewSections.forEach(section => {
        section.style.display = 'none';
        section.classList.remove('active');
    });
    sidebarNavItems.forEach(item => item.classList.remove('active'));
    
    // Switch Views
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
        targetSection.style.display = 'block';
        setTimeout(() => targetSection.classList.add('active'), 10);
    }
    
    const activeNav = Array.from(sidebarNavItems).find(n => n.dataset.target === targetId);
    if (activeNav) activeNav.classList.add('active');
}
window.switchView = switchView;

sidebarNavItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const target = item.dataset.target;
        if (target) switchView(target);
    });
});

// ==========================================
// 10. NOTIFICATIONS & HELP
// ==========================================
let notifications = [
    { id: 1, title: 'New Registration', message: 'User "jdoe" just registered as Admin.', type: 'info', read: false },
    { id: 2, title: 'Overdue Book Alert', message: '"Clean Code" is overdue by 2 days.', type: 'warning', read: false },
    { id: 3, title: 'System Updated', message: 'LibAdmin platform v2.1 successfully deployed.', type: 'success', read: false }
];

function renderNotifications() {
    if (!notificationsList) return;
    notificationsList.innerHTML = '';
    
    const unreadCount = notifications.filter(n => !n.read).length;
    if (notificationCount) {
        notificationCount.textContent = unreadCount;
        notificationCount.style.display = unreadCount > 0 ? 'flex' : 'none';
    }

    if (notifications.length === 0) {
        notificationsList.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-muted);">No notifications.</div>`;
    } else {
        notifications.forEach(notif => {
            let iconColorClass = 'text-primary';
            let iconName = 'info';
            if (notif.type === 'warning') { iconColorClass = 'text-amber'; iconName = 'alert-triangle'; }
            if (notif.type === 'success') { iconColorClass = 'text-emerald'; iconName = 'check-circle'; }

            const item = document.createElement('div');
            item.className = `notification-item ${notif.read ? '' : 'unread'}`;
            item.onclick = () => {
                notif.read = true;
                renderNotifications();
            };
            item.innerHTML = `
                <div class="notification-icon" style="background: rgba(255,255,255,0.05);">
                    <i data-lucide="${iconName}" class="${iconColorClass}" style="width: 18px; height: 18px;"></i>
                </div>
                <div class="notification-content">
                    <h4>${notif.title}</h4>
                    <p>${notif.message}</p>
                </div>
            `;
            notificationsList.appendChild(item);
        });
        if (window.lucide) window.lucide.createIcons({ root: notificationsList });
    }
}

function markAllNotificationsRead() {
    notifications.forEach(n => n.read = true);
    renderNotifications();
}
window.markAllNotificationsRead = markAllNotificationsRead;

if (notificationsBtn && notificationsDropdown) {
    notificationsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notificationsDropdown.style.display = notificationsDropdown.style.display === 'none' ? 'block' : 'none';
    });
}

// Close dropdown when clicking outside handled by top-level global listener

// Help Modal
if (helpBtn) {
    helpBtn.addEventListener('click', () => {
        openModal(
            "LibAdmin Documentation",
            `<div style="color: var(--text-primary); line-height: 1.6;">
                <h3 style="margin-bottom: 0.5rem; font-size: 1.1rem;">1. Quick Dashboard</h3>
                <p class="text-muted" style="margin-bottom: 1.25rem;">Use the Dashboard to quickly view key metrics and add new books to the catalog. Books can be marked as loaned or returned directly.</p>
                
                <h3 style="margin-bottom: 0.5rem; font-size: 1.1rem;">2. Managing Inventory</h3>
                <p class="text-muted" style="margin-bottom: 1.25rem;">Navigate to the Inventory tab for a full comprehensive view of all library assets and details.</p>

                <h3 style="margin-bottom: 0.5rem; font-size: 1.1rem;">3. User Account</h3>
                <p class="text-muted" style="margin-bottom: 1.25rem;">Under Settings, you can configure your theme and delete all system data using the Factory Reset tool.</p>

                <p class="text-muted">Need more help? Contact your IT department or read the <a href="#" class="text-primary">administrator guide</a>.</p>
            </div>`,
            `<button class="btn btn-primary" onclick="closeModal()">Got it</button>`
        );
    });
}

// Compact Mode Toggle
if (compactViewToggle) {
    const isCompact = localStorage.getItem('library_admin_compact') === 'true';
    compactViewToggle.checked = isCompact;
    if (isCompact) document.body.classList.add('compact-mode');
    
    compactViewToggle.addEventListener('change', (e) => {
        const checked = e.target.checked;
        localStorage.setItem('library_admin_compact', checked);
        if (checked) {
            document.body.classList.add('compact-mode');
            showToast("Appearance", "Compact mode enabled.", "success");
        } else {
            document.body.classList.remove('compact-mode');
            showToast("Appearance", "Compact mode disabled.", "success");
        }
    });
}

// Mobile Responsive Navigation
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileOverlay = document.getElementById('mobile-overlay');
const appSidebar = document.querySelector('.sidebar');

if (mobileMenuBtn && appSidebar && mobileOverlay) {
    mobileMenuBtn.addEventListener('click', () => {
        appSidebar.classList.add('open');
        mobileOverlay.classList.add('active');
    });

    mobileOverlay.addEventListener('click', () => {
        appSidebar.classList.remove('open');
        mobileOverlay.classList.remove('active');
    });

    // Close sidebar on clicking a nav item
    sidebarNavItems.forEach(item => {
        item.addEventListener('click', () => {
             appSidebar.classList.remove('open');
             mobileOverlay.classList.remove('active');
        });
    });
}

// ==========================================
// INITIALIZATION KICK-OFF
// ==========================================
// Global scope expose for the inline onclick handler
window.toggleAuthMode = toggleAuthMode;

// Initial renders
applyTheme();
checkAuth();
renderNotifications();
