const requireAdmin = (req, res, next) => {
  const role = req.user?.role?.trim().toLowerCase();
  if (!["admin", "administrator", "md", "md / admin", "managing director"].includes(role)) {
    return res.status(403).json({ success: false, message: "Administrator access required" });
  }
  next();
};

module.exports = { requireAdmin };
