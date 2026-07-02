import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // <-- Pastikan ini tulisannya @vitejs/plugin-react
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})