const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      mensaje: 'Acceso denegado. No hay token proporcionado.' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      mensaje: 'Token inválido' 
    });
  }
};

const esAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      mensaje: 'Acceso denegado. Se requiere rol de administrador.' 
    });
  }
  next();
};

module.exports = { verificarToken, esAdmin };