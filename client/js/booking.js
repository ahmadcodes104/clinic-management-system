const API_URL = 'http://localhost:5000/api';
const userInfo = JSON.parse(localStorage.getItem('userInfo'));
const urlParams = new URLSearchParams(window.location.search);
const doctorId = urlParams.get('id');

if (!userInfo) window.location.href = 'login.html';

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('userInfo');
        window.location.href = 'login.html';
    });
}

let selectedSlot = null;

async function fetchDoctorDetails() {
    try {
        const res = await fetch(`${API_URL}/doctors/${doctorId}`);
        const doc = await res.json();

        // Fill in doctor info
        document.getElementById('doctorName').textContent = `Dr. ${doc.user.name}`;
        document.getElementById('bioName').textContent = doc.user.name;
        document.getElementById('doctorSpec').textContent = doc.specialization;
        document.getElementById('doctorExp').textContent = doc.experience;
        document.getElementById('doctorFee').textContent = doc.consultationFee;

        // Add this inside fetchDoctorDetails, after getting the doc data:
        const profileImg = document.querySelector('.doctor-profile-img'); // Make sure your HTML has this class
        if (profileImg) {
            profileImg.src = doc.image ? `http://localhost:5000${doc.image}` : 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80';
        }

        // Handle empty bio
        const bioText = doc.bio || "No biography available for this doctor.";
        document.getElementById('doctorBio').textContent = bioText;

        // Fill specialization tags
        const specContainer = document.getElementById('specializationTags');
        if (doc.specialization) {
            specContainer.innerHTML = `<span class="spec-tag">${doc.specialization}</span>`;
        } else {
            specContainer.innerHTML = '<p class="text-gray">No specializations listed.</p>';
        }

        // Setup Date Input
        const dateInput = document.getElementById('bookingDate');
        dateInput.min = new Date().toISOString().split('T')[0];

        dateInput.addEventListener('change', (e) => {
            if (e.target.value) fetchSlots(e.target.value);
        });
    } catch (error) {
        console.error(error);
        document.getElementById('doctorName').textContent = 'Error loading doctor';
    }
}

async function fetchSlots(date) {
    const container = document.getElementById('slotsContainer');
    container.innerHTML = '<p class="text-gray">Loading slots...</p>';
    selectedSlot = null;
    document.getElementById('bookBtn').disabled = true;

    try {
        const res = await fetch(`${API_URL}/appointments/slots/${doctorId}?date=${date}`);
        const slots = await res.json();

        container.innerHTML = '';
        if (slots.length === 0) {
            container.innerHTML = '<p class="text-gray">No slots available for this date.</p>';
            return;
        }

        slots.forEach(slot => {
            const btn = document.createElement('button');
            btn.className = `slot-btn ${slot.isBooked ? 'booked' : ''}`;
            btn.textContent = slot.time;

            if (!slot.isBooked) {
                btn.onclick = () => {
                    document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                    selectedSlot = slot.time;
                    document.getElementById('bookBtn').disabled = false;
                };
            }
            container.appendChild(btn);
        });
    } catch (error) {
        console.error(error);
    }
}

document.getElementById('bookBtn').addEventListener('click', async () => {
    const date = document.getElementById('bookingDate').value;
    if (!date || !selectedSlot) return;

    if (!confirm(`Confirm booking for ${date} at ${selectedSlot}?`)) return;

    try {
        const res = await fetch(`${API_URL}/appointments/book`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userInfo.token}`
            },
            body: JSON.stringify({ doctorId, date, timeSlot: selectedSlot })
        });

        const data = await res.json();
        if (res.ok) {
            alert('Appointment booked successfully!');
            window.location.href = 'patient-dashboard.html';
        } else {
            alert(data.message || 'Booking failed');
        }
    } catch (error) {
        console.error(error);
    }
});

fetchDoctorDetails();