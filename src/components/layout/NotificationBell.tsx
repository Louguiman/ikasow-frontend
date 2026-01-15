import React, { useEffect, useState } from "react";
import { Bell, Check, Info, AlertTriangle } from "lucide-react";
import { io, Socket } from "socket.io-client";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface NotificationItem {
    id: string;
    title: string;
    message: string;
    createdAt: Date;
    isRead?: boolean;
}

const NotificationBell: React.FC = () => {
    const { user, token } = useAuth();
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        if (!token || !user) return;

        const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
        const socketUrl = `${baseUrl.replace(/\/$/, "")}/notifications`;

        const newSocket = io(socketUrl, {
            path: "/socket.io",
            auth: { token },
            transports: ["websocket"],
        });

        newSocket.on("connect", () => {
            console.log("Connected to notifications namespace");
            if (user.agencyId) {
                newSocket.emit("join-agency", user.agencyId);
            }
        });

        newSocket.on("new-lead", (data: NotificationItem) => {
            console.log("New lead received via WS", data);
            setNotifications((prev) => [
                { ...data, createdAt: new Date(data.createdAt), isRead: false },
                ...prev,
            ]);
            setUnreadCount((prev) => prev + 1);

            // Basic browser notification if supported
            if (Notification.permission === "granted") {
                new Notification(data.title, { body: data.message });
            }
        });

        setSocket(newSocket);

        // Request permission for browser notifications
        if (Notification.permission === "default") {
            Notification.requestPermission();
        }

        return () => {
            newSocket.close();
        };
    }, [token, user]);

    const markAllAsRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <Badge
                            variant="destructive"
                            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] border-2 border-white"
                        >
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between p-4 border-b">
                    <DropdownMenuLabel className="p-0 font-bold">Notifications</DropdownMenuLabel>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-8 px-2 text-ikasow-blue hover:text-ikasow-blue/80"
                            onClick={(e) => {
                                e.stopPropagation();
                                markAllAsRead();
                            }}
                        >
                            Tout marquer comme lu
                        </Button>
                    )}
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                    {notifications.length === 0 ? (
                        <div className="py-8 text-center text-gray-500">
                            <span className="text-sm">Aucune nouvelle notification</span>
                        </div>
                    ) : (
                        notifications.map((item) => (
                            <DropdownMenuItem
                                key={item.id}
                                className={`p-4 cursor-pointer border-b last:border-0 ${!item.isRead ? 'bg-ikasow-blue/5' : ''}`}
                                onClick={() => {
                                    setNotifications(prev => prev.map(n => n.id === item.id ? { ...n, isRead: true } : n));
                                    if (!item.isRead) setUnreadCount(prev => Math.max(0, prev - 1));
                                }}
                            >
                                <div className="flex gap-3 w-full">
                                    <div className="mt-1">
                                        <div className="bg-ikasow-blue/10 p-2 rounded-full">
                                            <Info className="h-4 w-4 text-ikasow-blue" />
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm mb-1 ${!item.isRead ? 'font-bold' : 'font-medium'}`}>
                                            {item.title}
                                        </p>
                                        <p className="text-xs text-gray-600 line-clamp-2 mb-1">
                                            {item.message}
                                        </p>
                                        <p className="text-[10px] text-gray-400 capitalize">
                                            {formatDistanceToNow(item.createdAt, { addSuffix: true, locale: fr })}
                                        </p>
                                    </div>
                                </div>
                            </DropdownMenuItem>
                        ))
                    )}
                </div>
                <DropdownMenuSeparator className="m-0" />
                <div className="p-2">
                    <Button variant="ghost" size="sm" className="w-full text-xs text-gray-500 hover:text-ikasow-blue">
                        Voir tout l'historique
                    </Button>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default NotificationBell;
