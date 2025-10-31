// Accepts a list of allowed roles
function authorizeRoles(...allowedRoles){
  return (req, res, next) => {
    // req.user is set by passport JWT strategy
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized: No user logged in" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    next(); // User has required role, proceed
  };
};

module.exports = authorizeRoles;