const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const path = require('path');
require('dotenv').config();

const app = express();

// ====== DB Connection ======
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// ====== Middleware ======
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Method Override for PUT/DELETE
app.use(methodOverride('_method'));

// Session
app.use(session({
    secret: "secretKey",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI })
}));

// ====== Routes ======
app.use('/', require('./routes/auth'));      // register & login
app.use('/posts', require('./routes/post')); // post CRUD
app.use('/comments', require('./routes/comment')); // comment routes

// ====== Home Redirect ======
app.get('/', async (req, res) => {
    const Post = require('./models/Post');
    const posts = await Post.find().populate('author').sort({ createdAt: -1 });
    res.render('index', { posts: posts, userId: req.session.userId });
});

// ====== Start Server ======
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
