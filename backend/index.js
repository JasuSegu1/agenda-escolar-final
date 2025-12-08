const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db'); 

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// --- 1. BASE DE DATOS (Creación de tablas si no existen) ---
async function inicializarBD() {
    try {
        await db.query(`CREATE TABLE IF NOT EXISTS usuarios (id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(100), email VARCHAR(100) UNIQUE, password VARCHAR(100), rol VARCHAR(20))`);
        
        await db.query(`CREATE TABLE IF NOT EXISTS tareas (id INT AUTO_INCREMENT PRIMARY KEY, usuario_id INT, titulo VARCHAR(100), descripcion TEXT, fecha DATE, tipo VARCHAR(20), estatus VARCHAR(20), FOREIGN KEY (usuario_id) REFERENCES usuarios(id))`);
        
        // Tabla de NOTAS
        await db.query(`CREATE TABLE IF NOT EXISTS notas (id INT AUTO_INCREMENT PRIMARY KEY, usuario_id INT, titulo VARCHAR(100), contenido TEXT, color_fondo VARCHAR(20), FOREIGN KEY (usuario_id) REFERENCES usuarios(id))`);
        
        // Tabla de RECORDATORIOS
        await db.query(`CREATE TABLE IF NOT EXISTS recordatorios (id INT AUTO_INCREMENT PRIMARY KEY, usuario_id INT, titulo VARCHAR(100), fecha DATE, hora TIME, completado BOOLEAN DEFAULT false, FOREIGN KEY (usuario_id) REFERENCES usuarios(id))`);

        await db.query(`INSERT IGNORE INTO usuarios (id, nombre, email, password, rol) VALUES (1, 'Profesor Demo', 'profesor@demo.com', '123456', 'docente')`);
        console.log("¡Todas las tablas (Notas/Recordatorios) verificadas!");
    } catch (error) {
        console.error("Error BD:", error);
    }
}
inicializarBD();

// --- RUTAS API ---

// 1. LOGIN
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await db.query('SELECT * FROM usuarios WHERE email = ? AND password = ?', [email, password]);
        if (users.length > 0) res.json({ success: true, user: users[0] });
        else res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// 2. TAREAS
app.get('/api/tareas', async (req, res) => {
    const { usuario_id } = req.query;
    try {
        const [tareas] = await db.query('SELECT * FROM tareas WHERE usuario_id = ?', [usuario_id]);
        res.json(tareas);
    } catch (error) { res.status(500).json({ error: error.message }); }
});
app.post('/api/tareas', async (req, res) => {
    const { usuario_id, titulo, descripcion, fecha, tipo, estatus } = req.body;
    const estatusFinal = estatus || 'pendiente'; 
    try {
        await db.query('INSERT INTO tareas (usuario_id, titulo, descripcion, fecha, tipo, estatus) VALUES (?, ?, ?, ?, ?, ?)', [usuario_id, titulo, descripcion, fecha, tipo, estatusFinal]);
        res.json({ success: true });
    } catch (error) { res.status(500).json({ error: error.message }); }
});
app.delete('/api/tareas/:id', async (req, res) => {
    await db.query('DELETE FROM tareas WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});
app.put('/api/tareas/:id', async (req, res) => {
    const { titulo, descripcion, fecha, tipo, estatus } = req.body;
    // Esta consulta es genérica, actualiza lo que venga
    if(estatus) {
        await db.query('UPDATE tareas SET estatus = ? WHERE id = ?', [estatus, req.params.id]);
    } else {
        await db.query('UPDATE tareas SET titulo=?, descripcion=?, fecha=?, tipo=? WHERE id=?', [titulo, descripcion, fecha, tipo, req.params.id]);
    }
    res.json({ success: true });
});

// 3. NOTAS (¡AQUÍ ESTÁ LO QUE FALTABA!)
app.get('/api/notas', async (req, res) => {
    const { usuario_id } = req.query;
    try {
        const [notas] = await db.query('SELECT * FROM notas WHERE usuario_id = ?', [usuario_id]);
        res.json(notas);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/notas', async (req, res) => {
    const { usuario_id, titulo, contenido, color_fondo } = req.body;
    try {
        await db.query('INSERT INTO notas (usuario_id, titulo, contenido, color_fondo) VALUES (?, ?, ?, ?)', [usuario_id, titulo, contenido, color_fondo]);
        res.json({ success: true });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/notas/:id', async (req, res) => {
    const { titulo, contenido, color_fondo } = req.body;
    try {
        await db.query('UPDATE notas SET titulo = ?, contenido = ?, color_fondo = ? WHERE id = ?', [titulo, contenido, color_fondo, req.params.id]);
        res.json({ success: true });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/notas/:id', async (req, res) => {
    await db.query('DELETE FROM notas WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// 4. RECORDATORIOS (También agregados)
app.get('/api/recordatorios', async (req, res) => {
    const { usuario_id } = req.query;
    try {
        const [rec] = await db.query('SELECT * FROM recordatorios WHERE usuario_id = ?', [usuario_id]);
        res.json(rec);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/recordatorios', async (req, res) => {
    const { usuario_id, titulo, fecha, hora } = req.body;
    try {
        await db.query('INSERT INTO recordatorios (usuario_id, titulo, fecha, hora) VALUES (?, ?, ?, ?)', [usuario_id, titulo, fecha, hora]);
        res.json({ success: true });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/recordatorios/:id', async (req, res) => {
    await db.query('DELETE FROM recordatorios WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`Servidor completo listo en puerto ${PORT}`));