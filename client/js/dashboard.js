const API_URL = 'http://localhost:5000/api';
const userInfo = JSON.parse(localStorage.getItem('userInfo'));

if (!userInfo) window.location.href = 'login.html';

// Display patient name
if (document.getElementById('patientName')) {
    document.getElementById('patientName').textContent = userInfo.name;
}

// Logout
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('userInfo');
        window.location.href = 'login.html';
    });
}

// Global variable to store all appointments
let allAppointments = [];

// Filter functionality
const filterTabs = document.querySelectorAll('.tab-btn');
filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs
        filterTabs.forEach(t => t.classList.remove('active'));
        // Add active class to clicked tab
        tab.classList.add('active');
        
        // Get filter value
        const filter = tab.getAttribute('data-filter');
        
        // Filter and render appointments
        filterAndRenderAppointments(filter);
    });
});

function filterAndRenderAppointments(filter) {
    const list = document.getElementById('appointmentsList');
    const emptyState = document.getElementById('emptyState');
    
    list.innerHTML = '';
    
    let filteredAppointments = allAppointments;
    
    if (filter !== 'all') {
        filteredAppointments = allAppointments.filter(app => app.status === filter);
    }
    
    if (filteredAppointments.length === 0) {
        list.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    list.style.display = 'block';
    emptyState.style.display = 'none';
    
    filteredAppointments.forEach(app => {
        const dateObj = new Date(app.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });

        const card = document.createElement('div');
        card.className = 'appointment-card';
        
        // Set border color based on status
        let borderColor = 'var(--warning)';
        if (app.status === 'confirmed') borderColor = 'var(--secondary)';
        if (app.status === 'cancelled') borderColor = 'var(--danger)';
        
        card.style.cssText = `
            background: white; 
            padding: 25px; 
            border-radius: 12px; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.08); 
            margin-bottom: 20px; 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
            flex-wrap: wrap; 
            gap: 20px; 
            border-left: 5px solid ${borderColor};
            transition: all 0.3s ease;
        `;
        
        card.onmouseover = () => {
            card.style.transform = 'translateX(5px)';
            card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)';
        };
        
        card.onmouseout = () => {
            card.style.transform = 'translateX(0)';
            card.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
        };
        
        card.innerHTML = `
            <div style="flex: 1; min-width: 200px;">
                <h4 style="font-size: 20px; margin-bottom: 8px; color: var(--dark);">
                    Dr. ${app.doctorName || 'Unknown'}
                </h4>
                <p style="color: var(--gray); font-size: 14px; margin-bottom: 5px;">
                    <i class="fas fa-stethoscope"></i> ${app.specialization || 'General'}
                </p>
                <p style="color: var(--primary); font-size: 14px; font-weight: 600;">
                    <i class="fas fa-calendar"></i> ${formattedDate}
                </p>
            </div>
            <div style="text-align: center; min-width: 120px;">
                <p style="font-weight: 700; color: var(--dark); font-size: 18px; margin-bottom: 5px;">
                    <i class="fas fa-clock" style="color: var(--primary);"></i> ${app.timeSlot}
                </p>
            </div>
            <div>
                <span class="status-badge status-${app.status}" style="font-size: 14px; padding: 8px 16px;">
                    ${app.status}
                </span>
            </div>
        `;
        list.appendChild(card);
    });
}

async function fetchMyAppointments() {
    const list = document.getElementById('appointmentsList');
    const emptyState = document.getElementById('emptyState');
    
    try {
        const res = await fetch(`${API_URL}/appointments/my-appointments`, {
            headers: { 'Authorization': `Bearer ${userInfo.token}` }
        });
        const data = await res.json();

        // Store all appointments globally
        allAppointments = data;

        // Update stats
        document.getElementById('totalAppointments').textContent = data.length;
        document.getElementById('pendingAppointments').textContent = data.filter(a => a.status === 'pending').length;
        document.getElementById('confirmedAppointments').textContent = data.filter(a => a.status === 'confirmed').length;

        // Initial render (show all)
        filterAndRenderAppointments('all');
        
    } catch (error) {
        console.error('Error:', error);
        list.innerHTML = '<p style="text-align:center; color: var(--danger); padding: 40px;">Failed to load appointments. Is the backend running?</p>';
    }
}

fetchMyAppointments();