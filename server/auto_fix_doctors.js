const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Doctor = require('./models/Doctor');
const https = require('https');
const fs = require('fs');
const path = require('path');

dotenv.config();

// Helper function to download images
const downloadImage = (url, dest) => {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https.get(url, (response) => {
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(dest, () => reject(err));
        });
    });
};

const fixExistingDoctors = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('🔗 Connected to Database...');

        // Ensure uploads folder exists
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)){
            fs.mkdirSync(uploadDir);
        }

        // Download 4 female doctor images
        console.log('⬇️ Downloading female doctor images...');
        
        const images = [
            'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=500&q=80',
            'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=500&q=80',
            'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGereVX8cKIBofJHatKkYgUpbwjwXtB-j_obO5KNRJm10kXd6jfzqvQUqc&s=10',
            'https://www.shutterstock.com/shutterstock/videos/3806412699/thumb/1.jpg?ip=x480'
        ];

        const uploadedFiles = [];
        
        for (let i = 0; i < images.length; i++) {
            const filePath = path.join(uploadDir, `female_doc_${i + 1}.jpg`);
            await downloadImage(images[i], filePath);
            uploadedFiles.push(`/uploads/female_doc_${i + 1}.jpg`);
            console.log(`✅ Downloaded image ${i + 1}/4`);
        }

        console.log('✅ All images downloaded successfully!');

        // Find all doctors and update their images
        const doctors = await Doctor.find({});
        
        console.log(`Found ${doctors.length} doctors in database`);
        
        for (let i = 0; i < doctors.length && i < uploadedFiles.length; i++) {
            doctors[i].image = uploadedFiles[i];
            await doctors[i].save();
            console.log(`✅ Updated Doctor ${i + 1}: ${doctors[i].user.name || doctors[i]._id}`);
        }

        if (doctors.length === 0) {
            console.log('⚠️ No doctors found in the database.');
        } else if (doctors.length > uploadedFiles.length) {
            console.log(`⚠️ Only updated first ${uploadedFiles.length} doctors. ${doctors.length - uploadedFiles.length} doctors remain without images.`);
        }

        console.log('\n🎉 All done! Your doctors now have beautiful profile pictures.');
        process.exit();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

fixExistingDoctors();