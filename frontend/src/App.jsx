import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Home, CheckSquare, Bell, StickyNote, Calendar as CalendarIcon, LogOut, Menu, X } from 'lucide-react';

// --- Importamos tus componentes
import Tareas from './components/Tareas';
import Notas from './components/Notas';
import Recordatorios from './components/Recordatorios';
import Login from './components/Login';
import Inicio from './components/Inicio';
import Calendario from './components/Calendario';

// --- Menú Lateral (Sidebar) Actualizado ---
const Sidebar = ({ usuario, cerrarSesion, isOpen, closeSidebar }) => {
    const location = useLocation();

    const menuItems = [
        { path: '/', icon: <Home size={20} />, label: 'Inicio' },
        { path: '/tareas', icon: <CheckSquare size={20} />, label: 'Tareas' },
        { path: '/recordatorios', icon: <Bell size={20} />, label: 'Recordatorios' },
        { path: '/notas', icon: <StickyNote size={20} />, label: 'Notas' },
        { path: '/calendario', icon: <CalendarIcon size={20} />, label: 'Calendario' },
    ];

    return (
        <>
            {/* Overlay (Fondo oscuro para cerrar menú en celular) */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar contenedor */}
            <div className={`
        fixed top-0 left-0 h-screen w-64 bg-white shadow-xl z-40 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:translate-x-0 lg:static lg:h-screen lg:shadow-none
      `}>
                <div className="flex flex-col h-full p-4 relative">

                    {/* Botón Cerrar (Solo visible en celular) */}
                    <button
                        onClick={closeSidebar}
                        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-400 lg:hidden"
                    >
                        <X size={24} />
                    </button>

                    <div className="mb-8 text-center mt-6">
                        <h1 className="text-2xl font-bold text-gray-700">Agenda <span className="text-lila-fuerte">Escolar</span></h1>

                        {/* Badge de Rol */}
                        <div className={`mt-3 text-xs py-1 px-3 rounded-full inline-block font-bold uppercase tracking-wider
              ${usuario.rol === 'docente' ? 'bg-indigo-100 text-indigo-600' : 'bg-lila-fondo text-lila-fuerte'}`}>
                            {usuario.rol}
                        </div>
                    </div>

                    <nav className="flex-1 space-y-2">
                        {menuItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={closeSidebar} // Cerrar menú al hacer clic en un link (celular)
                                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all
                  ${location.pathname === item.path
                                    ? 'bg-lila-fuerte text-white shadow-lg shadow-lila-fuerte/30'
                                    : 'text-gray-500 hover:bg-lila-fondo hover:text-lila-fuerte'}`}
                            >
                                {item.icon}
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        ))}
                    </nav>

                    <button
                        onClick={cerrarSesion}
                        className="flex items-center gap-2 text-gray-400 hover:text-red-400 p-4 mt-auto transition-colors border-t border-gray-50"
                    >
                        <LogOut size={18} /> Cerrar sesión
                    </button>
                </div>
            </div>
        </>
    );
};

// --- App Principal ---
function App() {
    const [usuario, setUsuario] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false); // Estado para abrir/cerrar menú móvil

    useEffect(() => {
        const sesionGuardada = localStorage.getItem('agenda_usuario');
        if (sesionGuardada) {
            setUsuario(JSON.parse(sesionGuardada));
        }
    }, []);

    const handleLogin = (datosUsuario) => {
        setUsuario(datosUsuario);
        localStorage.setItem('agenda_usuario', JSON.stringify(datosUsuario));
    };

    const handleLogout = () => {
        setUsuario(null);
        localStorage.removeItem('agenda_usuario');
    };

    if (!usuario) {
        return <Login alIngresar={handleLogin} />;
    }

    return (
        <Router>
            {/* Contenedor Flex: En desktop pone sidebar al lado, en movil oculta sidebar */}
            <div className="flex min-h-screen bg-lila-fondo font-sans relative">

                {/* Componente Sidebar con lógica responsive */}
                <Sidebar
                    usuario={usuario}
                    cerrarSesion={handleLogout}
                    isOpen={sidebarOpen}
                    closeSidebar={() => setSidebarOpen(false)}
                />

                {/* Contenido Principal */}
                <div className="flex-1 flex flex-col h-screen overflow-hidden">

                    {/* Header Móvil (Botón Hamburguesa) */}
                    <div className="lg:hidden p-4 flex items-center justify-between bg-white/50 backdrop-blur-sm">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="p-2 bg-white rounded-xl shadow-sm text-gray-600 hover:text-lila-fuerte"
                        >
                            <Menu size={24} />
                        </button>
                        <span className="font-bold text-gray-700">Agenda Escolar</span>
                        <div className="w-10"></div> {/* Espaciador para centrar título */}
                    </div>

                    {/* Área scrollable principal */}
                    <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
                        <div className="bg-white/80 backdrop-blur-md rounded-[2rem] lg:rounded-[2.5rem] min-h-full shadow-sm border border-white p-4 lg:p-8">
                            <Routes>
                                <Route path="/" element={<Inicio usuario={usuario} />} />
                                <Route path="/tareas" element={<Tareas usuario={usuario} />} />
                                <Route path="/recordatorios" element={<Recordatorios usuario={usuario} />} />
                                <Route path="/notas" element={<Notas usuario={usuario} />} />
                                <Route path="/calendario" element={<Calendario usuario={usuario} />} />
                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        </div>
                    </main>
                </div>
            </div>
        </Router>
    );
}

export default App;