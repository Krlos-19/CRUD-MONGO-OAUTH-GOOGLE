const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const passport = require('passport');

// POST /login - Autenticación tradicional
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.status(401).json({ 
        success: false, 
        mensaje: 'Credenciales inválidas' 
      });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) {
      return res.status(401).json({ 
        success: false, 
        mensaje: 'Credenciales inválidas' 
      });
    }

    if (!usuario.activo) {
      return res.status(403).json({ 
        success: false, 
        mensaje: 'Usuario inactivo' 
      });
    }

    const token = jwt.sign(
      { 
        id: usuario._id, 
        email: usuario.email, 
        rol: usuario.rol 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ 
      success: true, 
      mensaje: 'Login exitoso',
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      mensaje: 'Error en el login', 
      error: error.message 
    });
  }
});

// GET /google - Iniciar autenticación con Google
router.get('/google',
  passport.authenticate('google', { 
    scope: ['profile', 'email'] 
  })
);

// GET /google/callback - Callback de Google OAuth
router.get('/google/callback',
  passport.authenticate('google', { 
    failureRedirect: '/login',
    session: false 
  }),
  (req, res) => {
    const token = jwt.sign(
      { 
        id: req.user._id, 
        email: req.user.email, 
        rol: req.user.rol 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Redirige al frontend con el token
    res.send(`
      <html>
        <body>
          <h1>✅ Login exitoso con Google</h1>
          <h2>Bienvenido ${req.user.nombre}</h2>
          <p><strong>Tu token JWT:</strong></p>
          <textarea style="width:100%; height:100px;">${token}</textarea>
          <p><strong>Información del usuario:</strong></p>
          <pre>${JSON.stringify(req.user, null, 2)}</pre>
          <p>Puedes cerrar esta ventana</p>
        </body>
      </html>
    `);
  }
);

module.exports = router;