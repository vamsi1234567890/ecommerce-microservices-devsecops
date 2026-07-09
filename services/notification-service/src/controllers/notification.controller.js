const NotificationJob = require('../models/notification-job.model');
const service = require('../services/notification.service');

async function adminList(_req, res, next) {
  try {
    res.json({ notifications: await NotificationJob.find().limit(100).lean() });
  } catch (error) {
    next(error);
  }
}

async function testNotification(req, res, next) {
  try {
    const result = await service.handleEvent({
      eventId: `evt_test_${Date.now()}`,
      eventType: 'NOTIFICATION_REQUESTED',
      version: 1,
      correlationId: req.correlationId,
      occurredAt: new Date().toISOString(),
      producer: 'notification-service',
      data: { recipientUserId: req.body.recipientUserId || 'test-user', template: 'test' },
    });
    res.status(202).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = { adminList, testNotification };
