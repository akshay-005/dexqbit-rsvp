const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { upsertRsvp, getRsvpsForEvent } = require('../controllers/rsvpController');

router.post('/:id/rsvp', authMiddleware, upsertRsvp);
router.get('/:id/rsvps', getRsvpsForEvent);

module.exports = router;