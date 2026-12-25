import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

/**
 * Защищает вложенные приватные маршруты.
 * Если пользователь не авторизован, он попадает на /login,
 * а исходный адрес сохраняется в location.state.from — после входа
 * форма вернёт его туда, куда он шёл.
 */
export function PrivateRoute() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
