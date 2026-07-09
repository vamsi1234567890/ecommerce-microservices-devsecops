const express = require('express');
const { requireInternalServiceToken } = require('@ecommerce/shared');
const controller = require('../controllers/notification.controller');
const router = express.Router();
router.use(requireInternalServiceToken());
router.get('/admin/notifications', controller.adminList);
router.post('/notifications/test', controller.testNotification);
module.exports = router;
