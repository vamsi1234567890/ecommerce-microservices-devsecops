const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const RefreshToken = require('../models/refresh-token.model');
const LoginAttempt = require('../models/login-attempt.model');
const { ConflictError, UnauthorizedError, ForbiddenError } = require('@ecommerce/shared');
const { hashToken, signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } = require('../services/token.service');
const env = require('../config/env');

function publicUser(user) {
  return { id: user.id, email: user.email, roles: user.roles };
}

async function issueTokens(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
  });
  return { accessToken, refreshToken };
}

async function register(req, res, next) {
  try {
    const existing = await User.findOne({ email: req.body.email });
    if (existing) throw new ConflictError('Email is already registered');
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const firstUser = (await User.estimatedDocumentCount()) === 0;
    const roles = firstUser && env.FIRST_USER_ADMIN ? ['admin', 'customer'] : ['customer'];
    const user = await User.create({ email: req.body.email, passwordHash, roles });
    const tokens = await issueTokens(user);
    res.status(201).json({ user: publicUser(user), ...tokens });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+passwordHash');
    await LoginAttempt.create({ email: req.body.email, success: Boolean(user), ip: req.ip });
    if (!user) throw new UnauthorizedError('Invalid credentials');
    if (user.lockedUntil && user.lockedUntil > new Date()) throw new ForbiddenError('Account temporarily locked');
    const valid = await bcrypt.compare(req.body.password, user.passwordHash);
    if (!valid) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
      throw new UnauthorizedError('Invalid credentials');
    }
    user.failedLoginAttempts = 0;
    user.lockedUntil = undefined;
    await user.save();
    const tokens = await issueTokens(user);
    res.json({ user: publicUser(user), ...tokens });
  } catch (error) {
    next(error);
  }
}

async function refreshToken(req, res, next) {
  try {
    const decoded = verifyRefreshToken(req.body.refreshToken);
    const tokenHash = hashToken(req.body.refreshToken);
    const stored = await RefreshToken.findOne({ tokenHash });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) throw new UnauthorizedError('Invalid refresh token');
    const user = await User.findById(decoded.sub);
    if (!user) throw new UnauthorizedError('Invalid refresh token');
    const tokens = await issueTokens(user);
    stored.revokedAt = new Date();
    stored.replacedByTokenHash = hashToken(tokens.refreshToken);
    await stored.save();
    res.json({ user: publicUser(user), ...tokens });
  } catch (error) {
    next(error);
  }
}

async function verifyToken(req, res, next) {
  try {
    res.json({ active: true, claims: verifyAccessToken(req.body.token) });
  } catch {
    next(new UnauthorizedError('Invalid token'));
  }
}

async function me(req, res, next) {
  try {
    const user = await User.findById(req.get('x-user-id'));
    if (!user) throw new UnauthorizedError('Unknown user');
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

async function adminUsers(_req, res, next) {
  try {
    const users = await User.find().limit(100).lean();
    res.json({ users: users.map((user) => ({ id: user._id, email: user.email, roles: user.roles })) });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, refreshToken, verifyToken, me, adminUsers };
