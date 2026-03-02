// Ali Masoumi
const express = require('express');
const db = require('../db/setup');
const router = express.Router();

// Add to watchlist
router.post('/watchlist/add', (req, res) => {
  if (!req.session.user) return res.redirect('/login'); // must be logged in
  const { id, title, poster_path, overview } = req.body;
  const userId = req.session.user.id;

  const sql = 'INSERT INTO watchlist (id, user_id, title, poster, overview) VALUES (?, ?, ?, ?, ?)';
  db.run(sql, [id, userId, title, poster_path, overview], (err) => {
    if (err) console.error(err);
    res.redirect('/');
  });
});

// Delete from watchlist
router.post('/watchlist/delete/:id', (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  const movieId = req.params.id;
  const userId = req.session.user.id;

  db.run('DELETE FROM watchlist WHERE id = ? AND user_id = ?', [movieId, userId], (err) => {
    if (err) console.error('Failed to delete movie:', err.message);
    res.redirect('/');
  });
});

module.exports = router;