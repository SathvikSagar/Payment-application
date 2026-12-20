import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  ReceiptText,
  UserRound,
  LogOut
} from "lucide-react";

const navigation = [
  { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { name: "My Wallet", path: "/wallet", icon: Wallet },
  { name: "Transfers", path: "/transfers", icon: ArrowLeftRight },
  { name: "Transactions", path: "/transactions", icon: ReceiptText },
];

export default function Sidebar() {
	const { logout } = useAuth();
	const navigate = useNavigate();

	const handleLogout = () => {
	  logout();
	  navigate("/login", { replace: true });
	};
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col overflow-y-auto border-r border-slate-200 bg-white p-5">
      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-xl bg-blue-600 p-2 text-white">
          <Wallet size={23} />
        </div>
        <span className="text-xl font-bold text-slate-900">
          PayFlow
        </span>
      </div>

      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Main Menu
      </p>

      <nav className="flex flex-col gap-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-slate-100 pt-5">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50">
          <UserRound size={19} />
          Profile
        </button>

		<button
		  onClick={handleLogout}
		  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition"
		>
		  <LogOut size={18} />
		  Logout
		</button>
      </div>
    </aside>
  );
}
