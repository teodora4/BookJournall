const { getAuthors } = require("../database/dbAuthors");
const auth = require("./auth");
const express = require("express");
const apiAuthors = express();


apiAuthors.get('/api/authors', 
    auth.requireLogin,
    async (req, res) => {
    try {
        const result = await getAuthors(req.session.userId);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = apiAuthors;
