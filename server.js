require('dotenv').config();
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname)));

const CORREO_GERENTE = process.env.CORREO_GERENTE;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function enviarCorreo(destinatario, asunto, mensajeHtml) {
  if (!destinatario) return;
  try {
    await transporter.sendMail({
      from: '"Miga y Crema 🍞" <no-reply@migaycrema.com>',
      to: destinatario,
      subject: asunto,
      html: mensajeHtml
    });
  } catch (err) {
    console.error(`❌ Error correo:`, err.message);
  }
}

// ==========================================
// CONEXIÓN Y MIGRACIÓN SEGURA DE BD
// ==========================================
const db = new sqlite3.Database('./miga.db', (err) => {
  if (err) {
    console.error('❌ Error BD:', err.message);
  } else {
    console.log('✅ Base de datos miga.db conectada');
    db.serialize(() => {
      db.run(`ALTER TABLE clientes ADD COLUMN email TEXT`, () => {});
      db.run(`ALTER TABLE ventas ADD COLUMN cliente_id INTEGER`, () => {});
      db.run(`ALTER TABLE ventas ADD COLUMN sucursal TEXT`, () => {});
      db.run(`ALTER TABLE ventas ADD COLUMN empleado TEXT`, () => {});
      db.run(`ALTER TABLE ventas ADD COLUMN estado TEXT DEFAULT 'Guardado en BD'`, () => {});

      db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        rol TEXT DEFAULT 'user'
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS comentarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        autor TEXT NOT NULL,
        estrellas INTEGER CHECK(estrellas >= 1 AND estrellas <= 5) NOT NULL,
        texto TEXT NOT NULL,
        imagen TEXT,
        fecha TEXT NOT NULL
      )`);
    });
  }
});

// Middleware de Seguridad para Administrador
function verificarAdmin(req, res, next) {
  const sesion = req.cookies?.miga_session;
  if (!sesion) return res.status(401).json({ error: 'No autenticado' });
  try {
    const datos = JSON.parse(sesion);
    if (datos.rol !== 'admin') return res.status(403).json({ error: 'Acceso denegado: Solo administradores' });
    next();
  } catch {
    return res.status(401).json({ error: 'Sesión inválida' });
  }
}

// ==========================================
// 1. AUTENTICACIÓN SEGURA Y COOKIES
// ==========================================
app.post('/api/auth/registro', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Email válido y contraseña mínimo de 6 caracteres requeridos' });
  }
  const hash = await bcrypt.hash(password, 10);
  db.run(`INSERT INTO usuarios (email, password_hash, rol) VALUES (?, ?, 'user')`, [email, hash], function(err) {
    if (err) return res.status(400).json({ error: 'El correo ya está registrado' });
    
    res.cookie('miga_session', JSON.stringify({ email, rol: 'user' }), {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000
    });
    res.json({ ok: true, email, rol: 'user' });
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Completa todos los campos' });

  if (email === process.env.ADMIN_EMAIL) {
    const valido = await bcrypt.compare(password, process.env.ADMIN_PASS_HASH);
    if (!valido) return res.status(401).json({ error: 'Contraseña de administrador incorrecta' });

    res.cookie('miga_session', JSON.stringify({ email, rol: 'admin' }), {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000
    });
    return res.json({ ok: true, email, rol: 'admin' });
  }

  db.get(`SELECT * FROM usuarios WHERE email = ?`, [email], async (err, user) => {
    if (err || !user) return res.status(401).json({ error: 'Usuario no encontrado. Crea una cuenta primero.' });
    const coincide = await bcrypt.compare(password, user.password_hash);
    if (!coincide) return res.status(401).json({ error: 'Contraseña incorrecta' });

    res.cookie('miga_session', JSON.stringify({ email: user.email, rol: user.rol }), {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000
    });
    res.json({ ok: true, email: user.email, rol: user.rol });
  });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('miga_session');
  res.json({ ok: true });
});

// ==========================================
// 2. COMENTARIOS Y RESEÑAS (1 A 5 ESTRELLAS)
// ==========================================
app.get('/api/comentarios', (req, res) => {
  db.all(`SELECT * FROM comentarios ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/comentarios', (req, res) => {
  const { autor, estrellas, texto, imagen } = req.body;
  const numEstrellas = parseInt(estrellas, 10);

  if (!autor || !texto || isNaN(numEstrellas) || numEstrellas < 1 || numEstrellas > 5) {
    return res.status(400).json({ error: 'Datos inválidos. Las estrellas deben ser entre 1 y 5.' });
  }

  const fecha = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });
  db.run(
    `INSERT INTO comentarios (autor, estrellas, texto, imagen, fecha) VALUES (?, ?, ?, ?, ?)`,
    [autor, numEstrellas, texto, imagen || null, fecha],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, autor, estrellas: numEstrellas, texto, imagen, fecha });
    }
  );
});

// ==========================================
// 3. VENTAS E INVENTARIO
// ==========================================
app.post('/api/ventas/procesar', (req, res) => {
  const { idVenta, cliente, sucursal, empleado, total, fecha } = req.body;
  const folio = idVenta || 'REC-' + Math.floor(10000 + Math.random() * 90000);
  const fechaActual = fecha || new Date().toISOString();

  db.run(
    `INSERT INTO ventas (idVenta, cliente, sucursal, empleado, fecha, total, estado) VALUES (?, ?, ?, ?, ?, ?, 'Guardado en BD')`,
    [folio, cliente || 'General', sucursal || 'Centro', empleado || 'Asignado', fechaActual, total],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      enviarCorreo(
        CORREO_GERENTE,
        `🛒 Nueva Venta: $${total} MXN - Folio ${folio}`,
        `<p>Cliente: <b>${cliente}</b> | Sucursal: <b>${sucursal}</b> | Total: <b>$${total} MXN</b></p>`
      );
      res.json({ ok: true, idVenta: folio });
    }
  );
});

app.get('/api/ventas', verificarAdmin, (req, res) => {
  db.all(`SELECT * FROM ventas ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/inventario', (req, res) => {
  db.all(`SELECT * FROM inventario`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/inventario/reabastecer', verificarAdmin, (req, res) => {
  const { id, cantidad } = req.body;
  db.run(`UPDATE inventario SET stock = stock + ? WHERE id = ?`, [cantidad, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ok: true });
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'miga.html'));
});

app.listen(PORT, () => console.log(`🚀 Servidor seguro ejecutándose en http://localhost:${PORT}`));