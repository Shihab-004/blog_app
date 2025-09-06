const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');

function isAuth(req, res, next) {
    if (req.session.userId) return next();
    res.redirect('/login');
}

router.post('/:postId', isAuth, async (req, res) => {
    await Comment.create({
        text: req.body.text,
        author: req.session.userId,
        post: req.params.postId
    });
    res.redirect('/posts/' + req.params.postId);
});

module.exports = router;
