const pool = require("../db");

async function getBooks(userId) {
  const result = await pool.query(`
    SELECT id, title, author, genre, reading_status AS "readingStatus", rating, review, user_id
    FROM books
    WHERE user_id = $1
    ORDER BY id DESC
  `, [userId]);
  return result.rows;
}

async function updateBookAndLists(userId, update) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Serialize changes to a user's catalogue, including author and genre cleanup.
    await client.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [userId]);
    const result = await update(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function ensureAuthorAndGenre(client, author, genre, userId) {
  await client.query(`
    INSERT INTO authors (name, id_user)
    SELECT $1::varchar, $2::integer WHERE NOT EXISTS (
      SELECT 1 FROM authors WHERE name = $1 AND id_user = $2
    )
  `, [author, userId]);
  if (genre) {
    await client.query(`
      INSERT INTO genres (genre, id_user)
      SELECT $1::varchar, $2::integer WHERE NOT EXISTS (
        SELECT 1 FROM genres WHERE genre = $1 AND id_user = $2
      )
    `, [genre, userId]);
  }
}

async function cleanUpAuthorAndGenre(client, { author, genre, user_id: userId }) {
  await client.query(`
    DELETE FROM authors a WHERE a.name = $1 AND a.id_user = $2
    AND NOT EXISTS (
      SELECT 1 FROM books b WHERE b.id_author = a.idauthor
        OR (b.author = a.name AND b.user_id = a.id_user)
    )
  `, [author, userId]);
  await client.query(`
    DELETE FROM genres g WHERE g.genre = $1 AND g.id_user = $2
    AND NOT EXISTS (
      SELECT 1 FROM books b WHERE b.genre = g.genre AND b.user_id = g.id_user
    )
  `, [genre, userId]);
}

async function add(title, author, genre, readingStatus, userId) {
  return updateBookAndLists(userId, async (client) => {
    await ensureAuthorAndGenre(client, author, genre, userId);
    return client.query(`
      INSERT INTO books (title, author, genre, reading_status, user_id)
      VALUES ($1, $2, $3, $4, $5)
    `, [title, author, genre, readingStatus, userId]);
  });
}

async function getBookById(id, userId) {
  return pool.query(`
    SELECT id, title, author, genre, reading_status AS "readingStatus", rating, review, user_id, id_author
    FROM books WHERE id = $1 AND user_id = $2
  `, [id, userId]);
}

async function deleteBook(id, userId) {
  return updateBookAndLists(userId, async (client) => {
    const result = await client.query(`
      DELETE FROM books WHERE id = $1 AND user_id = $2
      RETURNING author, genre, user_id
    `, [id, userId]);
    if (result.rowCount) await cleanUpAuthorAndGenre(client, result.rows[0]);
    return result;
  });
}

async function edit(id, title, author, genre, readingStatus, userId) {
  return updateBookAndLists(userId, async (client) => {
    const previous = await client.query(`
      SELECT author, genre, user_id FROM books WHERE id = $1 AND user_id = $2
    `, [id, userId]);
    if (!previous.rowCount) return previous;

    await ensureAuthorAndGenre(client, author, genre, userId);
    const result = await client.query(`
      UPDATE books
      SET title = $1, author = $2, genre = $3, reading_status = $4,
          id_author = CASE WHEN author = $2::varchar THEN id_author END
      WHERE id = $5 AND user_id = $6
    `, [title, author, genre, readingStatus, id, userId]);
    await cleanUpAuthorAndGenre(client, previous.rows[0]);
    return result;
  });
}

async function editRating(id, rating, userId) {
  return pool.query("UPDATE books SET rating = $1 WHERE id = $2 AND user_id = $3", [rating, id, userId]);
}

async function editReview(id, review, userId) {
  return pool.query("UPDATE books SET review = $1 WHERE id = $2 AND user_id = $3", [review, id, userId]);
}

module.exports = { getBooks, add, edit, deleteBook, getBookById, editReview, editRating };
