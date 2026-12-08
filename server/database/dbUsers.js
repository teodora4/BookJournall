const pool = require("../db");

async function getUsers() {
    const result = await pool.query(`
            SELECT id, username
            FROM users
            ORDER BY id ASC
    `);
    return result.rows;
}
async function deleteUser(id){
    const result = await pool.query(`
        DELETE FROM users 
        WHERE id = $1
        `, [id])
    return result;
}
async function addNewUser(name, password) {
    const result = await pool.query(`
        INSERT INTO users(username, password)
        VALUES ($1, $2)
        `, [name, password])
    return result;
}
module.exports = { getUsers, deleteUser, addNewUser }
