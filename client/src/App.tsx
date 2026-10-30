import { Route, Routes } from 'react-router-dom';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { ProtectedRoute, RoleRoute } from '@/components/dashboard/RouteGuards';
import { PublicLayout } from '@/components/public/PublicLayout';
import { AccountPage } from '@/pages/app/AccountPage';
import { ActivityPage } from '@/pages/app/ActivityPage';
import { NotificationsPage } from '@/pages/app/NotificationsPage';
import { AdminCategoriesPage } from '@/pages/app/admin/AdminCategoriesPage';
import { AdminContactsPage } from '@/pages/app/admin/AdminContactsPage';
import { AdminContentPage } from '@/pages/app/admin/AdminContentPage';
import { AdminLogsPage } from '@/pages/app/admin/AdminLogsPage';
import { AdminMerchantsPage } from '@/pages/app/admin/AdminMerchantsPage';
import { AdminNewsPage } from '@/pages/app/admin/AdminNewsPage';
import { AdminNotificationsPage } from '@/pages/app/admin/AdminNotificationsPage';
import { AdminOverviewPage } from '@/pages/app/admin/AdminOverviewPage';
import { AdminRequestsPage } from '@/pages/app/admin/AdminRequestsPage';
import { AdminUsersPage } from '@/pages/app/admin/AdminUsersPage';
import { CustomerMerchantDetailPage } from '@/pages/app/customer/CustomerMerchantDetailPage';
import { CustomerMerchantsPage } from '@/pages/app/customer/CustomerMerchantsPage';
import { CustomerOverviewPage } from '@/pages/app/customer/CustomerOverviewPage';
import { CustomerRequestsPage } from '@/pages/app/customer/CustomerRequestsPage';
import { DriverHistoryPage } from '@/pages/app/driver/DriverHistoryPage';
import { DriverOverviewPage } from '@/pages/app/driver/DriverOverviewPage';
import { DriverRequestsPage } from '@/pages/app/driver/DriverRequestsPage';
import { MerchantOverviewPage } from '@/pages/app/merchant/MerchantOverviewPage';
import { MerchantProductsPage } from '@/pages/app/merchant/MerchantProductsPage';
import { MerchantProfilePage } from '@/pages/app/merchant/MerchantProfilePage';
import { MerchantRequestsPage } from '@/pages/app/merchant/MerchantRequestsPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { DownloadPage } from '@/pages/public/DownloadPage';
import { FaqPage } from '@/pages/public/FaqPage';
import { FutureServicePage } from '@/pages/public/FutureServicePage';
import { HelpPage } from '@/pages/public/HelpPage';
import { HomePage } from '@/pages/public/Home';
import { LegalPage } from '@/pages/public/LegalPage';
import { NewsDetailPage } from '@/pages/public/NewsDetailPage';
import { NewsPage } from '@/pages/public/NewsPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { PrivacyPage } from '@/pages/public/PrivacyPage';
import { ServerErrorPage } from '@/pages/public/ServerErrorPage';
import { ServiceDetailPage } from '@/pages/public/ServiceDetailPage';
import { ServicesPage } from '@/pages/public/ServicesPage';
import { TermsPage } from '@/pages/public/TermsPage';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="servicios" element={<ServicesPage />} />
        <Route path="servicios/:slug" element={<ServiceDetailPage />} />
        <Route path="servicios/proximamente/:slug" element={<FutureServicePage />} />
        <Route
          path="admin/servicios/proximamente/:slug"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['ADMIN', 'EDITOR']}>
                <FutureServicePage preview />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route path="nosotros" element={<AboutPage />} />
        <Route path="novedades" element={<NewsPage />} />
        <Route path="novedades/:slug" element={<NewsDetailPage />} />
        <Route path="descargar" element={<DownloadPage />} />
        <Route path="contacto" element={<ContactPage />} />
        <Route path="preguntas-frecuentes" element={<FaqPage />} />
        <Route path="ayuda" element={<HelpPage />} />
        <Route path="privacidad" element={<PrivacyPage />} />
        <Route path="terminos" element={<TermsPage />} />
        <Route path="legal" element={<LegalPage />} />
        <Route path="error" element={<ServerErrorPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="iniciar-sesion" element={<LoginPage />} />
        <Route path="crear-cuenta" element={<RegisterPage />} />
        <Route path="recuperar-contrasena" element={<ForgotPasswordPage />} />
        <Route path="restablecer-contrasena" element={<ResetPasswordPage />} />
      </Route>

      <Route
        path="app"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <RoleRoute roles={['CUSTOMER']}>
              <CustomerOverviewPage />
            </RoleRoute>
          }
        />
        <Route
          path="comercios"
          element={
            <RoleRoute roles={['CUSTOMER']}>
              <CustomerMerchantsPage />
            </RoleRoute>
          }
        />
        <Route
          path="comercios/:slug"
          element={
            <RoleRoute roles={['CUSTOMER']}>
              <CustomerMerchantDetailPage />
            </RoleRoute>
          }
        />
        <Route
          path="solicitudes"
          element={
            <RoleRoute roles={['CUSTOMER']}>
              <CustomerRequestsPage />
            </RoleRoute>
          }
        />
        <Route
          path="actividad"
          element={
            <RoleRoute roles={['CUSTOMER']}>
              <ActivityPage />
            </RoleRoute>
          }
        />
        <Route path="cuenta" element={<AccountPage />} />
        <Route path="notificaciones" element={<NotificationsPage />} />

        <Route
          path="conductor"
          element={
            <RoleRoute roles={['DRIVER']}>
              <DriverOverviewPage />
            </RoleRoute>
          }
        />
        <Route
          path="conductor/solicitudes"
          element={
            <RoleRoute roles={['DRIVER']}>
              <DriverRequestsPage />
            </RoleRoute>
          }
        />
        <Route
          path="conductor/historial"
          element={
            <RoleRoute roles={['DRIVER']}>
              <DriverHistoryPage />
            </RoleRoute>
          }
        />

        <Route
          path="negocio"
          element={
            <RoleRoute roles={['MERCHANT']}>
              <MerchantOverviewPage />
            </RoleRoute>
          }
        />
        <Route
          path="negocio/productos"
          element={
            <RoleRoute roles={['MERCHANT']}>
              <MerchantProductsPage />
            </RoleRoute>
          }
        />
        <Route
          path="negocio/solicitudes"
          element={
            <RoleRoute roles={['MERCHANT']}>
              <MerchantRequestsPage />
            </RoleRoute>
          }
        />
        <Route
          path="negocio/perfil"
          element={
            <RoleRoute roles={['MERCHANT']}>
              <MerchantProfilePage />
            </RoleRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route
        path="admin"
        element={
          <ProtectedRoute>
            <RoleRoute roles={['ADMIN', 'EDITOR']}>
              <DashboardLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleRoute roles={['ADMIN']}><AdminOverviewPage /></RoleRoute>} />
        <Route path="usuarios" element={<RoleRoute roles={['ADMIN']}><AdminUsersPage /></RoleRoute>} />
        <Route path="comercios" element={<RoleRoute roles={['ADMIN']}><AdminMerchantsPage /></RoleRoute>} />
        <Route path="solicitudes" element={<RoleRoute roles={['ADMIN']}><AdminRequestsPage /></RoleRoute>} />
        <Route path="contenido" element={<RoleRoute roles={['ADMIN', 'EDITOR']}><AdminContentPage /></RoleRoute>} />
        <Route path="categorias" element={<RoleRoute roles={['ADMIN', 'EDITOR']}><AdminCategoriesPage /></RoleRoute>} />
        <Route path="novedades" element={<RoleRoute roles={['ADMIN', 'EDITOR']}><AdminNewsPage /></RoleRoute>} />
        <Route path="contactos" element={<RoleRoute roles={['ADMIN', 'EDITOR']}><AdminContactsPage /></RoleRoute>} />
        <Route path="registros" element={<RoleRoute roles={['ADMIN']}><AdminLogsPage /></RoleRoute>} />
        <Route path="notificaciones" element={<RoleRoute roles={['ADMIN']}><AdminNotificationsPage /></RoleRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
