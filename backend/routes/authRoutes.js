const express = require('express');
const { register, login } = require('../controllers/authController');

const router = express.Router();

// Public authentication endpoints under /api/v1/auth.
router.post('/register', register);
router.post('/login', login);

module.exports = router;
