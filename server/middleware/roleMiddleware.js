const authorize = (...roles) => {
  return (req, res, next) => {
    // Check if the user's role is in the allowed roles array
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`User role '${req.user.role}' is not authorized to access this route`);
    }
    next();
  };
};

module.exports = { authorize };