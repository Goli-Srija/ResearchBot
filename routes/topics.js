// routes/topics.js
const express = require('express');
const router  = express.Router();
const {
  getTopics,
  createTopic,
  getTopic,
  updateTopic,
  deleteTopic,
  getStats,
  validateQuery,
} = require('../controllers/topicController');
const { protect } = require('../middleware/auth');

// All topic routes require authentication
router.use(protect);

router.get   ('/stats',    getStats);
router.get   ('/validate', validateQuery);
router.route ('/')
  .get  (getTopics)
  .post (createTopic);
router.route ('/:id')
  .get    (getTopic)
  .patch  (updateTopic)
  .delete (deleteTopic);

module.exports = router;
