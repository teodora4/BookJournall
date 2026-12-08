const pool = require("../db");

async function getAuthors(id) {
  const result = await pool.query(`
    SELECT * 
    FROM authors
    WHERE id_user = ${id}; 

    `)
  return result;
}

module.exports = {getAuthors}