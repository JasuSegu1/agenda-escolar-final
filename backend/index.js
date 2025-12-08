const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db'); 

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// --- 1. CONFIGURACIÓN DE BASE DE DATOS ---
async function inicializarBD() {
    try {
        await db.query(`CREATE TABLE IF NOT EXISTS usuarios (id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(100), email VARCHAR(100) UNIQUE, password VARCHAR(100), rol VARCHAR(20))`);
        await db.query(`CREATE TABLE IF NOT EXISTS tareas (id INT AUTO_INCREMENT PRIMARY KEY, usuario_id INT, titulo VARCHAR(100), descripcion TEXT, fecha DATE, tipo VARCHAR(20), estatus VARCHAR(20), FOREIGN KEY (usuario_id) REFERENCES usuarios(id))`);
        await db.query(`CREATE TABLE IF NOT EXISTS notas (id INT AUTO_INCREMENT PRIMARY KEY, usuario_id INT, titulo VARCHAR(100), contenido TEXT, color_fondo VARCHAR(20), FOREIGN KEY (usuario_id) REFERENCES usuarios(id))`);
        await db.query(`INSERT IGNORE INTO usuarios (id, nombre, email, password, rol) VALUES (1, 'Profesor Demo', 'profesor@demo.com', '123456', 'docente')`);
        console.log("¡Tablas verificadas/creadas correctamente!");
    } catch (error) {
        console.error("Error BD:", error);
    }
}
inicializarBD();

// --- 2. RUTAS DE LOGIN Y TAREAS (Todo junto) ---

// Ruta para Iniciar Sesión
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await db.query('SELECT * FROM usuarios WHERE email = ? AND password = ?', [email, password]);
        if (users.length > 0) {
            res.json({ success: true, user: users[0] });
        } else {
            res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ruta para Obtener Tareas (FINALMENTE CORREGIDA)
app.get('/api/tareas', async (req, res) => {
    const { usuario_id } = req.query;
    try {
        // Traeremos TODAS las tareas que el usuario haya creado
        const [tareas] = await db.query('SELECT * FROM tareas WHERE usuario_id = ?', [usuario_id]);
        res.json(tareas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ruta para Crear Tarea (con fix de estatus)
app.post('/api/tareas', async (req, res) => {
    const { usuario_id, titulo, descripcion, fecha, tipo, estatus } = req.body;
    
    // Si estatus viene vacío o nulo, le ponemos 'pendiente' por defecto
    const estatusFinal = estatus || 'pendiente'; 

    try {
        await db.query('INSERT INTO tareas (usuario_id, titulo, descripcion, fecha, tipo, estatus) VALUES (?, ?, ?, ?, ?, ?)', 
        [usuario_id, titulo, descripcion, fecha, tipo, estatusFinal]);
        
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ruta para Borrar Tarea
app.delete('/api/tareas/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM tareas WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- EL ESCUCHA (¡Esta línea es vital y casi siempre se pierde!) ---
app.listen(PORT, () => console.log(`Servidor listo en puerto ${PORT}`));