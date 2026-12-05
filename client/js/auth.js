// API Base URL
const API_URL = 'http://localhost:5000/api';

// Check which form exists on the current page
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

// --- SIGNUP LOGIC ---
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const phone = document.getElementById('phone').value;

        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, phone })
            });

            const data = await res.json();

            if (res.ok) {
                // Save token and user info to localStorage
                localStorage.setItem('userInfo', JSON.stringify(data));
                alert('Registration successful!');
                window.location.href = 'login.html'; // Redirect to login
            } else {
                alert(data.message || 'Registration failed');
            }
        } catch (error) {
            console.error(error);
            alert('An error occurred. Please try again.');
        }
    });
}

// --- LOGIN LOGIC ---
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                // Save token and user info to localStorage
                localStorage.setItem('userInfo', JSON.stringify(data));

                // Redirect based on role
                if (data.role === 'admin') {
                    window.location.href = 'admin-dashboard.html';
                } else if (data.role === 'doctor') {
                    window.location.href = 'doctor-dashboard.html';  // <-- ADD THIS
                } else {
                    window.location.href = 'patient-dashboard.html';
                }
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error(error);
            alert('An error occurred. Please try again.');
        }
    });
}