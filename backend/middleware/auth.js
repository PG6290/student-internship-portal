/**
 * Authentication and Role-based Authorization Middleware
 * Uses secure session authentication
 */

function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({
    success: false,
    message: 'Authentication required. Please log in.'
  });
}

function requireRole(allowedRoles) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.'
      });
    }

    if (!roles.includes(req.session.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Access requires one of the following roles: ${roles.join(', ')}.`
      });
    }

    next();
  };
}

const requireStudent = requireRole('student');
const requireCompany = requireRole('company');
const requireAdmin = requireRole('admin');

module.exports = {
  isAuthenticated,
  requireRole,
  requireStudent,
  requireCompany,
  requireAdmin
};
