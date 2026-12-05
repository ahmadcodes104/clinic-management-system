const API_URL = 'http://localhost:5000/api';

async function fetchDoctors() {
    const grid = document.getElementById('doctorsGrid');
    const emptyState = document.getElementById('emptyState');
    
    try {
        const res = await fetch(`${API_URL}/doctors`);
        const doctors = await res.json();

        grid.innerHTML = ''; // Clear loading spinner

        if (doctors.length === 0) {
            grid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        doctors.forEach(doc => {
            const card = document.createElement('div');
            card.className = 'doctor-card';
            
            // FIX: Safely check if doc.user exists before reading .name
            const doctorName = doc.user ? doc.user.name : 'Unknown Doctor';
            const avatarUrl = doc.image ? `http://localhost:5000${doc.image}` : 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80';

            card.innerHTML = `
                <div class="doctor-card-image">
                    <img src="${avatarUrl}" alt="Doctor">
                </div>
                <div class="doctor-card-content">
                    <h3>Dr. ${doctorName}</h3>
                    <p class="doctor-spec">${doc.specialization || 'General'}</p>
                    <div class="doctor-meta">
                        <span><i class="fas fa-briefcase"></i> ${doc.experience || 0} years exp</span>
                    </div>
                    <div class="doctor-fee">$${doc.consultationFee || 0} <span>/ visit</span></div>
                    <a href="doctor-profile.html?id=${doc._id}" class="btn-book">
                        <i class="fas fa-calendar-check"></i> Book Appointment
                    </a>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching doctors:', error);
        grid.innerHTML = '<p style="text-align:center; color:red; padding: 20px;">Failed to load doctors. Check console.</p>';
    }
}

fetchDoctors();