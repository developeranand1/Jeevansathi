const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

async function fixPasswords() {
  await mongoose.connect(process.env.MONGO_URI);
  const hash = await bcrypt.hash('Pass@1234', 10);
  await User.updateMany({}, { $set: { password_hash: hash } });
  console.log('✓ Successfully set valid Pass@1234 hash for all existing users!');
  process.exit(0);
}

fixPasswords().catch(err => {
  console.error(err);
  process.exit(1);
});
