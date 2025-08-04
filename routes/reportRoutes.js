const express = require("express");
const { getUsers } = require("../controllers/reportController");
const { protect, isAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get("/users", protect, isAdmin, getUsers);

module.exports = router;