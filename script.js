// Global variables
let currentUser = null;
let tickets = [];
let currentView = 'dashboard';
let viewHistory = [];
let isDarkMode = true; // Default to dark mode

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadSampleData();
    updateDashboard();
    
    // Load theme preference
    loadThemePreference();
    
    // Show login modal immediately for priority
    showLoginModal();
    
    // Show welcome page first, navigation will appear after user clicks "Get Started"
    showView('welcome');
});

// Initialize the application
function initializeApp() {
    // Set up event listeners
    setupNavigation();
    setupForms();
    setupFilters();
    setupThemeToggle();
}

// Set up theme toggle
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

// Toggle theme
function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('light-mode', !isDarkMode);
    
    // Update theme toggle icon
    const themeIcon = document.querySelector('.theme-toggle i');
    if (themeIcon) {
        themeIcon.className = isDarkMode ? 'fas fa-moon' : 'fas fa-sun';
    }
    
    // Save theme preference
    localStorage.setItem('quickdesk_theme', isDarkMode ? 'dark' : 'light');
}

// Load theme preference
function loadThemePreference() {
    const savedTheme = localStorage.getItem('quickdesk_theme');
    if (savedTheme) {
        isDarkMode = savedTheme === 'dark';
        document.body.classList.toggle('light-mode', !isDarkMode);
        
        // Update theme toggle icon
        const themeIcon = document.querySelector('.theme-toggle i');
        if (themeIcon) {
            themeIcon.className = isDarkMode ? 'fas fa-moon' : 'fas fa-sun';
        }
    }
}

// Set up navigation
function setupNavigation() {
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.getAttribute('data-view');
            showView(view);
        });
    });

    // Login/Logout/Register buttons
    document.getElementById('loginBtn').addEventListener('click', showLoginModal);
    document.getElementById('registerBtn').addEventListener('click', showRegisterModal);
    document.getElementById('logoutBtn').addEventListener('click', logout);
}

// Set up forms
function setupForms() {
    // Ticket form
    const ticketForm = document.getElementById('ticketForm');
    if (ticketForm) {
        ticketForm.addEventListener('submit', handleTicketSubmit);
    }

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Reply form
    const replyForm = document.getElementById('replyForm');
    if (replyForm) {
        replyForm.addEventListener('submit', handleReply);
    }

    // Change password form
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }

    // Edit profile form
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', handleEditProfile);
    }

    // Setup avatar upload functionality
    setupAvatarUpload();
    setupPasswordStrength();
}

// Setup avatar upload
function setupAvatarUpload() {
    const avatarUpload = document.getElementById('avatarUpload');
    const editAvatarUpload = document.getElementById('editAvatarUpload');
    
    if (avatarUpload) {
        avatarUpload.addEventListener('change', handleAvatarUpload);
    }
    
    if (editAvatarUpload) {
        editAvatarUpload.addEventListener('change', handleAvatarUpload);
    }
}

// Setup password strength indicator
function setupPasswordStrength() {
    const newPassword = document.getElementById('newPassword');
    if (newPassword) {
        newPassword.addEventListener('input', checkPasswordStrength);
    }
}

// Handle avatar upload
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        showNotification('Please select an image file', 'error');
        return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showNotification('Image size must be less than 5MB', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        
        // Update all avatar elements
        const avatarElements = document.querySelectorAll('.profile-avatar');
        avatarElements.forEach(avatar => {
            // Clear existing content
            avatar.innerHTML = '';
            
            // Create and add image
            const img = document.createElement('img');
            img.src = imageData;
            img.alt = 'Profile Picture';
            avatar.appendChild(img);
        });

        // Save to localStorage
        localStorage.setItem('quickdesk_avatar', imageData);
        
        showNotification('Profile picture updated successfully!', 'success');
    };
    
    reader.readAsDataURL(file);
}

// Check password strength
function checkPasswordStrength(event) {
    const password = event.target.value;
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    
    if (!strengthFill || !strengthText) return;

    let strength = 0;
    let feedback = '';

    // Check length
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    
    // Check for different character types
    if (/[a-z]/.test(password)) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    // Update strength indicator
    strengthFill.className = 'strength-fill';
    if (strength <= 2) {
        strengthFill.classList.add('weak');
        feedback = 'Weak password';
    } else if (strength <= 4) {
        strengthFill.classList.add('medium');
        feedback = 'Medium strength password';
    } else {
        strengthFill.classList.add('strong');
        feedback = 'Strong password';
    }
    
    strengthText.textContent = feedback;
}

