import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, StickyNote, Pen } from 'lucide-react';

const Notas = ({ usuario }) => {
    const [notas, setNotas] = useState([]);
    const [formulario, setFormulario] = useState({
        titulo: '',
        contenido: '',
        color_fondo: '#ffffff'
    });

    // Estados para edición
    const [modoEdicion, setModoEdicion] = useState(false);
    const [idEditar, setIdEditar] = useState(null);

    const colores = [
        { nombre: 'Blanco', valor: '#ffffff' },
        { nombre: 'Rosa', valor: '#fce7f3' },
        { nombre: 'Lila', valor: '#f3e8ff' },
        { nombre: 'Azul', valor: '#e0f2fe' },
        { nombre: 'Amarillo', valor: '#fef9c3' },
    ];

    useEffect(() => {
        cargarNotas();
    }, []);

    const cargarNotas = async () => {
        try {
const res = await axios.get(`https://agenda-escolar-final.onrender.com/api/notas?usuario_id=${usuario.id}`);
            
            setNotas(res.data);
        } catch (error) { console.error(error); }
    };

    const cargarDatosEditar = (nota) => {
        setFormulario({
            titulo: nota.titulo,
            contenido: nota.contenido,
            color_fondo: nota.color_fondo
        });
        setModoEdicion(true);
        setIdEditar(nota.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelarEdicion = () => {
        setModoEdicion(false);
        setIdEditar(null);
        setFormulario({ titulo: '', contenido: '', color_fondo: '#ffffff' });
    };

    const guardarNota = async (e) => {
        e.preventDefault();
        if (!formulario.titulo || !formulario.contenido) return;

        try {
            if (modoEdicion) {
                // UPDATE (PUT)
                await axios.put(`https://agenda-escolar-final.onrender.com/api/notas/${idEditar}`, {
                    ...formulario
                });
                setModoEdicion(false);
                setIdEditar(null);
            } else {
                // CREATE (POST)
                await axios.post('https://agenda-escolar-final.onrender.com/api/notas', {
                    ...formulario,
                    usuario_id: usuario.id
                });
            }
            setFormulario({ titulo: '', contenido: '', color_fondo: '#ffffff' });
            cargarNotas();
        } catch (error) { console.error(error); }
    };

    const eliminarNota = async (id) => {
        if (window.confirm('¿Borrar esta nota?')) {
            try {
                await axios.delete(`https://agenda-escolar-final.onrender.com/api/notas/${id}`);
                cargarNotas();
            } catch (error) { console.error(error); }
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-6">
                <h2 className="text-3xl font-bold text-gray-700">Mis notas rápidas</h2>
                <p className="text-gray-400">Captura tus ideas al instante</p>
            </div>

            {/* Formulario */}
            <div className={`bg-white p-6 rounded-2xl shadow-sm border mb-8 transition-all
                ${modoEdicion ? 'border-lila-fuerte ring-2 ring-lila-fuerte/20' : 'border-gray-100'}`}>

                <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                    {modoEdicion ? (
                        <> <Pen size={20} className="text-orange-400" /> Editando nota </>
                    ) : (
                        <> <Plus size={20} className="text-lila-fuerte" /> Nueva nota </>
                    )}
                </h3>

                <form onSubmit={guardarNota} className="space-y-4">
                    <input
                        type="text"
                        placeholder="Título de la nota..."
                        value={formulario.titulo}
                        onChange={(e) => setFormulario({ ...formulario, titulo: e.target.value })}
                        className="w-full p-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-lila-fuerte transition-all"
                    />
                    <textarea
                        rows="3"
                        placeholder="Escribe aquí tus ideas..."
                        value={formulario.contenido}
                        onChange={(e) => setFormulario({ ...formulario, contenido: e.target.value })}
                        className="w-full p-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-lila-fuerte resize-none transition-all"
                    ></textarea>

                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex gap-2">
                            {colores.map((color) => (
                                <button
                                    key={color.valor}
                                    type="button"
                                    onClick={() => setFormulario({ ...formulario, color_fondo: color.valor })}
                                    className={`w-8 h-8 rounded-full border border-gray-200 transition-transform hover:scale-110 
                                    ${formulario.color_fondo === color.valor ? 'ring-2 ring-lila-fuerte ring-offset-2' : ''}`}
                                    style={{ backgroundColor: color.valor }}
                                    title={color.nombre}
                                />
                            ))}
                        </div>

                        <div className="flex gap-2 w-full md:w-auto">
                            {modoEdicion && (
                                <button
                                    type="button"
                                    onClick={cancelarEdicion}
                                    className="px-4 py-2 bg-gray-100 text-gray-500 rounded-xl hover:bg-gray-200 transition-colors"
                                >
                                    Cancelar
                                </button>
                            )}
                            <button type="submit" className="bg-lila-fuerte text-white px-6 py-2 rounded-xl hover:bg-rosa-suave transition-colors flex items-center gap-2 shadow-lg shadow-lila-fuerte/20 flex-1 justify-center md:flex-none">
                                {modoEdicion ? 'Actualizar' : 'Guardar'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Grid de Notas */}
            {notas.length === 0 && (
                <p className="text-center text-gray-400 py-10">Tu espacio creativo está vacío.</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {notas.map((nota) => (
                    <div
                        key={nota.id}
                        className="p-5 rounded-2xl shadow-sm hover:shadow-md transition-all relative group border border-gray-100/50 hover:-translate-y-1"
                        style={{ backgroundColor: nota.color_fondo }}
                    >
                        <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2 pr-16">
                            <StickyNote size={16} className="text-gray-400" />
                            {nota.titulo}
                        </h4>
                        <p className="text-gray-600 text-sm whitespace-pre-wrap leading-relaxed mb-2">{nota.contenido}</p>

                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => cargarDatosEditar(nota)}
                                className="text-gray-400 hover:text-blue-500 bg-white/50 p-1.5 rounded-full hover:bg-white"
                                title="Editar"
                            >
                                <Pen size={14} />
                            </button>
                            <button
                                onClick={() => eliminarNota(nota.id)}
                                className="text-gray-400 hover:text-red-500 bg-white/50 p-1.5 rounded-full hover:bg-white"
                                title="Eliminar"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Notas;