const requireAdmin = (req, res, next) => {
  const role = req.user?.role?.toLowerCase();
  if (role !== "admin" && role !== "administrator") {
    return res.status(403).json({ success: false, message: "Administrator access required" });
  }
  next();
};

module.exports = { requireAdmin };
