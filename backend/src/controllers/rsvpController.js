const pool = require('../config/db');

// POST /api/events/:id/rsvp - create or update RSVP (protected)
exports.upsertRsvp = async (req, res) => {
  const { id: event_id } = req.params;
  const { status } = req.body;
  const user_id = req.user.id;

  const validStatuses = ['going', 'maybe', 'declined'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'status must be one of: going, maybe, declined' });
  }

  try {
    // confirm event exists first
    const [events] = await pool.query('SELECT id FROM events WHERE id = ?', [event_id]);
    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // upsert: insert new RSVP, or update status if one already exists for this user+event
    await pool.query(
      `INSERT INTO rsvps (event_id, user_id, status) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE status = VALUES(status), updated_at = CURRENT_TIMESTAMP`,
      [event_id, user_id, status]
    );

    res.json({ message: 'RSVP recorded', event_id, user_id, status });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// GET /api/events/:id/rsvps - see who's attending (public, already included in getEventById actually)
exports.getRsvpsForEvent = async (req, res) => {
  const { id: event_id } = req.params;

  try {
    const [rsvps] = await pool.query(
      `SELECT r.status, u.id AS user_id, u.name 
       FROM rsvps r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.event_id = ?`,
      [event_id]
    );
    res.json(rsvps);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};