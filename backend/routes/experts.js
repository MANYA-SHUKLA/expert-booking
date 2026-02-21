const express = require('express');
const router = express.Router();
const {
  getExperts,
  getExpertById,
  getExpertAvailableSlots,
} = require('../controllers/expertsController');

router.get('/', getExperts);
router.get('/:id', getExpertById);
router.get('/:id/slots', getExpertAvailableSlots);

module.exports = router;