// Show change password modal
function showChangePasswordModal() {
    if (!currentUser) {
        showNotification('Please login to change your password', 'error');
        return;
    }
    closeAllModals();
    document.getElementById('changePasswordModal').style.display = 'block';
}

// Handle change password
function handleChangePassword(e) {
    e.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    if (newPassword.length < 8) {
        showNotification('New password must be at least 8 characters long', 'error');
        return;
    }

    if (newPassword !== confirmPassword) {
        showNotification('New passwords do not match', 'error');
        return;
    }

    // Check current password (simple check for demo)
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === currentUser.email);
    
    if (!user || user.password !== currentPassword) {
        showNotification('Current password is incorrect', 'error');
        return;
    }

    // Update password
    user.password = newPassword;
    localStorage.setItem('users', JSON.stringify(users));

    closeModal('changePasswordModal');
    showNotification('Password changed successfully!', 'success');
    
    // Clear form
    e.target.reset();
    document.getElementById('strengthFill').className = 'strength-fill';
    document.getElementById('strengthText').textContent = 'Password strength';
}

// Show edit profile modal
function editProfile() {
    if (!currentUser) {
        showNotification('Please login to edit your profile', 'error');
        return;
    }
    
    closeAllModals();
    
    // Populate form with current user data
    document.getElementById('editProfileName').value = currentUser.name;
    document.getElementById('editProfileEmail').value = currentUser.email;
    document.getElementById('editProfilePhone').value = currentUser.phone || '';
    document.getElementById('editProfileBio').value = currentUser.bio || '';
    
    // Load avatar if exists
    const savedAvatar = localStorage.getItem('quickdesk_avatar');
    if (savedAvatar) {
        const editAvatar = document.getElementById('editProfileAvatar');
        editAvatar.innerHTML = `<img src="${savedAvatar}" alt="Profile Picture">`;
    }
    
    document.getElementById('editProfileModal').style.display = 'block';
}

// Handle edit profile
function handleEditProfile(e) {
    e.preventDefault();

    const name = document.getElementById('editProfileName').value;
    const email = document.getElementById('editProfileEmail').value;
    const phone = document.getElementById('editProfilePhone').value;
    const bio = document.getElementById('editProfileBio').value;

    if (!name || !email) {
        showNotification('Please fill in required fields', 'error');
        return;
    }

    // Update current user
    currentUser.name = name;
    currentUser.email = email;
    currentUser.phone = phone;
    currentUser.bio = bio;

    // Update in localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...currentUser };
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Update UI
    updateUserInterface();
    loadProfile();

    closeModal('editProfileModal');
    showNotification('Profile updated successfully!', 'success');
}

// Set up filters
function setupFilters() {
    // Status filter
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', filterTickets);
    }

    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterTickets);
    }

    // Search input
    const searchInput = document.getElementById('searchTickets');
    if (searchInput) {
        searchInput.addEventListener('input', filterTickets);
    }

    // Sort select
    const sortSelect = document.getElementById('sortTickets');
    if (sortSelect) {
        sortSelect.addEventListener('change', filterTickets);
    }
}

// Show view
function showView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });

    // Show selected view
    const targetView = document.getElementById(viewName);
    if (targetView) {
        targetView.classList.add('active');
        currentView = viewName;
        
        // Show navigation bar for all views except welcome
        const navbar = document.getElementById('mainNavbar');
        if (navbar) {
            if (viewName === 'welcome') {
                navbar.style.display = 'none';
            } else {
                navbar.style.display = 'block';
            }
        }
        
        // Update navigation (skip for welcome view)
        if (viewName !== 'welcome') {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            
            const activeLink = document.querySelector(`[data-view="${viewName}"]`);
            if (activeLink) {
                activeLink.classList.add('active');
            }
        }

        // Load view-specific content
        loadViewContent(viewName);
    }
}

// Load view-specific content
function loadViewContent(viewName) {
    switch (viewName) {
        case 'welcome':
            // Welcome page content is static HTML
            break;
        case 'dashboard':
            updateDashboard();
            break;
        case 'tickets':
            loadTickets();
            break;
        case 'create-ticket':
            // Form is already in HTML
            break;
        case 'profile':
            loadProfile();
            break;
        case 'agent-dashboard':
            loadAgentDashboard();
            break;
        case 'admin':
            loadAdminPanel();
            break;
    }
}

// Update dashboard
function updateDashboard() {
    updateStats();
    loadRecentTickets();
}

