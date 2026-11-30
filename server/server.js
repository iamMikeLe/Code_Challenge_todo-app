const path = require("node:path");
const jsonServer = require("json-server");

const dataFile = process.env.DB_FILE || path.join(__dirname, "db.json");
const port = Number(process.env.PORT) || 3000;
const app = jsonServer.create();
const router = jsonServer.router(dataFile);
const middlewares = jsonServer.defaults();

app.use(middlewares);

app.use(jsonServer.bodyParser);
app.use((req, res, next) => {
    if (req.method === "POST") {
        req.body.createdAt = Date.now();
    }
    next();
});

// Use default router
app.use(router);

if (require.main === module) {
    app.listen(port, () => {
        console.log(`JSON Server is running on port ${port}`);
    });
}

module.exports = { app };
