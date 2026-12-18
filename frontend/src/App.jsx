import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import AdminLayout from './components/layout/AdminLayout';
import RoleRoute from './components/routing/RoleRoute';
import SystemErrorBoundary from './components/routing/SystemErrorBoundary';
import LandingPage from './pages/public/LandingPage';
import InscripcionPublicaPage from './pages/public/InscripcionPublicaPage';
import LoginPage from './pages/auth/LoginPage';
import AccesoDenegadoPage from './pages/auth/AccesoDenegadoPage';
import NotFoundPage from './pages/public/NotFoundPage';
import DashboardPage from './pages/admin/DashboardPage';
import InscripcionesPage from './pages/admin/InscripcionesPage';
import ProgramasPage from './pages/admin/ProgramasPage';
import ConvocatoriasPage from './pages/admin/ConvocatoriasPage';
import UsuariosPage from './pages/admin/UsuariosPage';

export default function App() {
  return (
    <SystemErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/inscripcion" element={<InscripcionPublicaPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/acceso-denegado" element={<AccesoDenegadoPage />} />
            <Route element={<RoleRoute allowedRoles={['ROLE_ADMIN', 'ROLE_OPERADOR', 'ROLE_CONSULTA']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="inscripciones" element={<InscripcionesPage />} />
                <Route element={<RoleRoute allowedRoles={['ROLE_ADMIN']} />}>
                  <Route path="programas" element={<ProgramasPage />} />
                  <Route path="convocatorias" element={<ConvocatoriasPage />} />
                  <Route path="usuarios" element={<UsuariosPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <Toaster richColors position="top-right" closeButton />
        </BrowserRouter>
      </AuthProvider>
    </SystemErrorBoundary>
  );
}
