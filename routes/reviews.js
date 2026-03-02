// Ali Masoumi
const express = require('express');
const db = require('../db/setup');
const router = express.Router();

// Submit a review
router.post('/watchlist/review', (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  const { movie_id, review } = req.body;
  const userId = req.session.user.id;

  if (!review || !movie_id) return res.redirect('/');

  db.run(
    'INSERT INTO reviews (user_id, movie_id, review) VALUES (?, ?, ?)',
    [userId, movie_id, review],
    (err) => {
      if (err) console.error('Insert review error:', err);
      res.redirect('/');
    }
  );
});

// View all reviews
router.get('/reviews', (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  db.all(`
    SELECT r.review, r.movie_id, u.username, 
           (SELECT w.title 
            FROM watchlist w 
            WHERE w.movie_id = r.movie_id AND w.user_id = r.user_id 
            LIMIT 1) as title
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    ORDER BY r.id DESC
  `, [], (err, reviews) => {
    if (err) return res.send('DB error');
    res.render('reviews', { reviews, user: req.session.user });
  });
});

module.exports = router;