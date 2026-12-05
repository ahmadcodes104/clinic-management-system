// We wrap this in a function so 'userInfo' doesn't crash other scripts
(function() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const navLinks = document.getElementById('navLinks');

    // If there is no navbar on this page, stop here
    if (!navLinks) return;

    if (userInfo) {
        let links = `<a href="doctors.html">Find Doctors</a>`;
        
        if (userInfo.role === 'admin') {
            links += `<a href="admin-dashboard.html">Admin Dashboard</a>`;
        } else if (userInfo.role === 'doctor') {
            links += `<a href="doctor-dashboard.html">Doctor Dashboard</a>`;
        } else {
            links += `<a href="patient-dashboard.html">My Appointments</a>`;
        }
        
        links += `<button id="logoutBtn">Logout</button>`;
        navLinks.innerHTML = links;

        // Logout functionality
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('userInfo');
                window.location.href = 'login.html';
            });
        }
    } else {
        navLinks.innerHTML = `
            <a href="login.html">Login</a>
            <a href="signup.html">Sign Up</a>
        `;
    }
})();