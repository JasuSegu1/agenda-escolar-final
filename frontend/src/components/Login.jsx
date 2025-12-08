import { useState } from 'react';
import axios from 'axios';
import { User, Lock, ArrowRight } from 'lucide-react';

const Login = ({ alIngresar }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const manejarLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('https://agenda-escolar-final.onrender.com/api/login', { email, password });
            if (res.data.success) {
                // Si es correcto, avisamos a App.jsx que ya entramos
                alIngresar(res.data.user);
            }
        } catch (err) {
            setError('Correo o contraseña incorrectos');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-lila-fondo to-rosa-suave p-4">
            <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-white/50 backdrop-blur-sm">

                {/* Encabezado */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-lila-fuerte rounded-2xl mx-auto flex items-center justify-center text-white mb-4 shadow-lg shadow-lila-fuerte/30">
                        <User size={32} />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-700">Bienvenido</h2>
                    <p className="text-gray-400">Ingresa a tu Agenda Escolar</p>
                </div>

                {/* Formulario */}
                <form onSubmit={manejarLogin} className="space-y-6">
                    <div>
                        <label className="text-sm font-medium text-gray-600 ml-1">Correo Electrónico</label>
                        <div className="relative mt-1">
                            <User size={18} className="absolute left-3 top-3.5 text-gray-400" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-lila-fuerte outline-none transition-all"
                                placeholder="nombre@escuela.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-600 ml-1">Contraseña</label>
                        <div className="relative mt-1">
                            <Lock size={18} className="absolute left-3 top-3.5 text-gray-400" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-lila-fuerte outline-none transition-all"
                                placeholder="••••••"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center">
                            <p className="text-red-400 text-sm font-medium">{error}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-lila-fuerte text-white py-3.5 rounded-xl font-bold hover:bg-rosa-suave transition-all shadow-lg shadow-lila-fuerte/20 flex items-center justify-center gap-2"
                    >
                        Ingresar al Sistema <ArrowRight size={20} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;