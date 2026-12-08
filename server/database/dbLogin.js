const pool = require("../db");

async function login(username, password) {
    const result = await pool.query(`
        SELECT * FROM users
        WHERE username = $1 AND password = $2
    `, [username, password]);
    return result.rows;
}
module.exports = {login}
