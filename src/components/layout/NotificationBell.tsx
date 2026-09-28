import React, { useEffect, useState } from "react";
import { Bell, Info, AlertTriangle } from "lucide-react";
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
import {
    notificationsApi,
    useGetNotificationsQuery,
    useGetUnreadCountQuery,
    useMarkAsReadMutation,
    useMarkAllAsReadMutation,
} from "@/store/api/notificationsApi";
import { useAppDispatch } from "@/store/hooks";

const NotificationBell: React.FC = () => {
    const { user, token } = useAuth();
    const dispatch = useAppDispatch();
    const [socket, setSocket] = useState<Socket | null>(null);

    // The bell used to hold an array in component state that started empty on
    // every page load, and its two "mark as read" handlers mutated that array
    // and nothing else — so nothing survived a reload. The rows and the read
    // receipts now come from /notifications.
    const { data, isLoading, isError } = useGetNotificationsQuery({ limit: 20 });
    const { data: unread } = useGetUnreadCountQuery();
    const [markAsRead] = useMarkAsReadMutation();
    const [markAllAsRead, { isLoading: isClearing }] = useMarkAllAsReadMutation();

    // A dedicated endpoint, not `data.filter(n => !n.isRead).length`: the list
    // is paginated, so counting the page would under-report the badge.
    const unreadCount = unread?.count ?? 0;
    const notifications = data?.data ?? [];

    useEffect(() => {
        if (!token || !user) return;

        const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
        const socketUrl = `${baseUrl.replace(/\/$/, "")}/notifications`;

        const newSocket = io(socketUrl, {
            path: "/socket.io",
            auth: { token },
            transports: ["websocket"],
        });

        newSocket.on("connect", () => {
            // The server now derives the room from the verified token and only
            // honours this argument for a platform admin, who has no agency of
            // their own to be placed in.
            newSocket.emit("join-agency", user.agencyId ?? undefined);
        });

        setSocket(newSocket);

        return () => {
            newSocket.close();
            setSocket(null);
        };
    }, [token, user]);

    // A socket broadcast is only a signal that server state changed. It carries a
    // partial payload (no `isRead`, no id that matches the persisted row's shape
    // for the staff copy), so it invalidates the cache and lets RTK Query re-read
    // the list and the count rather than merging the broadcast into local state.
    useEffect(() => {
        if (!socket) return;
        const onNewLead = () => {
            dispatch(notificationsApi.util.invalidateTags(["Notifications"]));
        };
        socket.on("new-lead", onNewLead);
        return () => {
            socket.off("new-lead", onNewLead);
        };
    }, [socket, dispatch]);

    // Alias the DOM global: an interface named `NotificationItem` used to sit in
    // this file, and `Notification.permission` was reading through a name this
    // component also wanted for its own data.
    const requestBrowserPermission = () => {
        if (typeof window === "undefined" || !("Notification" in window)) return;
        if (window.Notification.permission === "default") {
            void window.Notification.requestPermission();
        }
    };

    useEffect(() => {
        requestBrowserPermission();
    }, []);

    const iconFor = (type: string) => {
        if (type === "payment-overdue" || type === "mandate-expiring") {
            return (
                <div className="bg-ikasow-red/10 p-2 rounded-full">
                    <AlertTriangle className="h-4 w-4 text-ikasow-red" />
                </div>
            );
        }
        return (
            <div className="bg-ikasow-blue/10 p-2 rounded-full">
                <Info className="h-4 w-4 text-ikasow-blue" />
            </div>
        );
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
                            disabled={isClearing}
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
                    {isLoading ? (
                        <div className="py-8 text-center text-gray-500">
                            <span className="text-sm">Chargement…</span>
                        </div>
                    ) : isError ? (
                        <div className="py-8 text-center text-gray-500">
                            <span className="text-sm">
                                Notifications indisponibles
                            </span>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="py-8 text-center text-gray-500">
                            <span className="text-sm">Aucune nouvelle notification</span>
                        </div>
                    ) : (
                        notifications.map((item) => (
                            <DropdownMenuItem
                                key={item.id}
                                className={`p-4 cursor-pointer border-b last:border-0 ${!item.isRead ? 'bg-ikasow-blue/5' : ''}`}
                                onClick={() => {
                                    // Only ask the server when it is actually
                                    // unread; re-sending it would be a no-op that
                                    // still triggers a refetch.
                                    if (!item.isRead) markAsRead(item.id);
                                }}
                            >
                                <div className="flex gap-3 w-full">
                                    <div className="mt-1">{iconFor(item.type)}</div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm mb-1 ${!item.isRead ? 'font-bold' : 'font-medium'}`}>
                                            {item.title}
                                        </p>
                                        <p className="text-xs text-gray-600 line-clamp-2 mb-1">
                                            {item.message}
                                        </p>
                                        <p className="text-[10px] text-gray-400">
                                            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true, locale: fr })}
                                        </p>
                                    </div>
                                </div>
                            </DropdownMenuItem>
                        ))
                    )}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default NotificationBell;
