const { supabaseAdmin } = require('../config/supabase');
const { success, error } = require('../utils/response');

/**
 * GET /api/notifications
 * Get authenticated user's notifications
 */
const getNotifications = async (req, res) => {
  try {
    const { limit = 20, offset = 0, unread_only } = req.query;

    let query = supabaseAdmin
      .from('notifications')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (unread_only === 'true') query = query.eq('is_read', false);

    const { data: notifications, error: err } = await query;
    if (err) return error(res, 'Failed to fetch notifications', 500, err.message);

    // Get unread count
    const { count: unreadCount } = await supabaseAdmin
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', req.user.id)
      .eq('is_read', false);

    return success(res, {
      notifications: notifications || [],
      unread_count: unreadCount || 0
    });
  } catch (err) {
    return error(res, 'Failed to fetch notifications', 500, err.message);
  }
};

/**
 * PATCH /api/notifications/:id/read
 * Mark a notification as read
 */
const markAsRead = async (req, res) => {
  try {
    const { error: err } = await supabaseAdmin
      .from('notifications')
      .update({ is_read: true })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (err) return error(res, 'Failed to mark notification as read', 500, err.message);
    return success(res, null, 'Notification marked as read');
  } catch (err) {
    return error(res, 'Failed to update notification', 500, err.message);
  }
};

/**
 * PATCH /api/notifications/read-all
 * Mark all notifications as read
 */
const markAllAsRead = async (req, res) => {
  try {
    const { error: err } = await supabaseAdmin
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', req.user.id)
      .eq('is_read', false);

    if (err) return error(res, 'Failed to mark all notifications as read', 500, err.message);
    return success(res, null, 'All notifications marked as read');
  } catch (err) {
    return error(res, 'Failed to update notifications', 500, err.message);
  }
};

/**
 * DELETE /api/notifications/:id
 * Delete a notification
 */
const deleteNotification = async (req, res) => {
  try {
    const { error: err } = await supabaseAdmin
      .from('notifications')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (err) return error(res, 'Failed to delete notification', 500, err.message);
    return success(res, null, 'Notification deleted');
  } catch (err) {
    return error(res, 'Failed to delete notification', 500, err.message);
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead, deleteNotification };

