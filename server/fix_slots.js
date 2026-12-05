const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Doctor = require('./models/Doctor');
const Slot = require('./models/Slot');

dotenv.config();

const fixSlots = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to Database...');

        const doctors = await Doctor.find({});
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Start at midnight today
        
        // Standard working hours
        const workingHours = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"];

        for (const doc of doctors) {
            console.log(`Generating slots for Doctor ID: ${doc._id}...`);
            
            // Generate slots for the next 30 days
            for (let i = 0; i < 30; i++) {
                const slotDate = new Date(today);
                slotDate.setDate(today.getDate() + i);

                // Only create if it doesn't already exist
                const exists = await Slot.findOne({ doctor: doc._id, date: slotDate });
                if (!exists) {
                    await Slot.create({
                        doctor: doc._id,
                        date: slotDate,
                        slots: workingHours.map(time => ({ time, isBooked: false }))
                    });
                }
            }
        }
        
        console.log('✅ Success! All doctors now have slots for the next 30 days.');
        process.exit();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

fixSlots();