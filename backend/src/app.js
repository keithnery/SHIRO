const express = require("express");
const productsRoutes = require("./routes/products.routes");
const authRoutes = require("./routes/auth.routes");
const storeRoutes = require("./routes/store.routes");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use("/products", productsRoutes);
app.use("/auth", authRoutes);
app.use("/store", storeRoutes);

app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "invalid JSON body" });
    }
    console.error(err);
    res.status(500).json({ error: "internal server error" });
});

module.exports = app;