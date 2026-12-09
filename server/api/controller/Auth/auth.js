const User = require("../../models/User");

const getErrorStatus = (error) => {
  if (error.code === 11000) return 409;
  return ["ValidationError", "CastError", "TypeError"].includes(error.name) ? 400 : 500;
};

const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    const userExists = await User.findOne({ email: email?.trim().toLowerCase() });
    if (userExists) return res.status(409).json({ message: 'User already exists' });
    const user = await User.create({
      name: name?.trim(),
      email: email?.trim().toLowerCase(),
      password,
      role: (await User.countDocuments()) === 0 ? "Administrator" : "Viewer",
      phone,
    });
    const token = user.getSignedJwtToken();
    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      message: error.code === 11000 ? "User already exists" : error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email || typeof password !== "string" || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    if (user.status === "Inactive") {
      return res.status(403).json({ message: "This account is inactive" });
    }
    user.lastLoginAt = new Date();
    await user.save();
    const token = user.getSignedJwtToken();
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { name, phone }, { new: true }).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getProfile, updateProfile };
