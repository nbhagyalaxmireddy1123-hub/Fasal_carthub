import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  /**
   * Fetch notifications for a user
   */
  async getNotifications(userId: string): Promise<AppNotification[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((n) => ({
            id: n.id,
            userId: n.user_id,
            title: n.title,
            message: n.message,
            type: n.type,
            isRead: Boolean(n.is_read),
            createdAt: n.created_at,
          }));
        }
      } catch (err) {
        console.warn('Notifications fetch note:', err);
      }
    }

    return [
      {
        id: 'notif_default_1',
        userId,
        title: 'Kisan Escrow Protected',
        message: 'Your transactions on FasalCart are 100% secured by automated banking escrow.',
        type: 'SYSTEM',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ];
  },

  /**
   * Create a new notification
   */
  async createNotification(
    userId: string,
    title: string,
    message: string,
    type: string = 'GENERAL'
  ): Promise<void> {
    if (isSupabaseConfigured()) {
      try {
        await supabase.from('notifications').insert({
          id: `notif_${Date.now()}`,
          user_id: userId,
          title,
          message,
          type,
          is_read: false,
          created_at: new Date().toISOString(),
        });
      } catch (err) {
        console.warn('Notification insert note:', err);
      }
    }
  },

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    if (isSupabaseConfigured()) {
      try {
        await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', notificationId);
      } catch (err) {
        // Ignore
      }
    }
  },
};
