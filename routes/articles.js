// routes/articles.js
const express = require('express');
const router  = express.Router();
const {
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
} = require('../controllers/articleController');
const { protect, restrict } = require('../middleware/auth');

// Public: list & view articles
router.get ('/',    protect, getArticles);
router.get ('/:id', protect, getArticle);

// Admin only: create, update, delete
router.post  ('/',    protect, restrict('admin'), createArticle);
router.patch ('/:id', protect, restrict('admin'), updateArticle);
router.delete('/:id', protect, restrict('admin'), deleteArticle);

module.exports = router;
