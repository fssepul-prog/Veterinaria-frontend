import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    globals: true,
    css: true,
    coverage: {
      // Alcance: funcionalidades principales (ver Documento de cobertura, sección Alcance)
      include: [
        "src/context/AuthContext.jsx",
        "src/pages/auth/**",
        "src/components/RutaProtegida.jsx",
        "src/components/Navegacion.jsx",
        "src/pages/Servicios.jsx",
        "src/components/TarjetaServicio.jsx",
        "src/pages/cliente/Citas.jsx",
        "src/pages/admin/AdminServicios.jsx",
        "src/components/FormularioServicio.jsx",
        "src/pages/admin/AdminUsuarios.jsx",
        "src/components/FormularioUsuario.jsx",
        "src/services/**",
        "src/hooks/useCarga.js",
        "src/components/Cargando.jsx",
        "src/components/EstadoCita.jsx",
        "src/utils/**",
      ],
      exclude: ["src/**/*.test.{js,jsx}"],
      thresholds: { lines: 80, statements: 80, branches: 80 },
    },
  },
});
