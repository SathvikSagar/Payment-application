
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Wallet from "./pages/Wallet";
import Transfers from "./pages/Transfers";
import Transactions from "./pages/Transactions";

import Login from "./pages/Login";
import Register from "./pages/Register";


function MainLayout() {
  return (
    <div className="h-screen w-full overflow-hidden bg-slate-50">
      <Sidebar />

      <main className="ml-64 h-screen w-[calc(100%-16rem)] min-w-0 overflow-x-hidden overflow-y-auto p-5 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-7xl min-w-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
}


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
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/wallet" element={<Wallet />} />
              <Route path="/transfers" element={<Transfers />} />
              <Route path="/transactions" element={<Transactions />} />
            </Route>
          </Route>

          {/* Unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
