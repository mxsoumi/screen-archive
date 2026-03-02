// Ali Masoumi
const express = require('express');
const db = require('../db/setup');
const router = express.Router();

// Admin dashboard
router.get('/admin', (req, res) => {
  // Only allow admins
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).send('Access denied');
  }

  // Get list of users and how many movies each added
  const userQuery = `
    SELECT users.id, users.username, COUNT(watchlist.id) AS movie_count
    FROM users
    LEFT JOIN watchlist ON users.id = watchlist.user_id
    GROUP BY users.id
  `;

  // Get all watchlist items with usernames
  const movieQuery = `
    SELECT watchlist.id, users.username, watchlist.title
    FROM watchlist
    JOIN users ON watchlist.user_id = users.id
    ORDER BY users.username
  `;

  db.all(userQuery, [], (err, users) => {
    if (err) return res.send('DB Error');

    db.all(movieQuery, [], (err2, movies) => {
      if (err2) return res.send('DB Error');
      res.render('admin', { users, movies, adminId: req.session.user.id });
    });
  });
});

// Delete a user and their watchlist (admin only)
router.post('/admin/delete-user/:id', (req, res) => {
  const id = parseInt(req.params.id);

  if (id === req.session.user.id) return res.send('You cannot delete yourself.');

  db.run('DELETE FROM users WHERE id = ?', [id], () => {
    db.run('DELETE FROM watchlist WHERE user_id = ?', [id], () => {
      res.redirect('/admin');
    });
  });
});

// Delete a single movie from watchlist
router.post('/admin/delete-movie/:id', (req, res) => {
  db.run('DELETE FROM watchlist WHERE id = ?', [req.params.id], () => {
    res.redirect('/admin');
  });
});

module.exports = router;
