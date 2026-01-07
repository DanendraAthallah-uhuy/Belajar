import jwt from "jsonwebtoken";

const secretKey = process.env.JWT_SECRET || "ukl_1";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader)
    return res.status(401).json({ message: "Token tidak ditemukan" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, secretKey);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ message: "Harap Login terlebih dahulu" });
  }
};

export const isAdmin = (req, res, next) => {
  if (req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Anda bukan admin" });
  }
};
export const isKasir = (req, res, next) => {
  if (req.user.role === "kasir") {
    next();
  } else {
    res.status(403).json({ message: "Anda bukan kasir" });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (roles.includes(req.user.role)) {
      next();
    } else {
      return res.status(403).json({ 
        message: `Role ${req.user.role} tidak diizinkan` 
      });
    }
  };
};