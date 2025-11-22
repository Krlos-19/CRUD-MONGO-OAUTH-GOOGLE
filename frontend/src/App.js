import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [usuarios, setUsuarios] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [vista, setVista] = useState('login');
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [usuarioVer, setUsuarioVer] = useState(null);
  
  const [formLogin, setFormLogin] = useState({ email: '', password: '' });
  const [formRegistro, setFormRegistro] = useState({ nombre: '', email: '', password: '', rol: 'usuario' });
  const [formUsuario, setFormUsuario] = useState({ nombre: '', email: '', password: '', rol: 'usuario' });
  const [editandoId, setEditandoId] = useState(null);
  const [mostrarRegistro, setMostrarRegistro] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenUrl = urlParams.get('token');
    if (tokenUrl) {
      setToken(tokenUrl);
      localStorage.setItem('token', tokenUrl);
      window.history.replaceState({}, document.title, '/');
    }
  }, []);

  useEffect(() => {
    if (token) {
      obtenerUsuarios();
      setVista('dashboard');
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/auth/login`, formLogin);
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      setUsuarioActual(res.data.usuario);
      setVista('dashboard');
      alert('✅ Login exitoso');
    } catch (error) {
      alert('❌ ' + (error.response?.data?.mensaje || 'Error al iniciar sesión'));
    }
  };

  const handleRegistro = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/usuarios`, formRegistro);
      alert('✅ Usuario registrado. Ahora puedes iniciar sesión');
      setMostrarRegistro(false);
      setFormRegistro({ nombre: '', email: '', password: '', rol: 'usuario' });
    } catch (error) {
      alert('❌ ' + (error.response?.data?.mensaje || 'Error al registrar'));
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('token');
    setUsuarioActual(null);
    setVista('login');
  };

  const obtenerUsuarios = async () => {
    try {
      const res = await axios.get(`${API_URL}/usuarios`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsuarios(res.data.data);
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
    }
  };

  const handleSubmitUsuario = async (e) => {
    e.preventDefault();
    try {
      if (editandoId) {
        await axios.put(`${API_URL}/usuarios/${editandoId}`, formUsuario, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('✅ Usuario actualizado exitosamente');
      } else {
        await axios.post(`${API_URL}/usuarios`, formUsuario);
        alert('✅ Usuario creado exitosamente');
      }
      setFormUsuario({ nombre: '', email: '', password: '', rol: 'usuario' });
      setEditandoId(null);
      setVista('lista');
      obtenerUsuarios();
    } catch (error) {
      alert('❌ ' + (error.response?.data?.mensaje || 'Error al guardar'));
    }
  };

  const handleEditar = (usuario) => {
    setFormUsuario({ 
      nombre: usuario.nombre, 
      email: usuario.email, 
      password: '',
      rol: usuario.rol 
    });
    setEditandoId(usuario._id);
    setVista('formulario');
  };

  const handleVer = (usuario) => {
    setUsuarioVer(usuario);
    setVista('ver');
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este usuario?')) return;
    try {
      await axios.delete(`${API_URL}/usuarios/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('✅ Usuario eliminado');
      obtenerUsuarios();
    } catch (error) {
      alert('❌ ' + (error.response?.data?.mensaje || 'No tienes permisos'));
    }
  };

  // ============== VISTAS ==============

  if (vista === 'login') {
    if (mostrarRegistro) {
      return (
        <div className="App">
          <div className="container-login">
            <div className="login-box">
              <h1>📝 Registrarse</h1>
              <form onSubmit={handleRegistro}>
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={formRegistro.nombre}
                  onChange={(e) => setFormRegistro({...formRegistro, nombre: e.target.value})}
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={formRegistro.email}
                  onChange={(e) => setFormRegistro({...formRegistro, email: e.target.value})}
                  required
                />
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={formRegistro.password}
                  onChange={(e) => setFormRegistro({...formRegistro, password: e.target.value})}
                  required
                />
                <select
                  value={formRegistro.rol}
                  onChange={(e) => setFormRegistro({...formRegistro, rol: e.target.value})}
                >
                  <option value="usuario">Usuario</option>
                  <option value="admin">Administrador</option>
                </select>
                <button type="submit" className="btn-primary">Registrarse</button>
              </form>
              <p className="toggle-form" onClick={() => setMostrarRegistro(false)}>
                ¿Ya tienes cuenta? Inicia sesión
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="App">
        <div className="container-login">
          <div className="login-box">
            <h1>🔐 Iniciar Sesión</h1>
            <form onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email"
                value={formLogin.email}
                onChange={(e) => setFormLogin({...formLogin, email: e.target.value})}
                required
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={formLogin.password}
                onChange={(e) => setFormLogin({...formLogin, password: e.target.value})}
                required
              />
              <button type="submit" className="btn-primary">Ingresar</button>
            </form>
            
            <div className="divider">O</div>
            
            <button onClick={handleGoogleLogin} className="btn-google">
              <img src="https://www.google.com/favicon.ico" alt="Google" />
              Continuar con Google
            </button>

            <p className="toggle-form" onClick={() => setMostrarRegistro(true)}>
              ¿No tienes cuenta? Regístrate
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (vista === 'dashboard') {
    return (
      <div className="App">
        <header className="header">
          <h1>📊 Dashboard - Gestión de Usuarios</h1>
          <div className="header-actions">
            <button onClick={handleLogout} className="btn-logout">Cerrar Sesión</button>
          </div>
        </header>

        <div className="container">
          <div className="dashboard-grid">
            <div className="card" onClick={() => setVista('lista')}>
              <div className="card-icon">👥</div>
              <h3>Ver Usuarios</h3>
              <p>Listar todos los usuarios registrados</p>
            </div>

            <div className="card" onClick={() => setVista('formulario')}>
              <div className="card-icon">➕</div>
              <h3>Crear Usuario</h3>
              <p>Agregar un nuevo usuario al sistema</p>
            </div>

            <div className="card">
              <div className="card-icon">📈</div>
              <h3>Estadísticas</h3>
              <p>Total de usuarios: <strong>{usuarios.length}</strong></p>
            </div>

            <div className="card">
              <div className="card-icon">⚙️</div>
              <h3>Configuración</h3>
              <p>Ajustes del sistema</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (vista === 'lista') {
    return (
      <div className="App">
        <header className="header">
          <h1>👥 Listado de Usuarios</h1>
          <div className="header-actions">
            <button onClick={() => setVista('dashboard')} className="btn-secondary">← Dashboard</button>
            <button onClick={() => setVista('formulario')} className="btn-primary">+ Nuevo Usuario</button>
            <button onClick={handleLogout} className="btn-logout">Cerrar Sesión</button>
          </div>
        </header>

        <div className="container">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{textAlign: 'center', padding: '40px'}}>
                      No hay usuarios registrados
                    </td>
                  </tr>
                ) : (
                  usuarios.map((usuario) => (
                    <tr key={usuario._id}>
                      <td>
                        <div className="user-info">
                          {usuario.foto ? (
                            <img src={usuario.foto} alt={usuario.nombre} className="user-avatar" />
                          ) : (
                            <div className="user-avatar-placeholder">
                              {usuario.nombre.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <span>{usuario.nombre}</span>
                        </div>
                      </td>
                      <td>{usuario.email}</td>
                      <td><span className={`badge ${usuario.rol}`}>{usuario.rol}</span></td>
                      <td>
                        <span className={`status ${usuario.activo ? 'activo' : 'inactivo'}`}>
                          {usuario.activo ? '✅ Activo' : '❌ Inactivo'}
                        </span>
                      </td>
                      <td className="acciones">
                        <button onClick={() => handleVer(usuario)} className="btn-icon btn-view" title="Ver">
                          👁️
                        </button>
                        <button onClick={() => handleEditar(usuario)} className="btn-icon btn-edit" title="Editar">
                          ✏️
                        </button>
                        <button onClick={() => handleEliminar(usuario._id)} className="btn-icon btn-delete" title="Eliminar">
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (vista === 'ver') {
    return (
      <div className="App">
        <header className="header">
          <h1>👁️ Ver Usuario</h1>
          <button onClick={() => { setVista('lista'); setUsuarioVer(null); }} className="btn-secondary">
            ← Volver
          </button>
        </header>

        <div className="container">
          <div className="detail-container">
            <div className="detail-header">
              {usuarioVer.foto ? (
                <img src={usuarioVer.foto} alt={usuarioVer.nombre} className="detail-avatar" />
              ) : (
                <div className="detail-avatar-placeholder">
                  {usuarioVer.nombre.charAt(0).toUpperCase()}
                </div>
              )}
              <h2>{usuarioVer.nombre}</h2>
              <span className={`badge ${usuarioVer.rol}`}>{usuarioVer.rol}</span>
            </div>

            <div className="detail-body">
              <div className="detail-row">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{usuarioVer.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Estado:</span>
                <span className={`status ${usuarioVer.activo ? 'activo' : 'inactivo'}`}>
                  {usuarioVer.activo ? '✅ Activo' : '❌ Inactivo'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Creado:</span>
                <span className="detail-value">{new Date(usuarioVer.createdAt).toLocaleDateString('es-ES')}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Actualizado:</span>
                <span className="detail-value">{new Date(usuarioVer.updatedAt).toLocaleDateString('es-ES')}</span>
              </div>
            </div>

            <div className="detail-actions">
              <button onClick={() => handleEditar(usuarioVer)} className="btn-primary">
                ✏️ Editar Usuario
              </button>
              <button onClick={() => handleEliminar(usuarioVer._id)} className="btn-danger">
                🗑️ Eliminar Usuario
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (vista === 'formulario') {
    return (
      <div className="App">
        <header className="header">
          <h1>{editandoId ? '✏️ Editar Usuario' : '➕ Crear Usuario'}</h1>
          <button onClick={() => { setVista('lista'); setEditandoId(null); }} className="btn-secondary">
            ← Volver
          </button>
        </header>

        <div className="container">
          <div className="form-container">
            <form onSubmit={handleSubmitUsuario}>
              <div className="form-group">
                <label>👤 Nombre Completo</label>
                <input
                  type="text"
                  placeholder="Ej: Juan Pérez"
                  value={formUsuario.nombre}
                  onChange={(e) => setFormUsuario({...formUsuario, nombre: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>📧 Email</label>
                <input
                  type="email"
                  placeholder="Ej: juan@example.com"
                  value={formUsuario.email}
                  onChange={(e) => setFormUsuario({...formUsuario, email: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>🔒 Contraseña {editandoId && '(dejar vacío para no cambiar)'}</label>
                <input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={formUsuario.password}
                  onChange={(e) => setFormUsuario({...formUsuario, password: e.target.value})}
                  required={!editandoId}
                />
              </div>

              <div className="form-group">
                <label>🎭 Rol</label>
                <select 
                  value={formUsuario.rol}
                  onChange={(e) => setFormUsuario({...formUsuario, rol: e.target.value})}
                >
                  <option value="usuario">👤 Usuario</option>
                  <option value="admin">👑 Administrador</option>
                </select>
              </div>

              <button type="submit" className="btn-submit">
                {editandoId ? '💾 Actualizar Usuario' : '✅ Crear Usuario'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default App;
