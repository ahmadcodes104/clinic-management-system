const API_URL = 'http://localhost:5000/api';
const userInfo = JSON.parse(localStorage.getItem('userInfo'));

// Security check - only doctors can access
if (!userInfo || userInfo.role !== 'doctor') {
    alert('Access Denied: Doctors only!');
    window.location.href = 'login.html';
}

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('userInfo');
    window.location.href = 'login.html';
});

// Fetch doctor profile and appointments
async function fetchDoctorData() {
    try {
        // 1. Get doctor profile to show name and specialization
        const doctorsRes = await fetch(`${API_URL}/doctors`, {
            headers: { 'Authorization': `Bearer ${userInfo.token}` }
        });
        const doctors = await doctorsRes.json();
        const doctor = doctors.find(d => d.user._id === userInfo._id);

        if (doctor) {
            document.getElementById('doctorName').textContent = `Dr. ${doctor.user.name}`;
            document.getElementById('doctorSpec').textContent = `${doctor.specialization} | ${doctor.experience} years experience`;
        }

        // 2. Get appointments
        const res = await fetch(`${API_URL}/appointments/doctor/my-appointments`, {
            headers: { 'Authorization': `Bearer ${userInfo.token}` }
        });
        const appointments = await res.json();

        renderAppointments(appointments);
        updateStats(appointments);

    } catch (error) {
        console.error('Error fetching data:', error);
        document.getElementById('appointmentsBody').innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 40px; color: var(--danger);">Error loading data. Is the backend running?</td></tr>';
    }
}

// Update the stats cards
function updateStats(appointments) {
    const total = appointments.length;
    const pending = appointments.filter(a => a.status === 'pending').length;
    const confirmed = appointments.filter(a => a.status === 'confirmed').length;

    document.getElementById('totalAppointments').textContent = total;
    document.getElementById('pendingAppointments').textContent = pending;
    document.getElementById('confirmedAppointments').textContent = confirmed;
}

// Render the appointments table
function renderAppointments(appointments) {
    const tbody = document.getElementById('appointmentsBody');
    tbody.innerHTML = '';

    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 40px; color: var(--gray);">No appointments yet</td></tr>';
        return;
    }

    appointments.forEach(app => {
        const dateObj = new Date(app.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${app.patient?.name || 'Unknown Patient'}</strong></td>
            <td>
                <div>${app.patient?.email || 'N/A'}</div>
                <small style="color:var(--gray)">${app.patient?.phone || 'No phone'}</small>
            </td>
            <td>${formattedDate}</td>
            <td>${app.timeSlot}</td>
            <td><span class="status-badge status-${app.status}">${app.status}</span></td>
            <td>
                ${app.status === 'pending' ? `
                    <button onclick="updateStatus('${app._id}', 'confirmed')" style="background:var(--secondary); color:white; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; margin-right:5px; font-weight:600;">
                        <i class="fas fa-check"></i> Confirm
                    </button>
                    <button onclick="updateStatus('${app._id}', 'cancelled')" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-weight:600;">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                ` : '<span style="color:var(--gray)">-</span>'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Update appointment status (Confirm/Cancel)
window.updateStatus = async (id, newStatus) => {
    if (!confirm(`Are you sure you want to ${newStatus} this appointment?`)) return;

    try {
        const res = await fetch(`${API_URL}/appointments/admin/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userInfo.token}`
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (res.ok) {
            fetchDoctorData(); // Refresh the data and stats
        } else {
            const data = await res.json();
            alert(data.message || 'Failed to update status');
        }
    } catch (error) {
        console.error(error);
        alert('An error occurred');
    }
};

// Load data on page load
fetchDoctorData();