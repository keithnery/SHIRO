const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");
const controller = require("../controllers/store.controller");

const router = express.Router();

router.use(requireAuth);

router.post("/", controller.createStore);

router.get("/", controller.getMyStore);

router.put("/", controller.updateStore);

module.exports = router;