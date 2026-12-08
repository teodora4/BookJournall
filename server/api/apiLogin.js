const dbLogin = require("../database/dbLogin");
const express = require("express");

const apilogin = express();

apilogin.post("/api/login",  async (req, res)=> {
    try {
        const user = req.body.username;
        const pass = req.body.password;
        const result = await dbLogin.login(user, pass);
        if (result.length === 0){
            return res.status(401).json({error: "Unauthorized"});
        }
        else {
            req.session.userId = result[0].id;
            res.status(200).json({success: "Bravo"});
        }

    }
    catch(error){
        console.error("Failed to login", error);
        res.status(401).json({
            error: "Failed to login"
        })
    }
});

module.exports = apilogin;
