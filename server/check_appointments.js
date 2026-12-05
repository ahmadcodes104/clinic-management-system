const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Appointment = require('./models/Appointment');
const Doctor = require('./models/Doctor');
const User = require('./models/User'); // <--- THIS FIXES THE ERROR!

dotenv.config();

const checkAppointments = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        
        const appointments = await Appointment.find({}).populate('patient', 'name');
        const doctors = await Doctor.find({}).populate('user', 'name');
        
        console.log(`\n📋 Found ${appointments.length} appointments:\n`);
        
        for (const app of appointments) {
            console.log(`Appointment: ${app.patient?.name || 'Unknown'} | Status: ${app.status}`);
            console.log(`  Saved Doctor ID: ${app.doctor}`);
            
            // Try to find which doctor this ID belongs to
            const matchedDoc = doctors.find(d => d._id.toString() === app.doctor.toString() || (d.user && d.user._id.toString() === app.doctor.toString()));
            console.log(`  Matches Doctor: ${matchedDoc ? matchedDoc.user.name : 'NO MATCH (Orphaned ID)'}`);
            console.log('---');
        }
        
        process.exit();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

checkAppointments();