// Update statistics
function updateStats() {
    const totalTickets = tickets.length;
    const openTickets = tickets.filter(ticket => ticket.status === 'open').length;
    const inProgressTickets = tickets.filter(ticket => ticket.status === 'in-progress').length;
    const resolvedTickets = tickets.filter(ticket => ticket.status === 'resolved').length;

    document.getElementById('totalTickets').textContent = totalTickets;
    document.getElementById('openTickets').textContent = openTickets;
    document.getElementById('inProgressTickets').textContent = inProgressTickets;
    document.getElementById('resolvedTickets').textContent = resolvedTickets;
}

// Load recent tickets
function loadRecentTickets() {
    const recentTicketsList = document.getElementById('recentTicketsList');
    if (!recentTicketsList) return;

    const recentTickets = tickets.slice(0, 5); // Show last 5 tickets
    recentTicketsList.innerHTML = '';

    if (recentTickets.length === 0) {
        recentTicketsList.innerHTML = '<p style="text-align: center; color: rgba(255, 255, 255, 0.7);">No tickets found</p>';
        return;
    }

    recentTickets.forEach(ticket => {
        const ticketElement = createTicketElement(ticket);
        recentTicketsList.appendChild(ticketElement);
    });
}

// Load tickets
function loadTickets() {
    const ticketsList = document.getElementById('ticketsList');
    if (!ticketsList) return;

    ticketsList.innerHTML = '';
    
    if (tickets.length === 0) {
        ticketsList.innerHTML = '<p style="text-align: center; color: rgba(255, 255, 255, 0.7);">No tickets found</p>';
        return;
    }

    tickets.forEach(ticket => {
        const ticketElement = createTicketElement(ticket);
        ticketsList.appendChild(ticketElement);
    });
}

// Create ticket element
function createTicketElement(ticket) {
    const ticketDiv = document.createElement('div');
    ticketDiv.className = 'ticket-item';
    ticketDiv.onclick = () => showTicketDetail(ticket.id);

    ticketDiv.innerHTML = `
        <div class="ticket-header">
            <div>
                <div class="ticket-title">${ticket.subject}</div>
                <div class="ticket-meta">
                    <span class="ticket-id">#${ticket.id}</span>
                    <span class="status-badge ${ticket.status}">${ticket.status.replace('-', ' ')}</span>
                    <span class="priority-badge ${ticket.priority}">${ticket.priority}</span>
                    <span style="color: rgba(255, 255, 255, 0.6); font-size: 0.85rem;">${formatDate(ticket.createdAt)}</span>
                </div>
            </div>
        </div>
        <div class="ticket-description">${ticket.description.substring(0, 150)}${ticket.description.length > 150 ? '...' : ''}</div>
    `;

    return ticketDiv;
}

// Show ticket detail
function showTicketDetail(ticketId) {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    // Store current view in history
    viewHistory.push(currentView);

    // Update ticket detail view
    document.getElementById('ticketDetailTitle').textContent = `Ticket #${ticket.id}`;
    document.getElementById('ticketId').textContent = `#${ticket.id}`;
    document.getElementById('ticketStatus').textContent = ticket.status.replace('-', ' ');
    document.getElementById('ticketStatus').className = `status-badge ${ticket.status}`;
    document.getElementById('ticketPriority').textContent = ticket.priority;
    document.getElementById('ticketPriority').className = `priority-badge ${ticket.priority}`;
    document.getElementById('ticketSubject').textContent = ticket.subject;
    document.getElementById('ticketDescription').textContent = ticket.description;

    // Load timeline
    loadTicketTimeline(ticket);

    showView('ticket-detail');
}

// Load ticket timeline
function loadTicketTimeline(ticket) {
    const timeline = document.getElementById('ticketTimeline');
    if (!timeline) return;

    timeline.innerHTML = '';

    // Add initial ticket creation
    const initialItem = createTimelineItem(
        ticket.createdBy,
        ticket.createdAt,
        `Created ticket: ${ticket.subject}`,
        'user'
    );
    timeline.appendChild(initialItem);

    // Add replies if any
    if (ticket.replies && ticket.replies.length > 0) {
        ticket.replies.forEach(reply => {
            const replyItem = createTimelineItem(
                reply.author,
                reply.date,
                reply.message,
                reply.author === 'Support Agent' ? 'agent' : 'user'
            );
            timeline.appendChild(replyItem);
        });
    }
}

