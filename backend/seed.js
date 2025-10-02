// seed.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// 1. Load Environment Variables
dotenv.config();

// 2. Import the User Model (Assuming you kept the model in models/User.js)
const User = require('./models/User');

// --- SUPERUSER CONFIGURATION ---
const ADMIN_USERNAME = 'superuser';
const ADMIN_PASSWORD = 'JegadeeshwarLoki@15110311'; // <--- PASSWORD HERE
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

const createSuperUser = async () => {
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

    // 2. Create the user object
    const superuser = new User({
      username: ADMIN_USERNAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: ADMIN_ROLE,
      name: 'System Superuser',
      kycVerified: true,
      kycStatus: 'completed',
      // Add other required fields from your models/User.js schema if necessary
    });

    // 3. Save the user to the database
    await superuser.save();

    console.log(`\n✅ Superuser '${ADMIN_USERNAME}' created successfully!`);
    console.log(`   Credentials: ${ADMIN_USERNAME} / ${ADMIN_PASSWORD}`);
    
  } catch (error) {
    console.error('\n🚨 Error creating superuser:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

createSuperUser();