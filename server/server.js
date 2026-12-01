const path = require("node:path");
const jsonServer = require("json-server");

const dataFile = process.env.DB_FILE || path.join(__dirname, "db.json");
const port = Number(process.env.PORT) || 3000;
const app = jsonServer.create();
const router = jsonServer.router(dataFile);
const middlewares = jsonServer.defaults();

app.use(middlewares);

app.use(jsonServer.bodyParser);

// Registered before the createdAt middleware below, so it never touches this route.
app.post("/items/:id/done", (req, res) => {
    const item = router.db.get("items").find({ id: Number(req.params.id) });
    if (!item.value()) {
        res.status(404).json({});
        return;
    }
    item.assign({ isDone: true, finishedAt: Date.now() }).write();
    res.json(item.value());
});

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
