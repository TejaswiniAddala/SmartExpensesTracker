import { BellIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import api from "../api/apiClient";
import { INotification } from "../types";

const NotificationBell: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get("/notifications");
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // ignore failed notification load
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = window.setInterval(loadNotifications, 60000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", handleClick);
    return () => window.removeEventListener("mousedown", handleClick);
  }, []);

  const markAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      setUnreadCount(0);
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) loadNotifications();
        }}
        className="relative inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
      >
        <BellIcon className="h-5 w-5" />
        Notifications
        <ChevronDownIcon className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-2 text-xs font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-3 w-96 rounded-3xl border border-white/10 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2 pb-3">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Alerts</p>
              <h3 className="text-lg font-semibold">Budget notifications</h3>
            </div>
            <button onClick={markAllRead} className="text-sm text-slate-400 hover:text-white">
              Mark all read
            </button>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {notifications.length === 0 && <p className="text-slate-400">No recent notifications.</p>}
            {notifications.map((notification) => (
              <div key={notification._id} className={`rounded-3xl border p-4 ${notification.isRead ? "border-white/10 bg-slate-900/80" : "border-primary bg-slate-900/90"}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{notification.title}</p>
                  <span className="text-xs uppercase text-slate-500">{notification.type}</span>
                </div>
                <p className="mt-2 text-sm text-slate-300">{notification.message}</p>
                <p className="mt-2 text-xs text-slate-500">{new Date(notification.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
