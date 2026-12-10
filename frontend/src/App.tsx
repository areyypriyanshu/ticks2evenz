import { createBrowserRouter, Outlet } from "react-router";

/**
 * Phase 0 placeholder. Real screens arrive in Phase 1 (auth) and Phase 2
 * (dashboard, bookings, admin). No fake data, no lorem ipsum.
 */
function Placeholder({ title, phase }: { title: string; phase: string }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-2xl font-semibold text-neutral">{title}</h1>
      <p className="mt-2 text-neutral">Coming in {phase}.</p>
    </main>
  );
}

function Layout() {
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/login", element: <Placeholder title="Login" phase="Phase 1" /> },
      { path: "/register", element: <Placeholder title="Register" phase="Phase 1" /> },
      { path: "/", element: <Placeholder title="Events" phase="Phase 2" /> },
      { path: "/bookings", element: <Placeholder title="My bookings" phase="Phase 2" /> },
      {
        path: "/admin/events/new",
        element: <Placeholder title="Create event" phase="Phase 2" />,
      },
      {
        path: "/admin/events/:id/edit",
        element: <Placeholder title="Edit event" phase="Phase 2" />,
      },
    ],
  },
]);
