import { useNotificationStore } from "@/data/store/notification.storage";
import { NotificationApi } from "@/data/api/notifications.api";

export function useNotifications() {
    const setNotifications = useNotificationStore((state) => state.setNotifications);
    const setUnreadCount = useNotificationStore((state) => state.setUnreadCount);
    const clearNotifications = useNotificationStore((state) => state.clearNotifications);
    const markAsRead = useNotificationStore((state) => state.markAsRead);
    const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
    const notifications = useNotificationStore((state) => state.notifications);
    const unreadCount = useNotificationStore((state) => state.unreadCount);


    const loadNotifications = async () => {
        try {
            const response = await NotificationApi.getNotifications();
            console.log("notifications", response)
            setNotifications(Array.isArray(response?.data) ? response.data : []);
            setUnreadCount(response?.meta?.unreadCount ?? 0);
        } catch (error) {
            console.error("Error loading notifications:", error);
        }
    }

    const handleMarkAsRead = async (id: string) => {
        try {
            // Optimistic update
            markAsRead(id);
            await NotificationApi.markAsRead(id);
        } catch (error) {
            console.error("Error marking notification as read:", error);
        }finally{
            loadNotifications();
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            // Optimistic update
            markAllAsRead();
            await NotificationApi.markAllAsRead();
        } catch (error) {
            console.error("Error marking all notifications as read:", error);
        }finally{
            loadNotifications();
        }
    };

    const handleRemove = async (id: string) => {
        try {
            await NotificationApi.remove(id);
        } catch (error) {
            console.error("Error deleting notification:", error);
        } finally {
            loadNotifications();
        }
    };

    const handleRemoveAll = async () => {
        try {
            await NotificationApi.removeAll();
        } catch (error) {
            console.error("Error deleting notifications:", error);
        } finally {
            loadNotifications();
        }
    };

    return {
        notifications,
        remove: handleRemove,
        removeAll: handleRemoveAll,
        unreadCount,
        loadNotifications,
        clearNotifications,
        markAsRead: handleMarkAsRead,
        markAllAsRead: handleMarkAllAsRead,
    };
}