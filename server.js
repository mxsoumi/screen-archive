// Ali Masoumi
const fetch = require('node-fetch');
const express = require('express');
const session = require('express-session');
const path = require('path');
const handlebars = require('express-handlebars');
const PORT = process.env.PORT || 3000 //allow environment variable to possible set PORT

// Route modules
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const watchlistRoutes = require('./routes/watchlist');
const reviewRoutes = require('./routes/reviews');
const db = require('./db/setup');

const app = express();
const TMDB_API_KEY = process.env.TMDB_API_KEY;
if (!TMDB_API_KEY) {
  console.warn("TMDB_API_KEY is not set. Set it as an environment variable to enable search.");
}

// Middleware setup
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Session setup
app.use(session({
  secret: (process.env.SESSION_SECRET || "watchlist-secret-dev"),
  resave: false,
  saveUninitialized: false
}));

// Handlebars setup with custom helper
const hbs = handlebars.create({
  helpers: {
    eq: (a, b) => a === b
  }
});
app.engine('handlebars', hbs.engine);
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// Register routes
app.use('/', authRoutes);
app.use('/', adminRoutes);
app.use('/', watchlistRoutes);
app.use('/', reviewRoutes);

// Homepage - displays user watchlist
app.get('/', (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const userId = req.session.user.id;
  db.all('SELECT * FROM watchlist WHERE user_id = ?', [userId], (err, watchlist) => {
    if (err) return res.send('Database error');
    res.render('home', { user: req.session.user, watchlist });
  });
});

// Movie search route using TMDB API
app.post('/search', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  if (!TMDB_API_KEY) {
    return res.status(500).send('TMDB_API_KEY is not configured. Set it as an environment variable.');
  }

  const query = req.body.query;

  try {
    const response = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`);
    const data = await response.json();
    const userId = req.session.user.id;

    db.all('SELECT * FROM watchlist WHERE user_id = ?', [userId], (err, watchlist) => {
      if (err) return res.send('Database error');
      res.render('home', { results: data.results.slice(0, 10), watchlist, user: req.session.user });
    });
  } catch (err) {
    res.send('API fetch error');
  }
});

// Add movie to watchlist
app.post('/add', (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const { id, title, poster_path, overview } = req.body;
  const userId = req.session.user.id;

  db.get('SELECT * FROM watchlist WHERE user_id = ? AND movie_id = ?', [userId, id], (err, row) => {
    if (!row) {
      db.run(
        'INSERT INTO watchlist (user_id, movie_id, title, poster, overview) VALUES (?, ?, ?, ?, ?)',
        [userId, id, title, poster_path, overview],
        () => res.redirect('/')
      );
    } else {
      res.redirect('/');
    }
  });
});

// Start the server
app.listen(PORT, err => {
  if(err) console.log(err)
  else {
    console.log(`\n\n\nServer listening on port: ${PORT}`)
    console.log(`To Test:`)
    console.log(`http://localhost:3000`)
  }
})
