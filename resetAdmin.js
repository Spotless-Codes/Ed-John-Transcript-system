// require('dotenv').config();
// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// const User = require('./models/user');

// const MONGO_URI = process.env.MONGO_URI;

// (async () => {
//   try {
//     await mongoose.connect(MONGO_URI);
//     console.log('✅ Connected to MongoDB');

//     const email = 'admin@edjohn.edu';
//     const password = 'StrongPass123!';

//     // Delete any existing admin user
//     await User.deleteOne({ email });
//     console.log('🗑️ Old admin (if any) removed');

//     // Create a new admin with a freshly hashed password
//     const hashedPassword = await bcrypt.hash(password, 10);
//     const newAdmin = new User({
//       name: 'Administrator',
//       email,
//       password: hashedPassword,
//       role: 'admin',
//     });
//     await newAdmin.save();

//     console.log('✅ New admin created successfully');
//     console.log('📧 Email:', email);
//     console.log('🔑 Password:', password);
//   } catch (err) {
//     console.error('❌ Error resetting admin:', err);
//   } finally {
//     await mongoose.disconnect();
//     process.exit();
//   }
// })();
