const express = require('express');
const router = express.Router();
const {
  createBooking,
  createBookingValidators,
  getBookingsByEmail,
  updateBookingStatus,
  updateBookingStatusValidators,
  validationHandler,
} = require('../controllers/bookingsController');

router.post('/', createBookingValidators, validationHandler, createBooking);
router.get('/', getBookingsByEmail);
router.patch('/:id/status', updateBookingStatusValidators, validationHandler, updateBookingStatus);

module.exports = router;
