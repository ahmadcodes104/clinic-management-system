const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Doctor = require('./models/Doctor');
const User = require('./models/User'); // <--- THIS FIXES THE ERROR!
const Appointment = require('./models/Appointment');
const Slot = require('./models/Slot');

dotenv.config();

const migrateDoctors = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('🔗 Connected to Database...\n');

        // Get all doctors
        const doctors = await Doctor.find({}).populate('user', 'name email');
        
        if (doctors.length < 4) {
            console.log(`❌ You only have ${doctors.length} doctors. Need at least 4 to proceed.`);
            process.exit(1);
        }

        const doc3 = doctors[2]; // Index 2 = 3rd doctor
        const doc4 = doctors[3]; // Index 3 = 4th doctor

        console.log(`📋 Current Doctors:`);
        console.log(`Doctor 3: ${doc3.user?.name || 'Unknown'} (ID: ${doc3._id})`);
        console.log(`Doctor 4: ${doc4.user?.name || 'Unknown'} (ID: ${doc4._id})`);

        // Step 1: Assign Doc 3's image to Doc 4
        if (doc3.image) {
            doc4.image = doc3.image;
            await doc4.save();
            console.log(`\n✅ Moved image from Doc 3 to Doc 4`);
            console.log(`   New Doc 4 Image: ${doc4.image}`);
        }

        // Step 2: Delete all appointments for Doc 3
        const appointmentsDeleted = await Appointment.deleteMany({ doctor: doc3._id });
        console.log(`\n🗑️ Deleted ${appointmentsDeleted.deletedCount} appointments for Doc 3`);

        // Step 3: Delete all slots for Doc 3
        const slotsDeleted = await Slot.deleteMany({ doctor: doc3._id });
        console.log(`🗑️ Deleted ${slotsDeleted.deletedCount} time slots for Doc 3`);

        // Step 4: Delete the Doctor 3 profile
        await Doctor.findByIdAndDelete(doc3._id);
        console.log(`🗑️ Deleted Doctor 3 profile from database`);

        // Step 5: Delete the User account for Doc 3 (Clean up completely)
        await User.findByIdAndDelete(doc3.user._id);
        console.log(`️ Deleted User account for Doc 3`);

        console.log(`\n🎉 Migration Complete!`);
        console.log(`   - Doctor 3 has been completely removed`);
        console.log(`   - Doctor 4 now has the image: ${doc4.image}`);
        console.log(`   - All appointments and slots cleaned up`);
        
        process.exit();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

migrateDoctors();