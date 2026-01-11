const authMiddleware = (req, res, next) => {
    const token = req.headers['authorization'];
    // Contoh sederhana: Cek token statis (nanti bisa diganti JWT)
    if (token === 'SecretTokenDenda123') {
      next();
    } else {
      res.status(401).json({ message: 'Unauthorized: Akses ditolak' });
    }
  };
  
  module.exports = authMiddleware;