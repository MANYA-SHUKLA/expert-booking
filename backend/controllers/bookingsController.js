const Booking = require('../models/Booking');
const Expert = require('../models/Expert');
const { body, param, validationResult } = require('express-validator');

const validationHandler = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, msg: e.msg })),
    });
  }
  next();
};

const createBookingValidators = [
  body('expertId').isMongoId().withMessage('Valid expert ID is required'),
  body('date').notEmpty().trim().withMessage('Date is required'),
  body('timeSlot').notEmpty().trim().withMessage('Time slot is required'),
  body('customerName').notEmpty().trim().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().trim().withMessage('Phone is required'),
  body('notes').optional().trim(),
];

const createBooking = async (req, res) => {
  try {
    const { expertId, date, timeSlot, customerName, email, phone, notes } = req.body;

    const expert = await Expert.findById(expertId).lean();
    if (!expert) {
      return res.status(404).json({ success: false, message: 'Expert not found' });
    }

    const slotExists = (expert.availableSlots || []).some(
      (s) => s.date === date && s.time === timeSlot
    );
    if (!slotExists) {
      return res.status(400).json({
        success: false,
        message: 'Selected time slot is not available for this expert',
      });
    }

    const existing = await Booking.findOne({
      expertId,
      date,
      timeSlot,
      status: { $in: ['pending', 'confirmed'] },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This slot has already been booked. Please choose another time.',
      });
    }

    const booking = await Booking.create({
      expertId,
      expertName: expert.name,
      date,
      timeSlot,
      customerName,
      email,
      phone,
      notes: notes || '',
      status: 'pending',
    });

    req.app.get('io').to(`expert-${expertId}`).emit('slotBooked', {
      expertId,
      date,
      timeSlot,
    });

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully',
      booking: {
        id: booking._id,
        expertName: booking.expertName,
        date: booking.date,
        timeSlot: booking.timeSlot,
        status: booking.status,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This slot was just booked. Please choose another time.',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
};

const getBookingsByEmail = async (req, res) => {
  try {
    const email = (req.query.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email query parameter is required',
      });
    }

    const bookings = await Booking.find({ email })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ bookings });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
};

const updateBookingStatusValidators = [
  param('id').isMongoId().withMessage('Valid booking ID is required'),
  body('status')
    .isIn(['pending', 'confirmed', 'completed', 'cancelled'])
    .withMessage('Status must be pending, confirmed, completed, or cancelled'),
];

const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).lean();

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    req.app.get('io').to(`expert-${booking.expertId}`).emit('slotBooked', {
      expertId: String(booking.expertId),
      date: booking.date,
      timeSlot: booking.timeSlot,
    });

    res.json({
      success: true,
      message: 'Booking status updated',
      booking: {
        id: booking._id,
        status: booking.status,
      },
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to update booking',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
};

module.exports = {
  createBookingValidators,
  validationHandler,
  createBooking,
  getBookingsByEmail,
  updateBookingStatusValidators,
  updateBookingStatus,
};
