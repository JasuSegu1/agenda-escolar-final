const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db'); // Asegúrate de que db.js exista en la misma carpeta

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// --- FUNCIÓN MÁGICA: Crear Tablas Automáticamente ---
async function inicializarBD() {
    try {
        console.log("Iniciando creación de tablas...");

        // 1. Tabla Usuarios
        await db.query(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                password VARCHAR(100) NOT NULL,
                rol ENUM('estudiante', 'docente') DEFAULT 'estudiante'
            )
        `);

        // 2. Tabla Tareas
        await db.query(`
            CREATE TABLE IF NOT EXISTS tareas (
                id INT AUTO_INCREMENT PRIMARY KEY,
                usuario_id INT,
                titulo VARCHAR(100) NOT NULL,
                descripcion TEXT,
                fecha DATE NOT NULL,
                tipo ENUM('personal', 'grupal') DEFAULT 'personal',
                estatus ENUM('pendiente', 'completada') DEFAULT 'pendiente',
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
            )
        `);

        // 3. Tabla Notas
        await db.query(`
            CREATE TABLE IF NOT EXISTS notas (
                id INT AUTO_INCREMENT PRIMARY KEY,
                usuario_id INT,
                titulo VARCHAR(100),
                contenido TEXT,
                color_fondo VARCHAR(20),
                creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
            )
        `);

        // 4. Tabla Recordatorios
        await db.query(`
            CREATE TABLE IF NOT EXISTS recordatorios (
                id INT AUTO_INCREMENT PRIMARY KEY,
                usuario_id INT,
                mensaje VARCHAR(255),
                fecha_hora DATETIME,
                FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
            )
        `);

        // 5. Insertar Usuarios de Prueba (Si no existen)
        await db.query(`
            INSERT IGNORE INTO usuarios (id, nombre, email, password, rol) VALUES 
            (1, 'Profesor Demo', 'profesor@demo.com', '123456', 'docente'),
            (2, 'Alumno Prueba', 'alumno@demo.com', '123456', 'estudiante');
        `);

        console.log("¡Tablas verificadas/creadas correctamente!");
    } catch (error) {
        console.error("Error al inicializar la BD:", error);
    }
}

// Ejecutamos la creación de tablas al arrancar
inicializarBD();
// ----------------------------------------------------

// --- TUS RUTAS (Login, Tareas, etc.) ---
// Pega aquí abajo el resto de tus rutas (app.post('/api/login'...), etc.)
// Si en el código que te di antes ya venían, asegúrate de que estén aquí.
// ... (Aquí irían las rutas de login, tareas, notas, recordatorios) ...

// NOTA: Para no hacerte el código gigante, asumo que las rutas las tienes del código anterior.
// Si necesitas el archivo COMPLETO con rutas, dímelo y te lo pego entero.

app.listen(PORT, () => console.log(`Servidor listo en puerto ${PORT}`));