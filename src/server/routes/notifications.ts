import express from 'express';
import { memoryStore } from '../config/db';

const router = express.Router();

// GET /api/v1/notifications
router.get('/', (req, res) => {
  const { userId } = req.query;
  let notifs = memoryStore.notifications;
  if (userId) {
    notifs = notifs.filter((n) => n.userId === userId || n.userId === 'all');
  }
  res.json({ success: true, notifications: notifs, data: notifs });
});

// GET /api/v1/notifications/user/:userId
router.get('/user/:userId', (req, res) => {
  const { userId } = req.params;
  const notifs = memoryStore.notifications.filter((n) => n.userId === userId || n.userId === 'all');
  res.json({ success: true, notifications: notifs.length > 0 ? notifs : memoryStore.notifications });
});

// POST /api/v1/notifications
router.post('/', (req, res) => {
  const { userId, title, message, type } = req.body;
  const newNotif = {
    _id: `notif_${Date.now()}`,
    id: `notif_${Date.now()}`,
    userId: userId || 'usr-farmer-01',
    title: title || 'FasalCart Update',
    message: message || '',
    type: type || 'INFO',
    isRead: false,
    createdAt: new Date(),
  };
  memoryStore.notifications.unshift(newNotif as any);
  res.status(201).json({ success: true, notification: newNotif, data: newNotif });
});

// PATCH /api/v1/notifications/:id/read
router.all('/:id/read', (req, res) => {
  const { id } = req.params;
  const notif = memoryStore.notifications.find((n) => n.id === id || n._id === id);
  if (notif) {
    notif.isRead = true;
  }
  res.json({ success: true, message: 'Notification marked as read' });
});

export default router;
