function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            error: "You are not logged in!"
        });
    }
    next();
}

function requirePageLogin(req, res, next) {
    if (!req.session.userId) {
        return res.redirect("/login");
    }
    next();
}

function alreadyLoggedIn(req, res, next) {
    if (req.session.userId) {
        return res.redirect("/dashboard");
    }
    next();
}

module.exports = { requireLogin, requirePageLogin, alreadyLoggedIn };
