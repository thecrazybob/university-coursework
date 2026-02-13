
-- This makes sure that foreign_key constraints are observed and that errors will be thrown for violations
PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

-- Create your tables with SQL commands here (watch out for slight syntactical differences with SQLite vs MySQL)

CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_accounts (
    email_account_id INTEGER PRIMARY KEY AUTOINCREMENT,
    email_address TEXT NOT NULL,
    user_id  INT, --the user that the email account belongs to
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- My SQL schema queries start here --
CREATE TABLE IF NOT EXISTS articles (
    article_id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_modified DATETIME DEFAULT CURRENT_TIMESTAMP,
    publish_date DATETIME,
    is_published BOOLEAN DEFAULT 0,
    read_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS blog_settings (
    setting_id INTEGER PRIMARY KEY AUTOINCREMENT,
    blog_title TEXT NOT NULL,
    author_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reads (
    read_id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER,
    read_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(article_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS likes (
    like_id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER,
    like_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(article_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS articles (
    article_id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_modified DATETIME DEFAULT CURRENT_TIMESTAMP,
    publish_date DATETIME,
    is_published BOOLEAN DEFAULT 0,
    read_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS blog_settings (
    setting_id INTEGER PRIMARY KEY AUTOINCREMENT,
    blog_title TEXT NOT NULL,
    author_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reads (
    read_id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER,
    read_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(article_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS likes (
    like_id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER,
    like_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(article_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comments (
    comment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER,
    commenter_name TEXT NOT NULL,
    comment_text TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(article_id) ON DELETE CASCADE
);

-- Insert default data (if necessary here)

-- Set up three users
INSERT INTO users ('user_name') VALUES ('Simon Star');
INSERT INTO users ('user_name') VALUES ('Dianne Dean');
INSERT INTO users ('user_name') VALUES ('Harry Hilbert');

-- Give Simon two email addresses and Diane one, but Harry has none
INSERT INTO email_accounts ('email_address', 'user_id') VALUES ('simon@gmail.com', 1);
INSERT INTO email_accounts ('email_address', 'user_id') VALUES ('simon@hotmail.com', 1);
INSERT INTO email_accounts ('email_address', 'user_id') VALUES ('dianne@yahoo.co.uk', 2);

-- Default blog settings
INSERT OR IGNORE INTO blog_settings (setting_id, blog_title, author_name) VALUES (1, 'Personal Blog', 'Simon Star');

-- Insert sample published articles
INSERT INTO articles (title, content, created_at, last_modified, publish_date, is_published)
VALUES
('First Blog Post', 'This is the content of my first blog post.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1),
('Second Blog Post', 'This is the content of my second blog post.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1),
('Third Blog Post', 'This is the content of my third blog post.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1);

-- Insert sample draft articles
INSERT INTO articles (title, content, created_at, last_modified, is_published)
VALUES
('Draft Post 1', 'This is a draft post that is not yet published.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0),
('Draft Post 2', 'This is another draft post waiting to be published.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0);

-- Add some sample reads and likes
INSERT INTO reads (article_id, read_date)
SELECT article_id, CURRENT_TIMESTAMP
FROM articles
WHERE is_published = 1;

INSERT INTO likes (article_id, like_date)
SELECT article_id, CURRENT_TIMESTAMP
FROM articles
WHERE is_published = 1;

COMMIT;
