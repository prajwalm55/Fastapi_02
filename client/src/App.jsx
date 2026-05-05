import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import FeedPage from "./pages/FeedPage";
import LoginPage from "./pages/LoginPage";
import UploadPage from "./pages/UploadPage";

function Protected({ children }) {
  const { token, initializing } = useAuth();
  if (initializing) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-slate-400">Loading…</div>
    );
  }
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <Protected>
              <Layout />
            </Protected>
          }
        >
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/upload" element={<UploadPage />} />
        </Route>
        <Route path="/" element={<Navigate to="/feed" replace />} />
        <Route path="*" element={<Navigate to="/feed" replace />} />
      </Routes>
    </AuthProvider>
  );
}
