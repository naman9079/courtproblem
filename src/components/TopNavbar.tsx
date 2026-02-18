import { Bell, Moon, Sun, User, LogOut } from "lucide-react";
import { useState } from "react";
import Logo from "./Logo";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/hooks/useHearings";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";

const TopNavbar = () => {
  const [isDark, setIsDark] = useState(false);
  const { signOut, profile } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      user: { label: 'User', variant: 'secondary' as const },
      lawyer: { label: 'Lawyer', variant: 'default' as const },
      judge: { label: 'Judge', variant: 'default' as const },
      admin: { label: 'Admin', variant: 'destructive' as const },
    };
    return roleConfig[role as keyof typeof roleConfig] || roleConfig.user;
  };

  return (
    <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-6 h-16">
        <div className="lg:hidden">
          <Logo size="sm" />
        </div>
        <div className="hidden lg:flex items-center gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            National Judiciary Management System
          </h2>
          {profile && (
            <Badge variant={getRoleBadge(profile.role).variant}>
              {getRoleBadge(profile.role).label}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg flex items-center justify-center bg-muted hover:bg-muted/80 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-gold" /> : <Moon className="w-4 h-4 text-foreground" />}
          </button>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="relative w-9 h-9 rounded-lg flex items-center justify-center bg-muted hover:bg-muted/80 transition-colors">
                <Bell className="w-4 h-4 text-foreground" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllAsRead()}
                    className="text-xs text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <ScrollArea className="h-[300px]">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    No notifications
                  </div>
                ) : (
                  notifications.slice(0, 10).map((notif) => (
                    <DropdownMenuItem
                      key={notif.id}
                      className={`flex flex-col items-start gap-1 p-3 cursor-pointer ${
                        !notif.is_read ? 'bg-muted/50' : ''
                      }`}
                      onClick={() => !notif.is_read && markAsRead(notif.id)}
                    >
                      <div className="flex items-start justify-between w-full">
                        <span className="font-medium text-sm">{notif.title}</span>
                        {!notif.is_read && (
                          <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">{notif.message}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                      </span>
                    </DropdownMenuItem>
                  ))
                )}
              </ScrollArea>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-9 h-9 rounded-full saffron-gradient flex items-center justify-center">
                <User className="w-4 h-4 text-primary-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                {profile?.display_name || 'My Account'}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled>
                Role: {profile?.role || 'user'}
              </DropdownMenuItem>
              {profile?.designation && (
                <DropdownMenuItem disabled>
                  {profile.designation}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={signOut} className="text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {/* Saffron underline */}
      <div className="h-0.5 saffron-gradient opacity-60" />
    </header>
  );
};

export default TopNavbar;
