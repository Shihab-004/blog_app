const express = require('express');
const router = express.Router();
const multer = require('multer');
const Post = require('../models/Post');

// multer setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Middleware
function isAuth(req, res, next) {
    if (req.session.userId) return next();
    res.redirect('/login');
}

// New Post
// New Post
router.get('/new', isAuth, (req, res) => {
    res.render('create', { userId: req.session.userId });
});

// router.get('/new', isAuth, (req, res) => res.render('create'));
router.post('/', isAuth, upload.single('image'), async (req, res) => {
    await Post.create({
        title: req.body.title,
        content: req.body.content,
        image: req.file.filename,
        author: req.session.userId
    });
    res.redirect('/');
});

// View Single Post
router.get('/:id', async (req, res) => {
    const post = await Post.findById(req.params.id).populate('author');
    const Comment = require('../models/Comment');
    const comments = await Comment.find({ post: post._id }).populate('author');
    res.render('post', { post, comments, userId: req.session.userId });
});

// Edit Post
router.get('/:id/edit', isAuth, async (req, res) => {
    const post = await Post.findById(req.params.id);
    res.render('edit', { post });
});
router.put('/:id', isAuth, async (req, res) => {
    await Post.findByIdAndUpdate(req.params.id, { title: req.body.title, content: req.body.content });
    res.redirect('/');
});

// Delete Post
router.delete('/:id', isAuth, async (req, res) => {
    await Post.findByIdAndDelete(req.params.id);
    res.redirect('/');
});

module.exports = router;
