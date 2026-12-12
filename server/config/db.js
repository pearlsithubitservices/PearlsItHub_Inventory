const mongoose = require('mongoose');
const User = require('../api/models/User');
const { ensureDefaultRoles } = require('../api/controller/Users/users');

const ensureDefaultAdmin = async () => {
  await ensureDefaultRoles();

  const email = 'admin@gmail.com';
  const password = 'admin123';
  let admin = await User.findOne({ email });

  if (!admin) {
    admin = await User.create({
      name: 'Administrator',
      email,
      password,
      role: 'Administrator',
      department: 'Operations',
      status: 'Active',
    });
  } else {
    const passwordMatches = await admin.matchPassword(password); 
    let changed = false;

    if (admin.name !== 'Administrator') {
      admin.name = 'Administrator';
      changed = true;
    }
    if (admin.role !== 'Administrator') {
      admin.role = 'Administrator';
      changed = true;
    }
    if (admin.status !== 'Active') {
      admin.status = 'Active';
      changed = true;
    }
    if (!passwordMatches) {
      admin.password = password;
      changed = true;
    }
    if (changed) await admin.save();
  }

  console.log(`Default administrator ready: ${email}`);
};

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not set. Add it to server/.env or the process environment.');
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await ensureDefaultAdmin();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
