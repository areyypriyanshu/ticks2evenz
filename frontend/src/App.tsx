import type { ReactNode } from "react";
import {
  createBrowserRouter,
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router";
import { getStoredUser, isAdmin, isLoggedIn, logout } from "./lib/auth";
import { Login } from "./routes/Login";
import { Register } from "./routes/Register";
import { Dashboard } from "./routes/Dashboard";
import { MyBookings } from "./routes/MyBookings";
import { AdminEventForm } from "./routes/AdminEventForm";

/** Redirects a visitor to /login. The backend enforces auth again. */
function RequireAuth({ children }: { children: ReactNode }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/** Redirects a non-admin to / with a clear message. UI only, never security. */
function RequireAdmin({ children }: { children: ReactNode }) {
  if (!isAdmin()) {
    return (
      <Navigate to="/" replace state={{ notice: "Admin only. That page is for event admins." }} />
    );
  }
  return <>{children}</>;
}

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const linkClass = (active: boolean) =>
    `rounded-md px-3 py-2 text-sm font-medium focus:outline-2 focus:outline-accent ${
      active ? "bg-neutral/10 text-neutral" : "text-neutral/70 hover:bg-neutral/5"
    }`;

  return (
    <header className="border-b border-neutral/10 bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link
          to="/"
          className="text-lg font-semibold text-neutral focus:outline-2 focus:outline-accent"
        >
          Event Tickets
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link to="/" className={linkClass(location.pathname === "/")}>
            Events
          </Link>
          <Link to="/bookings" className={linkClass(location.pathname === "/bookings")}>
            My bookings
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {user && <span className="text-sm text-neutral/70">{user.name}</span>}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-neutral/30 px-3 py-2 text-sm font-medium text-neutral hover:bg-neutral/5 focus:outline-2 focus:outline-accent"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

function Layout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  );
}

function AuthLayout() {
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
    ],
  },
  {
    element: (
      <RequireAuth>
        <Layout />
      </RequireAuth>
    ),
    children: [
      { path: "/", element: <Dashboard /> },
      { path: "/bookings", element: <MyBookings /> },
      {
        path: "/admin/events/new",
        element: (
          <RequireAdmin>
            <AdminEventForm mode="create" />
          </RequireAdmin>
        ),
      },
      {
        path: "/admin/events/:id/edit",
        element: (
          <RequireAdmin>
            <AdminEventForm mode="edit" />
          </RequireAdmin>
        ),
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