// Create timeline item
function createTimelineItem(author, date, message, type) {
    const item = document.createElement('div');
    item.className = 'timeline-item';

    const avatar = document.createElement('div');
    avatar.className = 'timeline-avatar';
    avatar.textContent = author.charAt(0).toUpperCase();

    const content = document.createElement('div');
    content.className = 'timeline-content';
    content.innerHTML = `
        <div class="timeline-header">
            <span class="timeline-author">${author}</span>
            <span class="timeline-date">${formatDate(date)}</span>
        </div>
        <div class="timeline-message">${message}</div>
    `;

    item.appendChild(avatar);
    item.appendChild(content);

    return item;
}

// Go back
function goBack() {
    if (viewHistory.length > 0) {
        const previousView = viewHistory.pop();
        showView(previousView);
    } else {
        showView('dashboard');
    }
}

// Handle ticket submission
function handleTicketSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const ticket = {
        id: generateTicketId(),
        subject: formData.get('ticketSubject') || document.getElementById('ticketSubject').value,
        category: formData.get('ticketCategory') || document.getElementById('ticketCategory').value,
        description: formData.get('ticketDescription') || document.getElementById('ticketDescription').value,
        priority: formData.get('ticketPriority') || document.getElementById('ticketPriority').value,
        status: 'open',
        createdAt: new Date(),
        createdBy: currentUser ? currentUser.name : 'Guest',
        replies: []
    };

    tickets.unshift(ticket); // Add to beginning of array
    saveTickets();
    
    showNotification('Ticket created successfully!', 'success');
    e.target.reset();
    showView('dashboard');
}

// Handle login
function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;

    if (!email || !password) {
        showNotification('Please enter email and password', 'error');
        return;
    }

    // Check registered users first
    const registeredUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const user = registeredUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
        // User found in registered users
        currentUser = {
            name: user.name,
            email: user.email,
            role: user.role
        };
    } else {
        // Fallback to simple authentication for demo purposes
        currentUser = {
            name: email.split('@')[0],
            email: email,
            role: role
        };
    }

    updateUserInterface();
    closeModal('loginModal');
    showNotification('Login successful!', 'success');
    
    // Show role-specific views
    if (currentUser.role === 'admin') {
        document.querySelector('.admin-only').style.display = 'block';
    } else if (currentUser.role === 'agent') {
        document.querySelector('.agent-only').style.display = 'block';
    }
}

// Handle registration
function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const role = document.getElementById('registerRole').value;
    const termsAccepted = document.getElementById('registerTerms').checked;

    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long', 'error');
        return;
    }

    if (!termsAccepted) {
        showNotification('Please accept the terms and conditions', 'error');
        return;
    }

    // Check if user already exists (simple check)
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const userExists = existingUsers.find(user => user.email === email);
    
    if (userExists) {
        showNotification('User with this email already exists', 'error');
        return;
    }

    // Create new user
    const newUser = {
        name: name,
        email: email,
        password: password, // In real app, this should be hashed
        role: role,
        createdAt: new Date()
    };

    // Save user to localStorage
    existingUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(existingUsers));

    // Auto-login the new user
    currentUser = {
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
    };

    updateUserInterface();
    closeModal('registerModal');
    showNotification('Registration successful! Welcome to QuickDesk!', 'success');
    
    // Show role-specific views
    if (role === 'admin') {
        document.querySelector('.admin-only').style.display = 'block';
    } else if (role === 'agent') {
        document.querySelector('.agent-only').style.display = 'block';
    }
}

// Handle reply
function handleReply(e) {
    e.preventDefault();

    const message = document.getElementById('replyMessage').value;
    if (!message.trim()) return;

    const ticketId = document.getElementById('ticketId').textContent.replace('#', '');
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (ticket) {
        const reply = {
            author: currentUser ? currentUser.name : 'Guest',
            date: new Date(),
            message: message
        };

        if (!ticket.replies) ticket.replies = [];
        ticket.replies.push(reply);

        // Update ticket status if agent replies
        if (currentUser && currentUser.role === 'agent' && ticket.status === 'open') {
            ticket.status = 'in-progress';
        }

        saveTickets();
        loadTicketTimeline(ticket);
        document.getElementById('replyMessage').value = '';
        showNotification('Reply sent successfully!', 'success');
    }
}

// Update user interface
function updateUserInterface() {
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    if (currentUser) {
        userName.textContent = currentUser.name;
        userRole.textContent = currentUser.role;
        loginBtn.style.display = 'none';
        registerBtn.style.display = 'none';
        logoutBtn.style.display = 'block';
    } else {
        userName.textContent = 'Guest';
        userRole.textContent = 'Guest';
        loginBtn.style.display = 'block';
        registerBtn.style.display = 'block';
        logoutBtn.style.display = 'none';
    }
}

