const express = require("express");
const router = express.Router();

const exampleController = require("../controllers/example");

// Example resource routes — replace with your own
router.get("/example", exampleController.getAll);
router.get("/example/:id", exampleController.getById);
router.post("/example", exampleController.create);

module.exports = router;
