const pool = require("../db");

async function getGenres(id) {
  const result = await pool.query(`
    SELECT * 
    FROM genres
    WHERE id_user = ${id}
    `)
  return result;
}

module.exports = {getGenres}