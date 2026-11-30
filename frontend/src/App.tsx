import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import GuestRoute from './routes/GuestRoute';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import Placeholder from './pages/Placeholder';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Departments from './pages/departments/Departments';

export default function App() {
  return (
    <Routes>
      {/* Only for logged-out visitors */}
      <Route element={<GuestRoute />}>
       <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Only for logged-in users */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="employees" element={<Placeholder title="Employees" />} />
          <Route path="departments" element={<Departments />} />
          <Route path="attendance" element={<Placeholder title="Attendance" />} />

          {/* Admin only */}
          <Route element={<RoleRoute allowedRoles={['Admin']} />}>
            <Route path="users" element={<Placeholder title="Users & Roles" />} />
          </Route>

          <Route path="unauthorized" element={<Unauthorized />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}