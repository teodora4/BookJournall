const express = require("express");
const path = require("path");
const session = require("express-session");
const apiBooks = require("./server/api/apiBooks");
const apiBook = require("./server/api/apiBook");
const apiUsers = require("./server/api/apiUsers");
const apiLogin = require("./server/api/apiLogin");
const auth = require("./server/api/auth");
const apiAuthors = require("./server/api/apiAuthors");
const apiGenres = require("./server/api/apiGenres");
const app = express();
const port = Number(process.env.PORT ?? 3000);

// Mora pre API ruta da bi POST/PATCH mogli da čitaju req.body.
app.use(express.json());

//Sessions
app.use(session({
  secret: "232or1hkfhiuhek12kueh12k12ui3h12k3j1k2h312h3u12uku",
  resave: false,
  saveUninitialized: false
}));

// Priključuje sve postojeće endpoint-e iz apiBooks.js.
app.use(apiBooks);
app.use(apiUsers);
app.use(apiLogin);
app.use(apiAuthors);
app.use(apiGenres);
app.use(apiBook);

/* Enabling unrestricted access to public folder */
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => res.redirect("/login"));

app.get("/login", auth.alreadyLoggedIn, (req, res) => {
  res.sendFile(path.join(__dirname, "protected", "login.html"));
});

app.get("/dashboard", auth.requirePageLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "protected", "dashboard.html"));
});

app.get("/books", auth.requirePageLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "protected", "books.html"));
});

app.get("/book", auth.requirePageLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "protected", "book.html"));
});

app.get("/authors", auth.requirePageLogin, (req, res) => {
    res.sendFile(path.join(__dirname, "protected", "authors.html"));
});

app.get("/genres", auth.requirePageLogin, (req, res) => {
    res.sendFile(path.join(__dirname, "protected", "genres.html"));
});
app.get("/sidebar.html", auth.requireLogin, (req, res) => {
    res.sendFile(path.join(__dirname, "protected", "sidebar.html"));
});

/* Javascript files */
app.get("/js/app.js", auth.requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "protected/js", "app.js"));
});
app.get("/js/sidebar.js", auth.requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "protected/js", "sidebar.js"));
});

app.listen(port, (error) => {
  if (error) {
    console.error(`Server nije pokrenut: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Server radi na http://localhost:${port}`);
});
