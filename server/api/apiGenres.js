const { getGenres } = require("../database/dbGenres");
const auth = require("./auth");
const express = require("express");
const apiGenres = express();


apiGenres.get('/api/genres', 
    auth.requireLogin,
    async (req, res) => {
    try {
        const result = await getGenres(req.session.userId);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = apiGenres;
