const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Middleware
function isAuth(req, res, next) {
    if (req.session.userId) return next();
    res.redirect('/login');
}

// Register
router.get('/register', (req, res) => res.render('register'));
router.post('/register', async (req, res) => {
    await User.create(req.body);
    res.redirect('/login'); // Redirect to login after registration **
});

// Login
router.get('/login', (req, res) => res.render('login'));
router.post('/login', async (req, res) => {
    const user = await User.findOne({ username: req.body.username });
    if (user && await user.comparePassword(req.body.password)) {
        req.session.userId = user._id;
        res.redirect('/');
    } else {
        res.send("Invalid credentials");
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// Home page (show posts)
router.get('/', async (req, res) => {
    const Post = require('../models/Post');
    const posts = await Post.find().populate('author');
    res.render('index', { posts, userId: req.session.userId });
});

module.exports = router;
