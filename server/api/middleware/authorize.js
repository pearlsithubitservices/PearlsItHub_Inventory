const Role = require("../models/Role");

const isAdministrator = (user) =>
  ["admin", "administrator", "md", "md / admin", "managing director"].includes(
    user?.role?.trim().toLowerCase(),
  );

const hasPermission = (permissions, module, action) =>
  permissions?.some(
    (permission) =>
      permission.module === module &&
      Array.isArray(permission.actions) &&
      permission.actions.includes(action),
  ) || false;

const actionForRequest = (req) => {
  if (req.method === "GET" || req.method === "HEAD") return "View";
  if (req.method === "POST" && /\/approve\/?$/.test(req.path)) return "Approve";
  if (req.method === "POST" && /\/(ship|receive)\/?$/.test(req.path)) return "Edit";
  if (req.method === "POST") return "Create";
  if (req.method === "PUT" || req.method === "PATCH") return "Edit";
  if (req.method === "DELETE") return "Delete";
  return null;
};

const authorizeModule = (module) => async (req, res, next) => {
  if (isAdministrator(req.user)) return next();

  const action = actionForRequest(req);
  if (!action) {
    return res.status(403).json({
      success: false,
      message: "This operation is not allowed for your role",
    });
  }

  try {
    const role = await Role.findOne({ name: req.user.role }).select("permissions");
    if (!role || !hasPermission(role.permissions, module, action)) {
      return res.status(403).json({
        success: false,
        message: `Your role does not have ${action.toLowerCase()} access to ${module}`,
      });
    }
    return next();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { authorizeModule, actionForRequest, hasPermission, isAdministrator };
