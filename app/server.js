const express = require("express");
const mysql = require("mysql2/promise");
const { createClient } = require("redis");

const app = express();

const mysqlPool = mysql.createPool({
    host: "mysql",
    user: "root",
    password: "secret",
    database: "appdb",
    waitForConnections: true,
    connectionLimit: 10
});

const redisClient = createClient({
    url: "redis://redis:6379"
});

redisClient.on("error", err => {
    console.error("Redis Error:", err);
});

async function start() {
    await redisClient.connect();

    app.get("/", async (req, res) => {
        const [rows] = await mysqlPool.query("SELECT NOW() AS mysql_time");

        await redisClient.set("last_request", new Date().toISOString());

        res.json({
            application: "Node.js",
            mysql: rows[0],
            redis: "connected"
        });
    });

    app.listen(3000, () => {
        console.log("Application running on port 3000");
    });
}

start().catch(err => {
    console.error("Application startup failed:", err);
    process.exit(1);
});
