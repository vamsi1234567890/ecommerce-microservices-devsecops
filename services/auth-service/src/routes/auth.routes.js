const express = require('express');
const { validate, requireInternalServiceToken } = require('@ecommerce/shared');
const { registerSchema, loginSchema, refreshSchema, verifySchema } = require('../validations/auth.validation');
const controller = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', validate(registerSchema), controller.register);
router.post('/login', validate(loginSchema), controller.login);
router.post('/refresh-token', validate(refreshSchema), controller.refreshToken);
router.post('/verify-token', requireInternalServiceToken(), validate(verifySchema), controller.verifyToken);
router.post('/logout', (_req, res) => res.status(202).json({ status: 'accepted' }));
router.post('/forgot-password', (_req, res) => res.status(202).json({ status: 'accepted' }));
router.post('/reset-password', (_req, res) => res.status(202).json({ status: 'accepted' }));
router.get('/users/me', requireInternalServiceToken(), controller.me);
router.get('/admin/users', requireInternalServiceToken(), controller.adminUsers);

module.exports = router;
