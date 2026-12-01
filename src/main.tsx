import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import { AuthProvider } from './auth/AuthProvider'
import { DialogosProvider } from './components/Dialogos'
import { AppLayout, PublicLayout } from './components/Layout'
import { RequireAccess, RequireAdmin } from './components/Guards'
import Landing from './pages/Landing'
import Entrar from './pages/Entrar'
import NuevaContrasena from './pages/NuevaContrasena'
import Contacto from './pages/Contacto'
import Pago from './pages/Pago'
import AccesoAdmin from './pages/AccesoAdmin'
import Claves from './pages/admin/Claves'
import CertificadoAdmin from './pages/admin/CertificadoAdmin'
import Buscar from './pages/Buscar'
import Calculadora from './pages/Calculadora'
import Tienda from './pages/Tienda'
import Desbloquear from './pages/Desbloquear'
import Inicio from './pages/Inicio'
import Clases from './pages/Clases'
import Clase from './pages/Clase'
import Guias from './pages/Guias'
import Retos from './pages/Retos'
import Certificado from './pages/Certificado'
import Perfil from './pages/Perfil'
import Admin from './pages/admin/Admin'
import Alumnas from './pages/admin/Alumnas'
import ContenidoClases from './pages/admin/ContenidoClases'
import ContenidoPdfs from './pages/admin/ContenidoPdfs'
import ContenidoRetos from './pages/admin/ContenidoRetos'
import Mensajes from './pages/admin/Mensajes'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <DialogosProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Landing />} />
            <Route path="entrar" element={<Entrar />} />
            <Route path="nueva-contrasena" element={<NuevaContrasena />} />
            <Route path="contacto" element={<Contacto />} />
            <Route path="pago" element={<Pago />} />
            <Route path="acceso-admin" element={<AccesoAdmin />} />
          </Route>
          <Route element={<RequireAccess />}>
            <Route element={<AppLayout />}>
              <Route path="app" element={<Inicio />} />
              <Route path="app/clases" element={<Clases />} />
              <Route path="app/clase/:id" element={<Clase />} />
              <Route path="app/guias" element={<Guias />} />
              <Route path="app/retos" element={<Retos />} />
              <Route path="app/certificado" element={<Certificado />} />
              <Route path="app/perfil" element={<Perfil />} />
              <Route path="app/buscar" element={<Buscar />} />
              <Route path="app/calculadora" element={<Calculadora />} />
              <Route path="app/tienda" element={<Tienda />} />
              <Route path="app/desbloquear" element={<Desbloquear />} />
              <Route element={<RequireAdmin />}>
                <Route path="admin" element={<Admin />}>
                  <Route index element={<Alumnas />} />
                  <Route path="claves" element={<Claves />} />
                  <Route path="certificado" element={<CertificadoAdmin />} />
                  <Route path="clases" element={<ContenidoClases />} />
                  <Route path="pdfs" element={<ContenidoPdfs />} />
                  <Route path="retos" element={<ContenidoRetos />} />
                  <Route path="mensajes" element={<Mensajes />} />
                </Route>
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </DialogosProvider>
    </AuthProvider>
  </StrictMode>,
)
