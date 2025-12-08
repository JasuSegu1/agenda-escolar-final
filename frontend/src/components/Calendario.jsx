import { useState, useEffect } from 'react';
import axios from 'axios';
import { ChevronLeft, ChevronRight, CheckSquare, Bell, Clock } from 'lucide-react';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths,
    isToday
} from 'date-fns';
import { es } from 'date-fns/locale';

const Calendario = ({ usuario }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Almacenamos todo junto aquí
    const [eventos, setEventos] = useState({ tareas: [], recordatorios: [] });
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        cargarDatos();
  }, [usuario]); // Recargar si cambia el usuario

    const cargarDatos = async () => {
        try {
            // 1. Cargar Tareas (CORREGIDO: URL Render y usuario_id)
            const resTareas = await axios.get(`https://agenda-escolar-final.onrender.com/api/tareas?usuario_id=${usuario.id}&userRol=${usuario.rol}`);

            // 2. Cargar Recordatorios (CORREGIDO: URL Render)
            const resRec = await axios.get(`https://agenda-escolar-final.onrender.com/api/recordatorios?usuario_id=${usuario.id}`);

            setEventos({
                tareas: resTareas.data,
                recordatorios: resRec.data
            });
            setCargando(false);
        } catch (error) {
            console.error("Error cargando calendario:", error);
            setCargando(false);
        }
    };

    // Funciones de navegación del calendario
    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
    const onDateClick = (day) => setSelectedDate(day);

    // Generar la cuadrícula del calendario
    const generarDias = () => {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const dateFormat = "d";
        const rows = [];
        let days = [];
        let day = startDate;
        let formattedDate = "";

        // Generar todos los días visibles (incluyendo los del mes anterior/siguiente para rellenar)
        const diasDelCalendario = eachDayOfInterval({ start: startDate, end: endDate });

        return (
            <div className="grid grid-cols-7 gap-2 md:gap-4">
                {diasDelCalendario.map((dayItem, idx) => {
                    // Filtrar eventos de este día específico
                    const tareasDelDia = eventos.tareas.filter(t => isSameDay(new Date(t.fecha), dayItem));
                    const recordatoriosDelDia = eventos.recordatorios.filter(r => isSameDay(new Date(r.fecha_hora), dayItem));
                    const tieneEventos = tareasDelDia.length > 0 || recordatoriosDelDia.length > 0;

                    return (
                        <div
                            key={idx}
                            onClick={() => onDateClick(dayItem)}
                            className={`
                                relative h-14 md:h-24 rounded-2xl flex flex-col items-center justify-start pt-2 cursor-pointer transition-all border
                                ${!isSameMonth(dayItem, monthStart) ? 'text-gray-300 bg-gray-50 border-transparent' : 'bg-white text-gray-700 border-gray-100'}
                                ${isSameDay(dayItem, selectedDate) ? 'ring-2 ring-lila-fuerte ring-offset-2 z-10 shadow-md' : 'hover:bg-lila-fondo'}
                                ${isToday(dayItem) ? 'font-bold text-lila-fuerte' : ''}
                            `}
                        >
                            <span className="text-sm z-10">{format(dayItem, dateFormat)}</span>

                            {/* Puntos indicadores */}
                            <div className="flex gap-1 mt-1 flex-wrap justify-center px-1">
                                {tareasDelDia.length > 0 && (
                                    <div className="w-2 h-2 rounded-full bg-lila-fuerte" title={`${tareasDelDia.length} Tareas`}></div>
                                )}
                                {recordatoriosDelDia.length > 0 && (
                                    <div className="w-2 h-2 rounded-full bg-orange-400" title={`${recordatoriosDelDia.length} Recordatorios`}></div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    // Filtrar qué mostrar en la lista inferior según el día seleccionado
    const tareasSeleccionadas = eventos.tareas.filter(t => isSameDay(new Date(t.fecha), selectedDate));
    const recSeleccionados = eventos.recordatorios.filter(r => isSameDay(new Date(r.fecha_hora), selectedDate));

    return (
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-8">

            {/* SECCIÓN IZQUIERDA: CALENDARIO */}
            <div className="flex-1">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-700 capitalize">
                        {format(currentDate, 'MMMM yyyy', { locale: es })}
                    </h2>
                    <div className="flex gap-2">
                        <button onClick={prevMonth} className="p-2 hover:bg-white rounded-full text-gray-500 shadow-sm border border-transparent hover:border-gray-200 transition-all">
                            <ChevronLeft size={20} />
                        </button>
                        <button onClick={nextMonth} className="p-2 hover:bg-white rounded-full text-gray-500 shadow-sm border border-transparent hover:border-gray-200 transition-all">
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>

                {/* Encabezados de días */}
                <div className="grid grid-cols-7 text-center mb-2">
                    {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                        <div key={day} className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Grid de días */}
                {generarDias()}
            </div>

            {/* SECCIÓN DERECHA: DETALLE DEL DÍA */}
            <div className="lg:w-80 w-full">
                <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 h-full">
                    <div className="text-center mb-6">
                        <p className="text-sm text-gray-400 uppercase font-bold tracking-wider">Actividad del día</p>
                        <h3 className="text-3xl font-bold text-lila-fuerte capitalize mt-1">
                            {format(selectedDate, "EEEE d", { locale: es })}
                        </h3>
                        <p className="text-gray-400 text-sm capitalize">
                            {format(selectedDate, "MMMM", { locale: es })}
                        </p>
                    </div>

                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                        {/* Mensaje si está vacío */}
                        {tareasSeleccionadas.length === 0 && recSeleccionados.length === 0 && (
                            <div className="text-center py-10 opacity-50">
                                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <CheckSquare size={24} className="text-gray-300" />
                                </div>
                                <p className="text-sm text-gray-400">Sin planes para este día.</p>
                            </div>
                        )}

                        {/* Lista de Recordatorios */}
                        {recSeleccionados.map(rec => (
                            <div key={rec.id} className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
                                <div className="flex items-center gap-2 mb-1">
                                    <Bell size={14} className="text-orange-500" />
                                    <span className="text-xs font-bold text-orange-500 uppercase">Recordatorio</span>
                                </div>
                                <p className="font-bold text-gray-700 text-sm">{rec.mensaje}</p>
                                <p className="text-xs text-orange-400 mt-2 flex items-center gap-1">
                                    <Clock size={12} /> {format(new Date(rec.fecha_hora), 'h:mm a')}
                                </p>
                            </div>
                        ))}

                        {/* Lista de Tareas */}
                        {tareasSeleccionadas.map(tarea => (
                            <div key={tarea.id} className={`p-4 rounded-2xl border ${tarea.estatus === 'completada' ? 'bg-gray-50 border-gray-100 opacity-70' : 'bg-lila-fondo border-lila-fuerte/20'}`}>
                                <div className="flex items-center gap-2 mb-1">
                                    <CheckSquare size={14} className={tarea.estatus === 'completada' ? 'text-gray-400' : 'text-lila-fuerte'} />
                                    <span className={`text-xs font-bold uppercase ${tarea.estatus === 'completada' ? 'text-gray-400' : 'text-lila-fuerte'}`}>
                                        {tarea.estatus}
                                    </span>
                                </div>
                                <p className={`font-bold text-sm ${tarea.estatus === 'completada' ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                                    {tarea.titulo}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Calendario;