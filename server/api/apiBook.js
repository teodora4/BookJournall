const { getBookById, editReview, editRating } = require("../database/dbBooks");
const auth = require("./auth");
const express = require("express");
const apiBook = express();

apiBook.get('/api/book/:id',
    auth.requireLogin,
    async (req, res) => {
        
        try {
            const id = req.params.id;
            const result = await getBookById(id, req.session.userId);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: "Book not found" });
            }

            res.json(result.rows[0]);

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: "Failed to load the book." });
        }
    }
);

apiBook.put('/api/bookReview/:id/review', auth.requireLogin, async (req, res) => {
    try {
        const id = req.params.id;
        const review = req.body.review;

        const result = await editReview(id, review, req.session.userId);
        if (!result.rowCount) return res.status(404).json({ error: "Book not found." });

        res.json({ message: "Review updated successfully" });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to edit" });
    }
});

apiBook.put('/api/bookRating/:id/rating', auth.requireLogin, async (req, res) => {
    try {
        const id = req.params.id;
        const rating = req.body.rating;

        const result = await editRating(id, rating, req.session.userId);
        if (!result.rowCount) return res.status(404).json({ error: "Book not found." });

        res.json({ message: "Rating updated successfully" });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to edit" });
    }
});

module.exports = apiBook;
