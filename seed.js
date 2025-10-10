// seed.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// 1. Load Environment Variables
dotenv.config();

// 2. Import the User Model (Assuming you kept the model in models/User.js)
const User = require('./models/User');

// --- ADMIN CONFIGURATION ---
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123'; // <--- Updated admin password
const ADMIN_EMAIL = 'admin@yourliveapp.com';
const ADMIN_ROLE = 'admin';
// -------------------------------

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {});
    console.log('MongoDB Atlas Connected for seeding...');
  } catch (err) {
    console.error(`Database connection failed: ${err.message}`);
    process.exit(1);
  }
};

const createAdminUser = async () => {
  await connectDB();

  try {
    // Check if the admin user already exists
    const existingAdmin = await User.findOne({ username: ADMIN_USERNAME });
    if (existingAdmin) {
      console.log(`\n❌ Admin user '${ADMIN_USERNAME}' already exists. Exiting.`);
      mongoose.connection.close();
      return;
    }

    // 1. Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);

    // 2. Create the admin user object
    const adminUser = new User({
      username: ADMIN_USERNAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: ADMIN_ROLE,
      name: 'System Administrator',
      phone: '9999999999', // Default phone number for admin
      kycVerified: true,
      kycStatus: 'completed',
      creditScore: 850, // High credit score for admin
      joinDate: new Date()
      // Add other required fields from your models/User.js schema if necessary
    });

    // 3. Save the user to the database
    await adminUser.save();

    console.log(`\n✅ Admin user '${ADMIN_USERNAME}' created successfully!`);
    console.log(`   Credentials:`);
    console.log(`   Username: ${ADMIN_USERNAME}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log(`   Email: ${ADMIN_EMAIL}`);
    console.log(`   Role: ${ADMIN_ROLE}`);

  } catch (error) {
    console.error('\n🚨 Error creating admin user:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

createAdminUser();
