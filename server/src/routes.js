const router = require('express').Router();
const login = require('./auth/login');
const account = require('./auth/account');
const emailLinks = require('./auth/emailLinks');
const deletion = require('./auth/deleteAccount');
const notes = require('./notes/noteController');
const actions = require('./notes/noteActions');
const limits = require('./rateLimits');
const schemas = require('./schemas');
const { requireLogin, uploadImage, validate } = require('./middleware');

router.post('/auth/check-signup', limits.checkSignupLimiter, validate(schemas.register), login.checkSignup);
router.post('/auth/register', limits.registerLimiter, validate(schemas.register), login.register);
router.post('/auth/login', limits.loginLimiter, validate(schemas.login), login.login);
router.post('/auth/verify-otp', limits.verifyOtpLimiter, validate(schemas.verifyOtp), login.verifyOtp);
router.post('/auth/resend-otp', limits.resendOtpLimiter, validate(schemas.emailOnly), login.resendOtp);
router.post('/auth/logout', login.logout);

router.get('/auth/check-auth', requireLogin, account.getCurrentUser);
router.put('/auth/avatar', requireLogin, uploadImage, account.updateAvatar);
router.put('/auth/profile', requireLogin, uploadImage, validate(schemas.saveProfile), account.saveProfile);

router.post('/auth/forgot-password', limits.forgotPasswordLimiter, validate(schemas.emailOnly), emailLinks.forgotPassword);
router.post('/auth/reset-password', limits.resetPasswordLimiter, validate(schemas.resetPassword), emailLinks.resetPassword);
router.post('/auth/email-link', requireLogin, limits.forgotPasswordLimiter, emailLinks.sendEmailLink);
router.post('/auth/change-email', limits.resetPasswordLimiter, validate(schemas.changeEmail), emailLinks.changeEmail);

router.post('/auth/delete-link', requireLogin, limits.forgotPasswordLimiter, deletion.sendLink);
router.get('/auth/delete-account/:token', deletion.checkLink);
router.post('/auth/delete-account', limits.resetPasswordLimiter, validate(schemas.deleteAccount), deletion.deleteAccount);

router.post('/notes', requireLogin, uploadImage, validate(schemas.createNote), notes.createNote);
router.get('/notes', requireLogin, validate(schemas.getNotes, 'query'), notes.getNotes);
router.put('/notes/:id', requireLogin, uploadImage, validate(schemas.updateNote), notes.updateNote);
router.delete('/notes/:id', requireLogin, notes.deleteNote);

router.post('/notes/enhance', requireLogin, limits.aiLimiter, validate(schemas.enhanceNote), actions.enhanceNoteContent);
router.post('/notes/:id/share', requireLogin, actions.shareNote);
router.delete('/notes/:id/share', requireLogin, actions.stopShareNote);
router.get('/notes/:id/pdf', requireLogin, actions.downloadNotePdf);
router.post('/notes/:id/pin', requireLogin, actions.pinNote);
router.delete('/notes/:id/pin', requireLogin, actions.unpinNote);
router.get('/share/:shareToken', actions.getSharedNote);

module.exports = router;