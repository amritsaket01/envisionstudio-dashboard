import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProjectsList from "./pages/ProjectsList.jsx";
import ProjectDetail from "./pages/ProjectDetail.jsx";
import { ToastProvider } from "./hooks/useToast.jsx";

export default function App() {
  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 px-6 py-8 sm:px-10 lg:px-12">
          <div className="mx-auto max-w-6xl">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/projects" element={<ProjectsList />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-24 text-center">
      <p className="font-display text-xl font-semibold text-ink">Page not found</p>
      <p className="text-sm text-muted">The page you're looking for doesn't exist.</p>
    </div>
  );
}
