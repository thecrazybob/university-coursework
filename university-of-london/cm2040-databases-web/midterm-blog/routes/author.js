const express = require("express");
const router = express.Router();
const { requireAuth, checkPassword } = require('../middlewares/auth');

/**
 * @desc Login page
 */
router.get("/login", (req, res) => {
    res.render("author/login");
});

/**
 * @desc Login form submission route
 */
router.post("/login", (req, res) => {
    const { password } = req.body;
    if (checkPassword(password)) {
        req.session.isAuthenticated = true;
        res.redirect("/author");
    } else {
        res.render("author/login", { error: "Invalid password" });
    }
});

/**
 * @desc Logout route
 */
router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});

// Protect all author routes
router.use(requireAuth);

/**
 * @desc Display the author home page
 */
router.get("/", (req, res, next) => {
    // Query to get published articles
    const publishedQuery = `
        SELECT articles.*,
               COUNT(DISTINCT reads.read_id) as read_count,
               COUNT(DISTINCT likes.like_id) as like_count
        FROM articles
        LEFT JOIN reads ON articles.article_id = reads.article_id
        LEFT JOIN likes ON articles.article_id = likes.article_id
        WHERE articles.is_published = 1
        GROUP BY articles.article_id
        ORDER BY articles.publish_date DESC
    `;

    // Query to get draft articles
    const draftQuery = `
        SELECT * FROM articles
        WHERE is_published = 0
        ORDER BY created_at DESC
    `;

    // Query to get blog settings
    const settingsQuery = `SELECT * FROM blog_settings LIMIT 1`;

    // Execute queries
    global.db.all(publishedQuery, (err, publishedArticles) => {
        if (err) return next(err);
        global.db.all(draftQuery, (err, draftArticles) => {
            if (err) return next(err);
            global.db.get(settingsQuery, (err, settings) => {
                if (err) return next(err);
                res.render("author/home", {
                    publishedArticles,
                    draftArticles,
                    blogTitle: settings.blog_title,
                    authorName: settings.author_name
                });
            });
        });
    });
});

/**
 * @desc Display the author settings page
 */
router.get("/settings", (req, res, next) => {
    const query = "SELECT * FROM blog_settings LIMIT 1";

    global.db.get(query, (err, settings) => {
        if (err) return next(err);
        res.render("author/settings", { settings });
    });
});

/**
 * @desc Update the blog settings
 */
router.post("/settings", (req, res, next) => {
    const { blog_title, author_name } = req.body;

    // Simple server-side validation
    if (!blog_title || !author_name) {
        return res.render("author/settings", {
            settings: { blog_title, author_name },
            error: "Both blog title and author name are required."
        });
    }

    const query = `
        UPDATE blog_settings
        SET blog_title = ?, author_name = ?
        WHERE setting_id = 1
    `;

    global.db.run(query, [blog_title, author_name], function(err) {
        if (err) return next(err);
        res.redirect("/author");
    });
});

/**
 * @desc Display the edit article page
 */
router.get("/edit/:id", (req, res, next) => {
    const query = "SELECT * FROM articles WHERE article_id = ?";

    global.db.get(query, [req.params.id], (err, article) => {
        if (err) return next(err);
        if (!article) return res.status(404).send("Article not found");
        res.render("author/edit-article", { article });
    });
});

/**
 * @desc Update the article
 */
router.post("/edit/:id", (req, res, next) => {
    const { title, content } = req.body;
    const articleId = req.params.id;

    // Simple server-side validation
    if (!title || !content) {
        return res.render("author/edit-article", {
            article: { article_id: articleId, title, content },
            error: "Both title and content are required."
        });
    }

    const query = `
        UPDATE articles
        SET title = ?, content = ?, last_modified = CURRENT_TIMESTAMP
        WHERE article_id = ?
    `;

    global.db.run(query, [title, content, articleId], function(err) {
        if (err) return next(err);
        res.redirect("/author");
    });
});

/**
 * @desc Create a new draft article
 */
router.post("/create-draft", (req, res, next) => {
    const query = `
        INSERT INTO articles (title, content, created_at, last_modified, is_published)
        VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0)
    `;

    global.db.run(query, ['New Draft', ''], function(err) {
        if (err) return next(err);
        res.redirect(`/author/edit/${this.lastID}`);
    });
});

/**
 * @desc Publish a draft article
 */
router.post("/publish/:id", (req, res, next) => {
    const query = `
        UPDATE articles
        SET is_published = 1, publish_date = CURRENT_TIMESTAMP
        WHERE article_id = ?
    `;

    global.db.run(query, [req.params.id], function(err) {
        if (err) return next(err);
        res.redirect("/author");
    });
});

/**
 * @desc Delete an article
 */
router.post("/delete-article/:id", (req, res, next) => {
    const query = "DELETE FROM articles WHERE article_id = ?";

    global.db.run(query, [req.params.id], function(err) {
        if (err) return next(err);
        res.redirect("/author");
    });
});

// Export the router
module.exports = router;
