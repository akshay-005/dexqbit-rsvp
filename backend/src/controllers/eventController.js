const pool = require('../config/db');

// GET /api/events - browse all events
exports.getAllEvents = async (req, res) => {
  try {
    const [events] = await pool.query(
      `SELECT e.*, u.name AS creator_name 
       FROM events e 
       JOIN users u ON e.created_by = u.id 
       ORDER BY e.event_time ASC`
    );
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// GET /api/events/:id - view one event + who's attending
exports.getEventById = async (req, res) => {
  const { id } = req.params;
  try {
    const [events] = await pool.query(
      `SELECT e.*, u.name AS creator_name 
       FROM events e 
       JOIN users u ON e.created_by = u.id 
       WHERE e.id = ?`,
      [id]
    );

    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const [rsvps] = await pool.query(
      `SELECT r.status, u.id AS user_id, u.name 
       FROM rsvps r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.event_id = ?`,
      [id]
    );

    res.json({ ...events[0], rsvps });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// POST /api/events - create event (protected)
exports.createEvent = async (req, res) => {
  const { title, description, location, event_time } = req.body;
  const created_by = req.user.id; // from authMiddleware, NOT from req.body — important

  if (!title || !location || !event_time) {
    return res.status(400).json({ error: 'title, location, and event_time are required' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO events (title, description, location, event_time, created_by) 
       VALUES (?, ?, ?, ?, ?)`,
      [title, description || null, location, event_time, created_by]
    );
    res.status(201).json({ id: result.insertId, title, description, location, event_time, created_by });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// PUT /api/events/:id - update (protected + ownership check)
exports.updateEvent = async (req, res) => {
  const { id } = req.params;
  const { title, description, location, event_time } = req.body;

  try {
    const [events] = await pool.query('SELECT created_by FROM events WHERE id = ?', [id]);

    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (events[0].created_by !== req.user.id) {
      return res.status(403).json({ error: 'You do not have permission to edit this event' });
    }

    await pool.query(
      `UPDATE events SET title = ?, description = ?, location = ?, event_time = ? WHERE id = ?`,
      [title, description, location, event_time, id]
    );
    res.json({ message: 'Event updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// DELETE /api/events/:id - delete (protected + ownership check)
exports.deleteEvent = async (req, res) => {
  const { id } = req.params;

  try {
    const [events] = await pool.query('SELECT created_by FROM events WHERE id = ?', [id]);

    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (events[0].created_by !== req.user.id) {
      return res.status(403).json({ error: 'You do not have permission to delete this event' });
    }

    await pool.query('DELETE FROM events WHERE id = ?', [id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};