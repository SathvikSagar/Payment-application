
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Wallet from "./pages/Wallet";
import Transfers from "./pages/Transfers";

import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

            <Route
              path="/dashboard"
              element={
                <div className="flex min-h-screen">
                  <Sidebar />
                  <main className="flex-1 p-8">
                    <Dashboard />
                  </main>
                </div>
              }
            />

            <Route
              path="/wallet"
              element={
                <div className="flex min-h-screen">
                  <Sidebar />
                  <main className="flex-1 p-8">
                    <Wallet />
                  </main>
                </div>
              }
            />

            <Route
              path="/transfers"
              element={
                <div className="flex min-h-screen">
                  <Sidebar />
                  <main className="flex-1 p-8">
                    <Transfers />
                  </main>
                </div>
              }
            />
          </Route>

          {/* Unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
