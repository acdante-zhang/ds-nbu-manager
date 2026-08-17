import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import JobManagement from './pages/JobManagement';
import CatalogQuery from './pages/CatalogQuery';
import ContentManagement from './pages/ContentManagement';
import StorageManagement from './pages/StorageManagement';
import ClientManagement from './pages/ClientManagement';
import PolicyManagement from './pages/PolicyManagement';
import AlertCenter from './pages/AlertCenter';
import ReportCenter from './pages/ReportCenter';
import UserManagement from './pages/UserManagement';
import RoleManagement from './pages/RoleManagement';
import AuditLog from './pages/AuditLog';
import SystemSettings from './pages/SystemSettings';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('nbu_token');
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/*"
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="jobs" element={<JobManagement />} />
        <Route path="catalog" element={<CatalogQuery />} />
        <Route path="content" element={<ContentManagement />} />
        <Route path="storage" element={<StorageManagement />} />
        <Route path="clients" element={<ClientManagement />} />
        <Route path="policies" element={<PolicyManagement />} />
        <Route path="alerts" element={<AlertCenter />} />
        <Route path="reports" element={<ReportCenter />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="roles" element={<RoleManagement />} />
        <Route path="audit" element={<AuditLog />} />
        <Route path="settings" element={<SystemSettings />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
