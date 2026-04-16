import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutDashboard, MapPinned, PlusCircle, Shield, LogOut, Bell } from "lucide-react";
import { cn } from "../../lib/cn";
import { useAuth } from "../../state/auth";
import { Button } from "../ui/Button";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await api.get("/notifications")).data as { items: Array<{ _id: string; readAt?: string }> },
    enabled: Boolean(user),
  });

  const unread = data?.items?.filter((n) => !n.readAt).length ?? 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-mint-500 text-sm font-bold text-white">
              CE
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-900">CivicEye</div>
              <div className="text-xs text-slate-500">Report. Verify. Resolve.</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100"
              onClick={() => navigate("/app/dashboard")}
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unread ? (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white">
                  {unread}
                </span>
              ) : null}
            </button>
            <div className="hidden sm:block text-right">
              <div className="text-sm font-medium text-slate-900">{user?.name}</div>
              <div className="text-xs text-slate-500">{user?.role === "admin" ? "Admin" : "Citizen"}</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="container-page grid gap-4 py-5 md:grid-cols-[260px_1fr]">
        <aside className="card hidden h-fit p-3 md:block">
          <NavItem to="/app/dashboard" icon={<LayoutDashboard className="h-4 w-4" />}>
            Dashboard
          </NavItem>
          <NavItem to="/app/submit" icon={<PlusCircle className="h-4 w-4" />}>
            Submit Complaint
          </NavItem>
          <NavItem to="/app/map" icon={<MapPinned className="h-4 w-4" />}>
            Map View
          </NavItem>
          {user?.role === "admin" ? (
            <NavItem to="/app/admin" icon={<Shield className="h-4 w-4" />}>
              Admin
            </NavItem>
          ) : null}

          <div className="mt-3 rounded-xl bg-gradient-to-br from-brand-50 to-mint-50 p-3 text-sm text-slate-700">
            <div className="font-semibold text-slate-900">Tip</div>
            <div className="mt-1 text-slate-600">
              Add a clear photo and accurate location for faster verification.
            </div>
          </div>
        </aside>

        <main>
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ to, icon, children }: { to: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition",
          isActive ? "bg-brand-50 text-brand-800" : "text-slate-700 hover:bg-slate-100"
        )
      }
    >
      {icon}
      {children}
    </NavLink>
  );
}

