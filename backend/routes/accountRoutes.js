const express = require('express');
const router = express.Router();
const { getBalance, getStatement, transfer, getUsers } = require('../controllers/accountController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/balance', protect, getBalance);
router.get('/statement', protect, getStatement);
router.post('/transfer', protect, transfer);
// Fetching users for the dropdown to send money to
router.get('/users', protect, getUsers);

module.exports = router;
