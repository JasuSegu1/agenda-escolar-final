import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, CheckCircle, Circle, Calendar, Users, User, BookOpen, Lock, CheckSquare, Pen } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const Tareas = ({ usuario }) => {
    const [tareas, setTareas] = useState([]);
    // Estado del formulario
    const [formulario, setFormulario] = useState({
        titulo: '',
        descripcion: '',
        fecha: '',
        tipo: 'personal' // Por defecto personal
    });

    // Estados para Edición
    const [modoEdicion, setModoEdicion] = useState(false);
    const [idEditar, setIdEditar] = useState(null);

    const esDocente = usuario.rol === 'docente';

    useEffect(() => {
        cargarTareas();
    }, []);

    const cargarTareas = async () => {
        try {
            // Enviamos ID y Rol para el filtro inteligente
            const respuesta = await axios.get(`https://agenda-escolar-final.onrender.com/api/tareas?usuario_id=${usuario.id}&userRol=${usuario.rol}`);
            setTareas(respuesta.data);
        } catch (error) {
            console.error('Error cargando tareas:', error);
        }
    };

    const manejarCambio = (e) => {
        setFormulario({ ...formulario, [e.target.name]: e.target.value });
    };

    // Función para cargar datos en el formulario (Modo Edición)
    const cargarDatosParaEditar = (tarea) => {
        setFormulario({
            titulo: tarea.titulo,
            descripcion: tarea.descripcion || '',
            // Cortamos la fecha para que encaje en el input type="date" (YYYY-MM-DD)
            fecha: tarea.fecha.split('T')[0],
            tipo: tarea.tipo
        });
        setModoEdicion(true);
        setIdEditar(tarea.id);

        // Scroll suave hacia arriba para ver el formulario
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelarEdicion = () => {
        setModoEdicion(false);
        setIdEditar(null);
        setFormulario({ titulo: '', descripcion: '', fecha: '', tipo: 'personal' });
    };

    const guardarTarea = async (e) => {
        e.preventDefault();
        if (!formulario.titulo || !formulario.fecha) return;

        // Si es estudiante, forzamos 'personal'. Si es profe, respetamos lo que eligió.
        const tipoFinal = esDocente ? formulario.tipo : 'personal';

        try {
            if (modoEdicion) {
                // --- ACTUALIZAR (PUT) ---
                await axios.put(`https://agenda-escolar-final.onrender.com/api/tareas/${idEditar}`, {
                    ...formulario,
                    tipo: tipoFinal
                });
                // Resetear modo edición
                setModoEdicion(false);
                setIdEditar(null);
            } else {
                // --- CREAR (POST) ---
                await axios.post('https://agenda-escolar-final.onrender.com/api/tareas', {
                    ...formulario,
                    usuario_id: usuario.id,
                    tipo: tipoFinal
                });
            }

            // Limpiar y recargar
            setFormulario({ titulo: '', descripcion: '', fecha: '', tipo: 'personal' });
            cargarTareas();
        } catch (error) {
            console.error('Error guardando tarea:', error);
        }
    };

    const cambiarEstatus = async (id, estatusActual) => {
        const nuevoEstatus = estatusActual === 'pendiente' ? 'completada' : 'pendiente';
        try {
            // Aquí solo mandamos estatus, el backend sabrá que es un check rápido
            await axios.put(`https://agenda-escolar-final.onrender.com/api/tareas/${id}`, { estatus: nuevoEstatus });
            cargarTareas();
        } catch (error) {
            console.error('Error actualizando tarea:', error);
        }
    };

    const eliminarTarea = async (id) => {
        if (window.confirm('¿Seguro que quieres eliminar esta actividad?')) {
            try {
                await axios.delete(`https://agenda-escolar-final.onrender.com/api/tareas/${id}`);
                cargarTareas();
            } catch (error) {
                console.error('Error eliminando tarea:', error);
            }
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-gray-700">Agenda de actividades</h2>
                    <p className="text-gray-400 text-sm mt-1">Organiza tu tiempo eficazmente</p>
                </div>
                <span className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide flex items-center gap-2 shadow-sm 
                    ${esDocente ? 'bg-indigo-100 text-indigo-600' : 'bg-lila-fondo text-lila-fuerte'}`}>
                    {esDocente ? <BookOpen size={14} /> : <User size={14} />}
                    Modo {usuario.rol}
                </span>
            </div>

            {/* Formulario */}
            <div className={`bg-white p-6 rounded-2xl shadow-sm border mb-8 relative overflow-hidden transition-all
                ${modoEdicion ? 'border-lila-fuerte ring-2 ring-lila-fuerte/20' : 'border-gray-100'}`}>

                <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                    {modoEdicion ? (
                        <> <Pen size={20} className="text-orange-400" /> Editando actividad </>
                    ) : (
                        <> <Plus size={20} className="text-lila-fuerte" /> Nueva actividad </>
                    )}
                </h3>

                <form onSubmit={guardarTarea} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            name="titulo"
                            placeholder="Título..."
                            value={formulario.titulo}
                            onChange={manejarCambio}
                            className="w-full p-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-lila-fuerte"
                            required
                        />
                        <input
                            type="date"
                            name="fecha"
                            value={formulario.fecha}
                            onChange={manejarCambio}
                            className="w-full p-3 bg-gray-50 text-gray-500 rounded-xl border-none outline-none focus:ring-2 focus:ring-lila-fuerte"
                            required
                        />
                    </div>

                    <input
                        type="text"
                        name="descripcion"
                        placeholder="Detalles adicionales..."
                        value={formulario.descripcion}
                        onChange={manejarCambio}
                        className="w-full p-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-lila-fuerte"
                    />

                    {/* SELECTOR SOLO PARA DOCENTES */}
                    {esDocente && (
                        <div className="bg-indigo-50 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center justify-between border border-indigo-100">
                            <span className="text-sm font-semibold text-indigo-800">¿Para quién es esta actividad?</span>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded-lg border border-indigo-100 shadow-sm hover:border-indigo-300 transition-colors">
                                    <input
                                        type="radio"
                                        name="tipo"
                                        value="personal"
                                        checked={formulario.tipo === 'personal'}
                                        onChange={manejarCambio}
                                        className="accent-indigo-600"
                                    />
                                    <div className="text-xs text-gray-600 flex items-center gap-1">
                                        <User size={14} /> Solo para mí
                                    </div>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded-lg border border-indigo-100 shadow-sm hover:border-indigo-300 transition-colors">
                                    <input
                                        type="radio"
                                        name="tipo"
                                        value="grupal"
                                        checked={formulario.tipo === 'grupal'}
                                        onChange={manejarCambio}
                                        className="accent-indigo-600"
                                    />
                                    <div className="text-xs text-indigo-600 font-bold flex items-center gap-1">
                                        <Users size={14} /> Publicar al grupo
                                    </div>
                                </label>
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            className={`flex-1 py-3 text-white rounded-xl font-medium transition-all shadow-lg 
                            ${esDocente && formulario.tipo === 'grupal'
                                ? 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-200'
                                : 'bg-lila-fuerte hover:bg-rosa-suave shadow-lila-fuerte/30'}`}
                        >
                            {modoEdicion
                                ? 'Actualizar Cambios'
                                : (esDocente && formulario.tipo === 'grupal' ? 'Publicar Asignación' : 'Guardar Tarea Personal')}
                        </button>

                        {modoEdicion && (
                            <button
                                type="button"
                                onClick={cancelarEdicion}
                                className="px-6 py-3 bg-gray-100 text-gray-500 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                            >
                                Cancelar
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Lista de Tareas */}
            <div className="space-y-3">
                {tareas.length === 0 && (
                    <div className="text-center py-10 opacity-50">
                        <CheckSquare size={48} className="mx-auto mb-2 text-gray-300" />
                        <p className="text-gray-400">Todo limpio. ¡Disfruta tu día!</p>
                    </div>
                )}

                {tareas.map((tarea) => {
                    const soyElDuenio = tarea.usuario_id === usuario.id;
                    const esGrupal = tarea.tipo === 'grupal';

                    return (
                        <div
                            key={tarea.id}
                            className={`p-4 rounded-2xl flex items-center justify-between transition-all group border
                            ${tarea.estatus === 'completada' ? 'bg-gray-50 opacity-60' : 'bg-white shadow-sm hover:shadow-md'}
                            ${esGrupal ? 'border-l-4 border-l-indigo-400 border-t-white border-r-white border-b-white' : 'border-transparent'}
                            `}
                        >
                            <div className="flex items-center gap-4 flex-1">
                                <button
                                    onClick={() => cambiarEstatus(tarea.id, tarea.estatus)}
                                    className={`transition-colors ${tarea.estatus === 'completada' ? 'text-green-400' : 'text-gray-300 hover:text-lila-fuerte'}`}
                                >
                                    {tarea.estatus === 'completada' ? <CheckCircle size={24} /> : <Circle size={24} />}
                                </button>

                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        {esGrupal ? (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-600 flex items-center gap-1 w-fit">
                                                <Users size={10} /> GRUPAL
                                            </span>
                                        ) : (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-400 flex items-center gap-1 w-fit">
                                                {esDocente ? <Lock size={10} /> : <User size={10} />} PERSONAL
                                            </span>
                                        )}
                                    </div>

                                    <h4 className={`text-base font-medium ${tarea.estatus === 'completada' ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                                        {tarea.titulo}
                                    </h4>
                                    {tarea.descripcion && <p className="text-sm text-gray-400">{tarea.descripcion}</p>}
                                </div>
                            </div>

                            <div className="text-right flex flex-col items-end gap-2">
                                <div className="text-xs text-gray-400 flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg">
                                    <Calendar size={12} />
                                    {format(new Date(tarea.fecha), "d MMM", { locale: es })}
                                </div>

                                {soyElDuenio && (
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                        {/* BOTÓN EDITAR (NUEVO) */}
                                        <button
                                            onClick={() => cargarDatosParaEditar(tarea)}
                                            className="text-gray-300 hover:text-blue-400 p-1 bg-white rounded-md hover:bg-blue-50 transition-colors"
                                            title="Editar"
                                        >
                                            <Pen size={16} />
                                        </button>

                                        {/* BOTÓN ELIMINAR */}
                                        <button
                                            onClick={() => eliminarTarea(tarea.id)}
                                            className="text-gray-300 hover:text-red-400 p-1 bg-white rounded-md hover:bg-red-50 transition-colors"
                                            title="Eliminar"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Tareas;