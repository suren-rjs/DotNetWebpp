// Utility functions for localStorage
function getData(key, defaultValue) {
    return JSON.parse(localStorage.getItem(key)) || defaultValue;
}
function setData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Initial rooms setup (run once)
if (!localStorage.getItem('rooms')) {
    setData('rooms', []);
}

// Show/hide sections
function showLogin() {
    document.getElementById('login-section').style.display = '';
    document.getElementById('register-section').style.display = 'none';
    document.getElementById('admin-section').style.display = 'none';
    document.getElementById('student-section').style.display = 'none';
}
function showRegister() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('register-section').style.display = '';
    document.getElementById('admin-section').style.display = 'none';
    document.getElementById('student-section').style.display = 'none';
}
function showAdmin() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('register-section').style.display = 'none';
    document.getElementById('admin-section').style.display = '';
    document.getElementById('student-section').style.display = 'none';
    populateStudentDropdown();
    populateStudents();
}
function showStudent(user) {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('register-section').style.display = 'none';
    document.getElementById('admin-section').style.display = 'none';
    document.getElementById('student-section').style.display = '';
    showStudentDetails(user);
}

// Registration
function register() {
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const userType = document.getElementById('register-type').value;
    if (!username || !password) {
        alert('Please fill all fields.');
        return;
    }
    let users = getData('users', []);
    if (users.find(u => u.username === username)) {
        alert('Username already exists.');
        return;
    }
    users.push({
        id: Date.now(),
        username,
        password,
        userType
    });
    setData('users', users);
    alert('Registration successful. Please login.');
    showLogin();
}

// On page load, check session for last login user
window.onload = function () {
    const user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (user) {
        if (user.userType === 'admin') {
            showAdmin();
        } else {
            showStudent(user);
        }
    } else {
        showLogin();
    }
};

// Login
function login() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    let users = getData('users', []);
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
        alert('Invalid credentials.');
        return;
    }
    sessionStorage.setItem('currentUser', JSON.stringify(user));
    if (user.userType === 'admin') {
        showAdmin();
    } else {
        showStudent(user);
    }
}

// Logout
function logout() {
    sessionStorage.removeItem('currentUser');
    showLogin();
}

// Admin: Populate student dropdown (only registered students not allocated)
function populateStudentDropdown() {
    const users = getData('users', []);
    const students = getData('students', []);
    const studentSelect = document.getElementById('student-select');
    studentSelect.innerHTML = '';
    users.filter(u => u.userType === 'student').forEach(u => {
        // Only show students not already allocated
        if (!students.find(s => s.name === u.username)) {
            const opt = document.createElement('option');
            opt.value = u.username;
            opt.textContent = u.username;
            studentSelect.appendChild(opt);
        }
    });
}

// Admin: Allocate room to student
function allocateRoom() {
    const studentName = document.getElementById('student-select').value;
    const roomNumber = document.getElementById('room-number').value.trim();
    if (!studentName || !roomNumber) {
        alert('Please select a student and enter a room number.');
        return;
    }
    let rooms = getData('rooms', []);
    let students = getData('students', []);

    // Find or create room
    let room = rooms.find(r => r.roomNumber === roomNumber);
    if (!room) {
        room = {
            id: Date.now(),
            roomNumber: roomNumber,
            capacity: 5
        };
        rooms.push(room);
    }

    // Check room capacity
    const allocatedCount = students.filter(s => s.roomId === room.id).length;
    if (allocatedCount >= 5) {
        alert('Room is full (max 5 students).');
        return;
    }

    // Allocate student
    students.push({
        id: Date.now(),
        name: studentName,
        roomId: room.id
    });
    setData('rooms', rooms);
    setData('students', students);

    document.getElementById('room-number').value = '';
    populateStudentDropdown();
    populateStudents();
}

// Admin: Populate students list
function populateStudents() {
    const students = getData('students', []);
    const rooms = getData('rooms', []);
    const list = document.getElementById('students-list');
    list.innerHTML = '';
    students.forEach(s => {
        const room = rooms.find(r => r.id === s.roomId);
        const li = document.createElement('li');
        li.textContent = `${s.name} - Room: ${room ? room.roomNumber : 'N/A'}`;
        list.appendChild(li);
    });
}

// Student: Show details
function showStudentDetails(user) {
    const students = getData('students', []);
    const rooms = getData('rooms', []);
    const student = students.find(s => s.name === user.username);
    let details = '';
    if (student) {
        const room = rooms.find(r => r.id === student.roomId);
        details = `Welcome, ${user.username}.<br>Allocated Room: ${room ? room.roomNumber : 'Not allocated'}`;
    } else {
        details = `Welcome, ${user.username}.<br>No room allocated yet.`;
    }
    document.getElementById('student-details').innerHTML = details;
}

// Initial view
showLogin();

function showAllStudentsMenu() {
    document.getElementById('all-students-section').style.display = '';
    populateAllStudentsList();
}
function hideAllStudentsMenu() {
    document.getElementById('all-students-section').style.display = 'none';
}

// Show all students with room numbers, highlight unallocated
function populateAllStudentsList() {
    const users = getData('users', []);
    const students = getData('students', []);
    const rooms = getData('rooms', []);
    const list = document.getElementById('all-students-list');
    list.innerHTML = '';

    users.filter(u => u.userType === 'student').forEach(u => {
        const student = students.find(s => s.name === u.username);
        let roomText = 'Not allocated';
        let liClass = 'unallocated';
        if (student) {
            const room = rooms.find(r => r.id === student.roomId);
            if (room) {
                roomText = room.roomNumber;
                liClass = '';
            }
        }
        const li = document.createElement('li');
        li.textContent = `${u.username} - Room: ${roomText}`;
        if (liClass) li.className = liClass;
        list.appendChild(li);
    });
}
