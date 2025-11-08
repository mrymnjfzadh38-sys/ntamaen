require('dotenv').config();
const express = require('express');
const cors = require('cors');
const controller = require('../../dist/backend/controllers/notificationController');

const app = express();
app.use(cors());
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res)).then(result => { if (!res.headersSent) res.json(result); }).catch(err => { console.error('[Notification Service] Error', err); res.status(400).json({ message: err.message }); });
};

app.get('/api/notifications', asyncHandler(async (req, res) => controller.getNotifications()));
app.post('/api/notifications/:id/read', asyncHandler(async (req, res) => controller.markNotificationAsRead(Number(req.params.id))));
app.post('/api/notifications/read-all', asyncHandler(async (req, res) => controller.markAllNotificationsAsRead()));

const PORT = process.env.SERVICE_NOTIFICATION_PORT || process.env.PORT || 3019;
app.listen(PORT, () => console.log(`🔔 Notification service running on port ${PORT}`));
