/**
* index.js
* This is your main app entry point
*/

require('dotenv').config();

// Set up express, bodyparser and EJS
const express = require('express');
const app = express();
const port = 3000;
const session = require('express-session');
var bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs'); // set the app to use ejs for rendering
app.use(express.static(__dirname + '/public')); // set location of static files

// Set up SQLite
// Items in the global namespace are accessible throught out the node application
const sqlite3 = require('sqlite3').verbose();
global.db = new sqlite3.Database('./database.db',function(err){
    if(err){
        console.error(err);
        process.exit(1); // bail out we can't connect to the DB
    } else {
        console.log("Database connected");
        global.db.run("PRAGMA foreign_keys=ON"); // tell SQLite to pay attention to foreign key constraints
    }
});

// Setup session
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}));

// Handle requests to the home page
app.get('/', (req, res, next) => {
    const query = "SELECT blog_title, author_name FROM blog_settings LIMIT 1";

    global.db.get(query, (err, settings) => {
        if (err) return next(err);
        res.render('home', { settings });
    });
});

// Add all the route handlers in usersRoutes to the app under the path /users
const usersRoutes = require('./routes/users');
app.use('/users', usersRoutes);

// Author routes
const authorRoutes = require('./routes/author');
app.use('/author', authorRoutes);

// Reader routes
const readerRoutes = require('./routes/reader');
app.use('/reader', readerRoutes);

// Make the web application listen for HTTP requests
app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
