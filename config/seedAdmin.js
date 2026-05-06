// config/seedAdmin.js
const bcrypt = require('bcryptjs');
const User = require('../models/user');

async function seedAdmin() {
  try {
    const adminEmail = 'admin@edjohn.edu';
    const existing = await User.findOne({ email: adminEmail });

    const plainPassword = 'StrongPass123!';
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    if (existing) {
      existing.password = hashedPassword;
      existing.name = 'Administrator';
      existing.role = 'admin';
      await existing.save();
      console.log('✅ Admin user updated successfully');
    } else {
      await User.create({
        name: 'Administrator',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin'
      });
      console.log('✅ Admin user created successfully');
    }
  } catch (err) {
    console.error('❌ Error seeding admin:', err);
  }
}

module.exports = seedAdmin;
