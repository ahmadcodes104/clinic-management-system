const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Slot = require('./models/Slot');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        // 1. Find or create a doctor user
        let doctorUser = await User.findOne({ email: 'doctor@clinic.com' });
        if (!doctorUser) {
            doctorUser = await User.create({
                name: ' Sarah Smith',
                email: 'doctor@clinic.com',
                password: 'doctor123', // Will be hashed by model
                role: 'doctor',
                phone: '1112223333'
            });
        } else {
            doctorUser.role = 'doctor';
            await doctorUser.save();
        }

        // 2. Create Doctor Profile
        let doctorProfile = await Doctor.findOne({ user: doctorUser._id });
        if (!doctorProfile) {
            doctorProfile = await Doctor.create({
                user: doctorUser._id,
                specialization: 'Cardiologist',
                experience: 12,
                bio: 'Expert in cardiovascular health and heart surgeries.',
                consultationFee: 800,
                isAvailable: true
            });
        }

        // 3. Create Time Slots for today and tomorrow
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const times = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"];

        // Clear old slots for this doctor to avoid duplicates
        await Slot.deleteMany({ doctor: doctorProfile._id });

        await Slot.create({
            doctor: doctorProfile._id,
            date: today,
            slots: times.map(time => ({ time, isBooked: false }))
        });

        await Slot.create({
            doctor: doctorProfile._id,
            date: tomorrow,
            slots: times.map(time => ({ time, isBooked: false }))
        });

        console.log('✅ Database seeded successfully!');
        process.exit();
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedData();