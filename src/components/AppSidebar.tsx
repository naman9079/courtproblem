import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  CalendarClock,
  Users,
  BarChart3,
  Settings,
} from "lucide-react";
import Logo from "./Logo";

const navItems = [
  { title: "Dashboard", path: "/", icon: LayoutDashboard },
  { title: "Cases", path: "/cases", icon: Briefcase },
  { title: "Add Case", path: "/add-case", icon: PlusCircle },
  { title: "Adjournments", path: "/adjournments", icon: CalendarClock },
  { title: "Lawyers", path: "/lawyers", icon: Users },
  { title: "Analytics", path: "/analytics", icon: BarChart3 },
  { title: "Settings", path: "/settings", icon: Settings },
];

const AppSidebar = () => {
  const location = useLocation();

  return (
    <aside className="w-64 min-h-screen saffron-gradient flex flex-col shrink-0">
      {/* Logo */}
      <div className="p-6 pb-8">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary-foreground/20 flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">⚖</span>
          </div>
          <div>
            <div className="flex items-center gap-0.5">
              <span className="font-hindi font-extrabold text-xl text-primary-foreground">न्याय</span>
              <span className="font-sans font-bold text-xl text-primary-foreground/90">Flow</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-primary-foreground/20 text-primary-foreground shadow-lg shadow-black/10"
                  : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              }`}
            >
              <item.icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-105"}`} />
              <span>{item.title}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-foreground animate-pulse" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-primary-foreground/10">
        <p className="text-xs text-primary-foreground/40 text-center">
          © 2025 न्यायFlow
        </p>
      </div>
    </aside>
  );
};

export default AppSidebar;
