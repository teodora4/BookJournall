const dbUsers = require("../database/dbUsers");
const express = require("express");
const auth = require("./auth");
const apiUsers = express();

apiUsers.get("/api/users", auth.requireLogin, async (req, res) => {
    try {
        const users = await dbUsers.getUsers();

        const result = [];

        users.forEach(user => {
            result.push(`${user.username}(${user.id})`);
        });

        res.json({ users: result });

    } catch (error) {
        console.error("Failed to load users: ", error);

        res.status(500).json({
            error: "Failed to load users",
        });
    }
});


apiUsers.delete("/api/deleteUser", auth.requireLogin, async (req, res) => {
    try {
        const result = await dbUsers.deleteUser(req.body.id);
        res.json({ deleteUser: result })
    }
    catch (error) {
        console.error("Failed to delete user", error);
        res.status(500).json({
            error: "Failed to delete user"
        })
    }
})

apiUsers.put("/api/addNewUser", auth.requireLogin, async (req, res) => {
    try{
        const result = await dbUsers.addNewUser(req.body.name, req.body.password);
        res.json({ addUser: result})
    }
    catch(error){
        console.error("Failed to register new user", error);
        res.status(500).json({
            error: "Failed to register new user"
        })

    }
    
})

module.exports = apiUsers;