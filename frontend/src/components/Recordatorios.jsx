import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bell, Trash2, Clock, Calendar, Plus, Pen } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const Recordatorios = ({ usuario }) => {
    const [recordatorios, setRecordatorios] = useState([]);
    const [mensaje, setMensaje] = useState('');
    const [fechaHora, setFechaHora] = useState('');

    // Estados edición
    const [modoEdicion, setModoEdicion] = useState(false);
    const [idEditar, setIdEditar] = useState(null);

    useEffect(() => {
        cargarRecordatorios();
    }, []);

    const cargarRecordatorios = async () => {
        try {
            // CORREGIDO: Usamos usuario_id
            const res = await axios.get(`https://agenda-escolar-final.onrender.com/api/recordatorios?usuario_id=${usuario.id}`);
            setRecordatorios(res.data);
        } catch (error) { console.error("Error al cargar:", error); }
    };

    const cargarDatosEditar = (rec) => {
        setMensaje(rec.mensaje);
        // Formatear fecha para el input datetime-local (YYYY-MM-DDTHH:MM)
        const fechaFormat = new Date(rec.fecha_hora).toISOString().slice(0, 16);
        setFechaHora(fechaFormat);

        setModoEdicion(true);
        setIdEditar(rec.id);
    };

    const cancelarEdicion = () => {
        setModoEdicion(false);
        setIdEditar(null);
        setMensaje('');
        setFechaHora('');
    };

    const guardar = async (e) => {
        e.preventDefault();
        if (!mensaje || !fechaHora) return;

        try {
            if (modoEdicion) {
                // UPDATE (PUT)
                await axios.put(`https://agenda-escolar-final.onrender.com/api/recordatorios/${idEditar}`, {
                    mensaje,
                    fecha_hora: fechaHora
                });
                setModoEdicion(false);
                setIdEditar(null);
            } else {
                // CREATE (POST) - CORREGIDO: Enviamos usuario_id
                await axios.post('https://agenda-escolar-final.onrender.com/api/recordatorios', {
                    mensaje,
                    fecha_hora: fechaHora,
                    usuario_id: usuario.id
                });
            }
            setMensaje('');
            setFechaHora('');
            cargarRecordatorios();
        } catch (error) { console.error("Error al guardar:", error); }
    };

    const eliminar = async (id) => {
        if (window.confirm('¿Eliminar este recordatorio?')) {
            try {
                await axios.delete(`https://agenda-escolar-final.onrender.com/api/recordatorios/${id}`);
                cargarRecordatorios();
            } catch (error) { console.error(error); }
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6">
                <h2 className="text-3xl font-bold text-gray-700">Recordatorios</h2>
                <p className="text-gray-400">No olvides tus eventos importantes</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Columna Izquierda: Formulario */}
                <div className="md:w-1/3">
                    <div className={`bg-white p-6 rounded-3xl shadow-sm border sticky top-8 transition-all
                        ${modoEdicion ? 'border-lila-fuerte ring-2 ring-lila-fuerte/20' : 'border-gray-100'}`}>

                        <div className="flex items-center gap-2 mb-4 text-lila-fuerte">
                            <div className="p-2 bg-lila-fondo rounded-lg">
                                {modoEdicion ? <Pen size={20} /> : <Bell size={20} />}
                            </div>
                            <h3 className="font-bold text-lg text-gray-700">
                                {modoEdicion ? 'Editar aviso' : 'Nuevo aviso'}
                            </h3>
                        </div>

                        <form onSubmit={guardar} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-400 ml-1 uppercase tracking-wide">Mensaje</label>
                                <input
                                    type="text"
                                    value={mensaje}
                                    onChange={(e) => setMensaje(e.target.value)}
                                    className="w-full p-3 mt-1 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-lila-fuerte transition-all border border-transparent focus:bg-white"
                                    placeholder="Ej. Examen de Historia"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 ml-1 uppercase tracking-wide">Fecha y Hora</label>
                                <input
                                    type="datetime-local"
                                    value={fechaHora}
                                    onChange={(e) => setFechaHora(e.target.value)}
                                    className="w-full p-3 mt-1 bg-gray-50 text-gray-600 rounded-xl outline-none focus:ring-2 focus:ring-lila-fuerte transition-all border border-transparent focus:bg-white"
                                    required
                                />
                            </div>

                            <button type="submit" className="w-full bg-lila-fuerte text-white py-3 rounded-xl font-bold hover:bg-rosa-suave transition-all shadow-lg shadow-lila-fuerte/20 flex justify-center items-center gap-2">
                                {modoEdicion ? 'Guardar Cambios' : 'Programar'}
                            </button>

                            {modoEdicion && (
                                <button
                                    type="button"
                                    onClick={cancelarEdicion}
                                    className="w-full bg-gray-100 text-gray-500 py-2 rounded-xl font-bold hover:bg-gray-200 transition-all"
                                >
                                    Cancelar
                                </button>
                            )}
                        </form>
                    </div>
                </div>

                {/* Columna Derecha: Lista */}
                <div className="md:w-2/3 space-y-4">
                    {recordatorios.length === 0 && (
                        <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-200">
                            <Bell size={48} className="mx-auto text-gray-200 mb-3" />
                            <p className="text-gray-400">No hay recordatorios pendientes.</p>
                        </div>
                    )}

                    {recordatorios.map((rec) => (
                        <div key={rec.id} className="bg-white p-5 rounded-2xl shadow-sm flex justify-between items-center group hover:shadow-md transition-all border border-gray-50 hover:border-lila-fuerte/30 relative overflow-hidden">
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-lila-fuerte"></div>

                            <div>
                                <p className="font-bold text-gray-700 text-lg mb-1">{rec.mensaje}</p>
                                <div className="flex gap-4 text-xs text-gray-400 font-medium uppercase tracking-wide">
                                    <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
                                        <Calendar size={12} />
                                        {format(new Date(rec.fecha_hora), "dd MMM yyyy", { locale: es })}
                                    </span>
                                    <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
                                        <Clock size={12} />
                                        {format(new Date(rec.fecha_hora), "h:mm a")}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button
                                    onClick={() => cargarDatosEditar(rec)}
                                    className="text-gray-300 hover:text-blue-400 p-2 bg-gray-50 rounded-lg hover:bg-blue-50"
                                    title="Editar"
                                >
                                    <Pen size={18} />
                                </button>
                                <button
                                    onClick={() => eliminar(rec.id)}
                                    className="text-gray-300 hover:text-red-400 p-2 bg-gray-50 rounded-lg hover:bg-red-50"
                                    title="Eliminar"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Recordatorios;