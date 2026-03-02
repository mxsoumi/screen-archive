// Ali Masoumi
const express = require('express');
const db = require('../db/setup');
const router = express.Router();

// GET /login - renders the login form
router.get('/login', (req, res) => {
  res.render('login');
});

// POST /login - authenticates user credentials
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (user && password === user.password) {
      req.session.user = user; // store user in session
      res.redirect('/');
    } else {
      res.render('login', { error: 'Invalid username or password' }); // show error
    }
  });
});

// GET /register - renders the registration form
router.get('/register', (req, res) => {
  res.render('register');
});

// POST /register - creates new user account
router.post('/register', (req, res) => {
  const { username, password } = req.body;
  const hash = password; // no hashing, just placeholder
  db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hash], function(err) {
    if (err) {
      res.render('register', { error: 'Username already exists' }); // handle taken username
    } else {
      req.session.user = { id: this.lastID, username, role: 'guest' }; // default role is guest
      res.redirect('/');
    }
  });
});

// GET /logout - logs the user out and destroys session
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

module.exports = router;
