const getBooks = require("../database/dbBooks");
const auth = require("./auth");
const express = require("express");
const apiBooks = express();

apiBooks.get("/api/health",
  auth.requireLogin,
  (req, res) => {
    res.json({
      status: "ok",
      message: "Book Diary API radi."
    });
  });

apiBooks.get("/api/books",
  auth.requireLogin,
  async (req, res) => {
    try {
      const books = await getBooks.getBooks(req.session.userId);

      res.json(books);
    } catch (error) {
      console.error("Failed to load books:", error);

      res.status(500).json({
        error: "Failed to load books.",
      });
    }
  });

apiBooks.get("/api/count", auth.requireLogin, async (req, res) => {
  try {
    const books = await getBooks.getBooks(req.session.userId);

    res.json({
      count: books.length
    });
  } catch (error) {
    console.error("Failed to load books:", error);

    res.status(500).json({
      error: "Failed to load books.",
    });
  }
});

apiBooks.get("/api/first", auth.requireLogin, async (req, res) => {
  const books = await getBooks.getBooks(req.session.userId);

  res.json({
    first: books[0]
  });
});

apiBooks.get("/api/Tolkin", auth.requireLogin, async (req, res) => {
  const filter = await getBooks.getBooks(req.session.userId);
  const result = [];

  filter.forEach(book => {
    if (book.author == "J. R. R. Tolkien") {
      result.push(book.title);
    }
  });

  res.json({
    tolkin: result
  });
});

function readBookFields(body = {}) {
  const { title, author, genre, readingStatus } = body;
  if (typeof title !== "string" || !title.trim() || typeof author !== "string" || !author.trim()) {
    return { error: "Enter a title and an author." };
  }
  const values = [title, author, genre ?? "", readingStatus ?? ""];
  const limits = [255, 50, 50, 30];
  if (values.some((value, index) => typeof value !== "string" || [...value.trim()].length > limits[index])) {
    return { error: "Check field lengths: title up to 255 characters, author and genre up to 50, and status up to 30." };
  }
  return { values: [title.trim(), author.trim(), genre?.trim() || null, readingStatus?.trim() || "TO_READ"] };
}

apiBooks.put("/api/addBook", auth.requireLogin, async (req, res) => {
  const book = readBookFields(req.body);
  if (book.error) return res.status(400).json({ error: book.error });
  try {
    const result = await getBooks.add(...book.values, req.session.userId);
    res.json({ addBo: result });
  }
  catch (error) {
    console.error("PUT /api/addBook failed", { code: error.code, message: error.message, column: error.column });
    res.status(500).json({
      error: "Could not add the book. See the server terminal for details."
    })
  }
})

apiBooks.post("/api/edit", auth.requireLogin, async (req, res) => {
  const book = readBookFields(req.body);
  if (book.error) return res.status(400).json({ error: book.error });
  try {
    const result = await getBooks.edit(req.body.id, ...book.values, req.session.userId);
    if (!result.rowCount) return res.status(404).json({ error: "Book not found." });
    res.json({ editB: result });
  }
  catch (error) {
    console.log("Failed to edit book", error)
    res.status(500).json({
      error: "Failed to edit"
    })
  }
})
apiBooks.delete("/api/deleteBook", auth.requireLogin, async (req, res) => {
  try {
    const result = await getBooks.deleteBook(req.body.id, req.session.userId);
    if (!result.rowCount) return res.status(404).json({ error: "Book not found." });
    res.json({ deleted: true });
  }
  catch(error){
    console.log("Failed to delete book", error)
    res.status(500).json({
      error : "Failed to delete"
    })
  }
})

module.exports = apiBooks;
