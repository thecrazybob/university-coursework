const bcrypt = require('bcrypt');

function requireAuth(req, res, next) {
    if (req.session.isAuthenticated) {
        next();
    } else {
        res.redirect('/author/login');
    }
}

function checkPassword(password) {
    return bcrypt.compareSync(password, process.env.AUTHOR_PASSWORD);
}

module.exports = { requireAuth, checkPassword };
