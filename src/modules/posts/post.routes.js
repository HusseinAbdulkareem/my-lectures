const { Router } = require("express");

const Post = require("../models/Post");

const router = Router();

// Create a post
router.post("/", async (req, res) => {});

// Update a post
router.put("/:id", async (req, res) => {});

// Delete a post
router.delete("/:id", async (req, res) => {});

// Get a post
router.get("/:id", async (req, res) => {});

module.exports = router;
