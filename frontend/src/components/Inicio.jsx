import { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, CheckCircle, Clock, BookOpen, AlertCircle, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const Inicio = ({ usuario }) => {
    const [stats, setStats] = useState({
        pendientes: 0,
        completadas: 0,
        proximaTarea: null,
        totalRecordatorios: 0
    });
    const [cargando, setCargando] = useState(true);

    // Variable para saber si es docente y cambiar colores
    const esDocente = usuario.rol === 'docente';

    useEffect(() => {
        cargarDatosDashboard();
    }, []);

    const cargarDatosDashboard = async () => {
        try {
            // 1. Pedimos TAREAS (enviando ID y Rol)
            const resTareas = await axios.get(`resplendent-cheesecake-ac54c7.netlify.app/api/tareas?userId=${usuario.id}&userRol=${usuario.rol}`);
            const tareas = resTareas.data;

            // 2. Pedimos RECORDATORIOS (¡AHORA SÍ enviando el userId!)
            const resRec = await axios.get(`resplendent-cheesecake-ac54c7.netlify.app/api/recordatorios?userId=${usuario.id}`);
            const recordatorios = resRec.data;

            // 3. Filtramos y calculamos
            const pendientes = tareas.filter(t => t.estatus === 'pendiente');
            const completadas = tareas.filter(t => t.estatus === 'completada');

            // Buscamos la tarea más próxima
            const proxima = pendientes.length > 0 ? pendientes[0] : null;

            setStats({
                pendientes: pendientes.length,
                completadas: completadas.length,
                proximaTarea: proxima,
                totalRecordatorios: recordatorios.length
            });
            setCargando(false);

        } catch (error) {
            console.error("Error cargando dashboard:", error);
            setCargando(false);
        }
    };

    if (cargando) return <div className="p-8 text-center text-gray-400">Cargando tu resumen...</div>;

    return (
        <div className="max-w-5xl mx-auto">
            {/* Encabezado */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-gray-700">
                        Hola, <span className={esDocente ? "text-indigo-600" : "text-lila-fuerte"}>{usuario.nombre}</span>
                    </h2>
                    <p className="text-gray-400 mt-1">
                        Resumen de actividad {esDocente ? 'docente' : 'escolar'} para hoy.
                    </p>
                </div>
                <div className="text-right hidden md:block">
                    <p className="text-2xl font-bold text-gray-700 capitalize">
                        {format(new Date(), "EEEE d 'de' MMMM", { locale: es })}
                    </p>
                    <p className="text-sm text-gray-400">Panel de Control</p>
                </div>
            </div>

            {/* Tarjetas de Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

                {/* 1. Pendientes */}
                <div className={`p-6 rounded-3xl text-white shadow-lg transition-transform hover:-translate-y-1
          ${esDocente ? 'bg-gradient-to-br from-indigo-500 to-blue-600 shadow-indigo-200' : 'bg-gradient-to-br from-lila-fuerte to-purple-400 shadow-lila-fuerte/30'}`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="opacity-80 font-medium mb-1">{esDocente ? 'Asignaciones activas' : 'Tareas pendientes'}</p>
                            <h3 className="text-4xl font-bold">{stats.pendientes}</h3>
                        </div>
                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                            <Activity size={24} />
                        </div>
                    </div>
                    <Link to="/tareas" className="inline-block mt-4 text-sm font-medium opacity-90 hover:opacity-100 hover:underline">
                        Ver lista completa &rarr;
                    </Link>
                </div>

                {/* 2. Completadas */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-400 font-medium mb-1">Completadas</p>
                            <h3 className="text-4xl font-bold text-gray-700">{stats.completadas}</h3>
                        </div>
                        <div className="p-3 bg-green-50 text-green-500 rounded-2xl">
                            <CheckCircle size={24} />
                        </div>
                    </div>
                    {/* Barra de progreso visual */}
                    <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
                        <div
                            className={`h-full rounded-full ${esDocente ? 'bg-indigo-400' : 'bg-lila-fuerte'}`}
                            style={{ width: `${(stats.completadas / ((stats.pendientes + stats.completadas) || 1)) * 100}%` }}
                        ></div>
                    </div>
                </div>

                {/* 3. Recordatorios */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-400 font-medium mb-1">Recordatorios</p>
                            <h3 className="text-4xl font-bold text-gray-700">{stats.totalRecordatorios}</h3>
                        </div>
                        <div className="p-3 bg-orange-50 text-orange-400 rounded-2xl">
                            <AlertCircle size={24} />
                        </div>
                    </div>
                    <Link to="/recordatorios" className="mt-4 text-sm text-gray-400 hover:text-orange-400 font-medium transition-colors">
                        Ver avisos &rarr;
                    </Link>
                </div>
            </div>

            {/* Sección Inferior */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Próxima Actividad */}
                <div className="lg:col-span-2">
                    <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <Clock size={20} className="text-gray-400" />
                        {esDocente ? 'Última asignación creada' : 'Tu próxima entrega'}
                    </h3>

                    {stats.proximaTarea ? (
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-6 group hover:shadow-md transition-all">
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-md
                 ${esDocente ? 'bg-indigo-500 shadow-indigo-200' : 'bg-lila-fuerte shadow-lila-fuerte/30'}`}>
                                {new Date(stats.proximaTarea.fecha).getDate()}
                            </div>
                            <div className="flex-1">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  {format(new Date(stats.proximaTarea.fecha), "MMMM yyyy", { locale: es })}
                </span>
                                <h4 className="text-xl font-bold text-gray-700 group-hover:text-indigo-600 transition-colors">
                                    {stats.proximaTarea.titulo}
                                </h4>
                                <p className="text-gray-500 text-sm mt-1 line-clamp-1">
                                    {stats.proximaTarea.descripcion || 'Sin descripción adicional.'}
                                </p>
                            </div>
                            <div className={`px-3 py-1 rounded-lg text-xs font-bold uppercase
                 ${stats.proximaTarea.tipo === 'grupal' ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
                                {stats.proximaTarea.tipo}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-50 border border-dashed border-gray-200 p-8 rounded-3xl text-center">
                            <p className="text-gray-400">¡Todo al día! No tienes actividades pendientes.</p>
                            <Link to="/tareas" className="text-lila-fuerte font-bold text-sm mt-2 inline-block hover:underline">
                                + Crear nueva
                            </Link>
                        </div>
                    )}
                </div>

                {/* Accesos Rápidos (CORREGIDOS) */}
                <div>
                    <h3 className="text-xl font-bold text-gray-700 mb-4">Accesos rápidos</h3>
                    <div className="space-y-3">
                        <Link to="/tareas" className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-lila-fuerte hover:shadow-md transition-all group">
                            <div className="p-2 bg-lila-fondo rounded-lg text-lila-fuerte group-hover:bg-lila-fuerte group-hover:text-white transition-colors">
                                <BookOpen size={20} />
                            </div>
                            <span className="font-medium text-gray-600 group-hover:text-gray-800">
                 {esDocente ? 'Crear Asignación' : 'Nueva Tarea'}
               </span>
                        </Link>

                        <Link to="/calendario" className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-lila-fuerte hover:shadow-md transition-all group">
                            <div className="p-2 bg-yellow-50 rounded-lg text-yellow-500 group-hover:bg-yellow-400 group-hover:text-white transition-colors">
                                <Calendar size={20} />
                            </div>
                            <span className="font-medium text-gray-600 group-hover:text-gray-800">Ver Calendario</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Inicio;