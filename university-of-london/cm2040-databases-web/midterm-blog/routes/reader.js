const express = require("express");
const router = express.Router();

/**
 * @desc Display the reader home page
 */
router.get("/", (req, res, next) => {
    const query = `
        SELECT articles.*, blog_settings.blog_title, blog_settings.author_name,
            COUNT(DISTINCT reads.read_id) as read_count,
            COUNT(DISTINCT likes.like_id) as like_count
        FROM articles
        JOIN blog_settings
        LEFT JOIN reads ON articles.article_id = reads.article_id
        LEFT JOIN likes ON articles.article_id = likes.article_id
        WHERE articles.is_published = 1
        GROUP BY articles.article_id
        ORDER BY articles.publish_date DESC
    `;

    global.db.all(query, (err, articles) => {
        if (err) return next(err);
        res.render("reader/home", { articles });
    });
});

/**
 * @desc Display a single article
 */
router.get("/article/:id", (req, res, next) => {
    const articleQuery = `
        SELECT articles.*, blog_settings.blog_title, blog_settings.author_name,
            COUNT(DISTINCT reads.read_id) as read_count,
            COUNT(DISTINCT likes.like_id) as like_count
        FROM articles
        JOIN blog_settings
        LEFT JOIN reads ON articles.article_id = reads.article_id
        LEFT JOIN likes ON articles.article_id = likes.article_id
        WHERE articles.article_id = ? AND articles.is_published = 1
        GROUP BY articles.article_id
    `;

    const commentsQuery = `
        SELECT * FROM comments
        WHERE article_id = ?
        ORDER BY created_at DESC
    `;

    // increment the read count if not ?liked=true
    const readQuery = `INSERT INTO reads (article_id, read_date) VALUES (?, CURRENT_TIMESTAMP)`;

    global.db.get(articleQuery, [req.params.id], (err, article) => {
        if (err) return next(err);

        if (!req.query.liked) {
            global.db.run(readQuery, [req.params.id], function(err) {
                if (err) return next(err);
            });
        }

        global.db.all(commentsQuery, [req.params.id], (err, comments) => {
            if (err) return next(err);
            res.render("reader/article", { article, comments });
        });
    });
});

/**
 * @desc Add a new comment to an article
 */
router.post("/article/:id/comment", (req, res, next) => {
    const { commenter_name, comment_text } = req.body;
    const articleId = req.params.id;

    const query = `
        INSERT INTO comments (article_id, commenter_name, comment_text, created_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `;

    global.db.run(query, [articleId, commenter_name, comment_text], function(err) {
        if (err) return next(err);
        res.redirect(`/reader/article/${articleId}`);
    });
});

/**
 * @desc Like an article
 */
router.post("/article/:id/like", (req, res, next) => {
    const articleId = req.params.id;
    const query = `INSERT INTO likes (article_id, like_date) VALUES (?, CURRENT_TIMESTAMP)`;

    global.db.run(query, [articleId], function(err) {
        if (err) return next(err);
        res.redirect(`/reader/article/${articleId}?liked=true`);
    });
});

module.exports = router;
