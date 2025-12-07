/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'lila-fondo': '#F3E8FF',    // fondo general suave
                'lila-fuerte': '#D8B4FE',   // botones y acentos
                'rosa-suave': '#F0ABFC',    // degradados
                'texto-gris': '#4B5563',    // texto leible
                'blanco-tarjeta': '#FFFFFF' // fondo de items
            }
        },
    },
    plugins: [],
}