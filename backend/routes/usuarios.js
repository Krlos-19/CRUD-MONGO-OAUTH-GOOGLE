const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const { verificarToken, esAdmin } = require('../middleware/auth');

// CREATE - Crear usuario
router.post('/', async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;

    const usuarioExiste = await Usuario.findOne({ email });
    if (usuarioExiste) {
      return res.status(400).json({ 
        success: false, 
        mensaje: 'El email ya está registrado' 
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const usuario = await Usuario.create({
      nombre,
      email,
      password: passwordHash,
      rol: rol || 'usuario'
    });

    const usuarioRespuesta = usuario.toObject();
    delete usuarioRespuesta.password;

    res.status(201).json({ 
      success: true, 
      mensaje: 'Usuario creado exitosamente',
      data: usuarioRespuesta 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      mensaje: 'Error al crear usuario', 
      error: error.message 
    });
  }
});

// READ - Obtener todos los usuarios (protegido)
router.get('/', verificarToken, async (req, res) => {
  try {
    const usuarios = await Usuario.find().select('-password');
    res.json({ 
      success: true, 
      cantidad: usuarios.length,
      data: usuarios 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      mensaje: 'Error al obtener usuarios', 
      error: error.message 
    });
  }
});

// READ - Obtener un usuario por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id).select('-password');
    
    if (!usuario) {
      return res.status(404).json({ 
        success: false, 
        mensaje: 'Usuario no encontrado' 
      });
    }

    res.json({ 
      success: true, 
      data: usuario 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      mensaje: 'Error al obtener usuario', 
      error: error.message 
    });
  }
});

// UPDATE - Actualizar usuario
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    const updateData = { nombre, email };

    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!usuario) {
      return res.status(404).json({ 
        success: false, 
        mensaje: 'Usuario no encontrado' 
      });
    }

    res.json({ 
      success: true, 
      mensaje: 'Usuario actualizado exitosamente',
      data: usuario 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      mensaje: 'Error al actualizar usuario', 
      error: error.message 
    });
  }
});

// DELETE - Eliminar usuario (solo admin)
router.delete('/:id', verificarToken, esAdmin, async (req, res) => {
  try {
    const usuario = await Usuario.findByIdAndDelete(req.params.id);

    if (!usuario) {
      return res.status(404).json({ 
        success: false, 
        mensaje: 'Usuario no encontrado' 
      });
    }

    res.json({ 
      success: true, 
      mensaje: 'Usuario eliminado exitosamente' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      mensaje: 'Error al eliminar usuario', 
      error: error.message 
    });
  }
});

module.exports = router;