// Logout
function logout() {
    currentUser = null;
    updateUserInterface();
    
    // Hide role-specific views
    document.querySelectorAll('.admin-only, .agent-only').forEach(el => {
        el.style.display = 'none';
    });
    
    showView('dashboard');
    showNotification('Logged out successfully', 'success');
}

// Show login modal
function showLoginModal() {
    // Close any other modals first
    closeAllModals();
    document.getElementById('loginModal').style.display = 'block';
}

// Show register modal
function showRegisterModal() {
    // Close any other modals first
    closeAllModals();
    document.getElementById('registerModal').style.display = 'block';
}

// Close all modals
function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.style.display = 'none';
    });
}

// Show terms of service (placeholder)
function showTerms() {
    showNotification('Terms of Service: This is a demo application. In a real application, this would link to your terms of service page.', 'info');
}

// Show privacy policy (placeholder)
function showPrivacy() {
    showNotification('Privacy Policy: This is a demo application. In a real application, this would link to your privacy policy page.', 'info');
}

// Close modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    const messageElement = document.getElementById('notificationMessage');
    
    messageElement.textContent = message;
    notification.style.display = 'block';
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        hideNotification();
    }, 5000);
}

// Hide notification
function hideNotification() {
    document.getElementById('notification').style.display = 'none';
}

// Filter tickets
function filterTickets() {
    const statusFilter = document.getElementById('statusFilter')?.value;
    const categoryFilter = document.getElementById('categoryFilter')?.value;
    const searchTerm = document.getElementById('searchTickets')?.value.toLowerCase();
    const sortBy = document.getElementById('sortTickets')?.value;

    let filteredTickets = [...tickets];

    // Apply filters
    if (statusFilter) {
        filteredTickets = filteredTickets.filter(ticket => ticket.status === statusFilter);
    }

    if (categoryFilter) {
        filteredTickets = filteredTickets.filter(ticket => ticket.category === categoryFilter);
    }

    if (searchTerm) {
        filteredTickets = filteredTickets.filter(ticket => 
            ticket.subject.toLowerCase().includes(searchTerm) ||
            ticket.description.toLowerCase().includes(searchTerm)
        );
    }

    // Apply sorting
    switch (sortBy) {
        case 'recent':
            filteredTickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
        case 'oldest':
            filteredTickets.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            break;
        case 'status':
            filteredTickets.sort((a, b) => a.status.localeCompare(b.status));
            break;
        case 'category':
            filteredTickets.sort((a, b) => a.category.localeCompare(b.category));
            break;
    }

    // Update display
    const ticketsList = document.getElementById('ticketsList');
    if (ticketsList) {
        ticketsList.innerHTML = '';
        
        if (filteredTickets.length === 0) {
            ticketsList.innerHTML = '<p style="text-align: center; color: rgba(255, 255, 255, 0.7);">No tickets found</p>';
            return;
        }

        filteredTickets.forEach(ticket => {
            const ticketElement = createTicketElement(ticket);
            ticketsList.appendChild(ticketElement);
        });
    }
}

// Load agent dashboard
function loadAgentDashboard() {
    if (!currentUser || currentUser.role !== 'agent') {
        showNotification('Access denied. Agent privileges required.', 'error');
        showView('dashboard');
        return;
    }

    const assignedTickets = tickets.filter(ticket => ticket.status === 'open' || ticket.status === 'in-progress');
    const unassignedTickets = tickets.filter(ticket => ticket.status === 'open');
    const resolvedToday = tickets.filter(ticket => 
        ticket.status === 'resolved' && 
        new Date(ticket.updatedAt || ticket.createdAt).toDateString() === new Date().toDateString()
    ).length;

    document.getElementById('assignedTickets').textContent = assignedTickets.length;
    document.getElementById('unassignedTickets').textContent = unassignedTickets.length;
    document.getElementById('resolvedToday').textContent = resolvedToday;

    // Load agent's tickets
    const myTicketsList = document.getElementById('myTicketsList');
    if (myTicketsList) {
        myTicketsList.innerHTML = '';
        assignedTickets.forEach(ticket => {
            const ticketElement = createTicketElement(ticket);
            myTicketsList.appendChild(ticketElement);
        });
    }

    // Load all tickets
    const allTicketsList = document.getElementById('allTicketsList');
    if (allTicketsList) {
        allTicketsList.innerHTML = '';
        tickets.forEach(ticket => {
            const ticketElement = createTicketElement(ticket);
            allTicketsList.appendChild(ticketElement);
        });
    }
}

