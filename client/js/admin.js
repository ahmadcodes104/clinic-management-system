const API_URL = 'http://localhost:5000/api';
const userInfo = JSON.parse(localStorage.getItem('userInfo'));

if (!userInfo || userInfo.role !== 'admin') {
    window.location.href = 'login.html';
}

// Set admin name in header
document.getElementById('adminName').textContent = userInfo.name;

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('userInfo');
    window.location.href = 'login.html';
});

async function fetchAppointments() {
    const tbody = document.getElementById('appointmentsBody');
    
    try {
        const res = await fetch(`${API_URL}/appointments/admin/all`, {
            headers: { 'Authorization': `Bearer ${userInfo.token}` }
        });
        const data = await res.json();

        tbody.innerHTML = '';

        // --- UPDATE STATS HERE ---
        const total = data.length;
        const pending = data.filter(app => app.status === 'pending').length;
        const confirmed = data.filter(app => app.status === 'confirmed').length;

        document.getElementById('totalAppointments').textContent = total;
        document.getElementById('pendingAppointments').textContent = pending;
        document.getElementById('confirmedAppointments').textContent = confirmed;
        // -------------------------

        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 40px; color: var(--gray);">No appointments found.</td></tr>';
            return;
        }

        data.forEach(app => {
            const dateObj = new Date(app.date);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${app.patientName}</strong><br><small style="color:var(--gray)">${app.patientEmail}</small></td>
                <td>Dr. ${app.doctorName}</td>
                <td>${app.specialization}</td>
                <td>${dateObj.toLocaleDateString()}</td>
                <td>${app.timeSlot}</td>
                <td><span class="status-badge status-${app.status}">${app.status}</span></td>
                <td>
                    ${app.status === 'pending' ? `
                        <button onclick="updateStatus('${app._id}', 'confirmed')" style="background:var(--secondary); color:white;">
                            <i class="fas fa-check"></i> Confirm
                        </button>
                        <button onclick="updateStatus('${app._id}', 'cancelled')" style="background:var(--danger); color:white;">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    ` : '<span style="color:var(--gray)">-</span>'}
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 40px; color: var(--danger);">Error loading data. Is the backend running?</td></tr>';
    }
}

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
            fetchAppointments(); // Refresh table and stats
        } else {
            alert('Failed to update status');
        }
    } catch (error) {
        console.error(error);
    }
};

// Handle Add Doctor Form
const addDoctorForm = document.getElementById('addDoctorForm');
   if (addDoctorForm) {
       addDoctorForm.addEventListener('submit', async (e) => {
           e.preventDefault();

           // Use FormData to handle file uploads
           const formData = new FormData();
           formData.append('name', document.getElementById('docName').value);
           formData.append('email', document.getElementById('docEmail').value);
           formData.append('password', document.getElementById('docPassword').value);
           formData.append('phone', document.getElementById('docPhone').value);
           formData.append('specialization', document.getElementById('docSpec').value);
           formData.append('experience', document.getElementById('docExp').value);
           formData.append('bio', document.getElementById('docBio').value);
           formData.append('consultationFee', document.getElementById('docFee').value);
           
           // Append the file if one was selected
           const imageFile = document.getElementById('docImage').files[0];
           if (imageFile) {
               formData.append('image', imageFile);
           }

           try {
               const res = await fetch(`${API_URL}/doctors`, {
                   method: 'POST',
                   headers: {
                       'Authorization': `Bearer ${userInfo.token}`
                       // Do NOT set Content-Type: application/json here! 
                       // The browser sets it automatically for FormData.
                   },
                   body: formData
               });

               const data = await res.json();

               if (res.ok) {
                   alert('Doctor added successfully!');
                   addDoctorForm.reset();
               } else {
                   alert(data.message || 'Failed to add doctor');
               }
           } catch (error) {
               console.error(error);
               alert('An error occurred');
           }
       });
   }

// Load data on page load
fetchAppointments();