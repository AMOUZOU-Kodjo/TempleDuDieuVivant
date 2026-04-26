import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import {
  HomePage,
  AboutPage,
  EventsPage,
  ProgramsPage,
  GalleryPage,
  ContactPage,
  AdminLoginPage,
} from './pages/PublicPages';
import {
  DashboardHome,
  AdminEventsPage,
  AdminProgramsPage,
  AdminGalleryPage,
  AdminMessagesPage,
  AdminSubscribersPage,
  AdminSettingsPage,
  AdminSocialsPage,
  AdminCommunityPage,
} from './pages/AdminPages';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/a-propos" element={<AboutPage />} />
        <Route path="/evenements" element={<EventsPage />} />
        <Route path="/programmes" element={<ProgramsPage />} />
        <Route path="/galerie" element={<GalleryPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardHome />} />
        <Route path="evenements" element={<AdminEventsPage />} />
        <Route path="programmes" element={<AdminProgramsPage />} />
        <Route path="galerie" element={<AdminGalleryPage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
        <Route path="abonnes" element={<AdminSubscribersPage />} />
        <Route path="parametres" element={<AdminSettingsPage />} />
        <Route path="reseaux-sociaux" element={<AdminSocialsPage />} />
        <Route path="communaute" element={<AdminCommunityPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