// Load admin panel
function loadAdminPanel() {
    if (!currentUser || currentUser.role !== 'admin') {
        showNotification('Access denied. Admin privileges required.', 'error');
        showView('dashboard');
        return;
    }

    // Set up admin tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            switchAdminTab(tabName);
        });
    });
}

// Switch admin tab
function switchAdminTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
}

// Load profile data
function loadProfile() {
    if (!currentUser) {
        showNotification('Please login to view your profile', 'error');
        showView('dashboard');
        return;
    }

    // Update profile information
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileRole').textContent = currentUser.role;
    
    // Set joined date
    const joinedDate = currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString() : 'Recently';
    document.getElementById('profileJoined').textContent = joinedDate;

    // Load avatar if exists
    const savedAvatar = localStorage.getItem('quickdesk_avatar');
    if (savedAvatar) {
        const avatar = document.getElementById('profileAvatar');
        avatar.innerHTML = `<img src="${savedAvatar}" alt="Profile Picture">`;
    }

    // Calculate profile statistics
    const userTickets = tickets.filter(ticket => ticket.createdBy === currentUser.name);
    const resolvedTickets = userTickets.filter(ticket => ticket.status === 'resolved');
    const openTickets = userTickets.filter(ticket => ticket.status === 'open' || ticket.status === 'in-progress');

    document.getElementById('profileTickets').textContent = userTickets.length;
    document.getElementById('profileResolved').textContent = resolvedTickets.length;
    document.getElementById('profileOpen').textContent = openTickets.length;
}

// Edit profile function
function editProfile() {
    showNotification('Edit profile functionality will be implemented in the next update', 'info');
}

// Change password function
function changePassword() {
    showNotification('Change password functionality will be implemented in the next update', 'info');
}

// Utility functions
function generateTicketId() {
    return 'TKT-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function saveTickets() {
    localStorage.setItem('quickdesk_tickets', JSON.stringify(tickets));
}

function loadSampleData() {
    const savedTickets = localStorage.getItem('quickdesk_tickets');
    if (savedTickets) {
        tickets = JSON.parse(savedTickets);
    } else {
        // Load sample data
        tickets = [
            {
                id: 'TKT-001',
                subject: 'Login Issue',
                category: 'technical',
                description: 'I am unable to log into my account. Getting an error message.',
                priority: 'high',
                status: 'open',
                createdAt: new Date(Date.now() - 86400000), // 1 day ago
                createdBy: 'John Doe',
                replies: []
            },
            {
                id: 'TKT-002',
                subject: 'Billing Question',
                category: 'billing',
                description: 'I have a question about my recent invoice.',
                priority: 'medium',
                status: 'in-progress',
                createdAt: new Date(Date.now() - 172800000), // 2 days ago
                createdBy: 'Jane Smith',
                replies: [
                    {
                        author: 'Support Agent',
                        date: new Date(Date.now() - 86400000),
                        message: 'Thank you for your inquiry. I am looking into your billing question and will get back to you shortly.'
                    }
                ]
            },
            {
                id: 'TKT-003',
                subject: 'Feature Request',
                category: 'feature',
                description: 'It would be great to have a dark mode option in the application.',
                priority: 'low',
                status: 'resolved',
                createdAt: new Date(Date.now() - 259200000), // 3 days ago
                createdBy: 'Mike Johnson',
                replies: [
                    {
                        author: 'Support Agent',
                        date: new Date(Date.now() - 172800000),
                        message: 'Thank you for your suggestion. We have added this to our feature roadmap.'
                    }
                ]
            }
        ];
        saveTickets();
    }
}

// Additional utility functions
function replyToTicket() {
    document.getElementById('replyMessage').focus();
}

function shareTicket() {
    const ticketId = document.getElementById('ticketId').textContent;
    const url = `${window.location.origin}${window.location.pathname}?ticket=${ticketId}`;
    
    if (navigator.share) {
        navigator.share({
            title: `Ticket ${ticketId}`,
            url: url
        });
    } else {
        navigator.clipboard.writeText(url);
        showNotification('Ticket URL copied to clipboard!', 'success');
    }
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            closeAllModals();
        }
    });
});

// Handle keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Escape key to close modals
    if (e.key === 'Escape') {
        closeAllModals();
    }
    
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('searchTickets');
        if (searchInput) {
            searchInput.focus();
        }
    }
});
