const Expert = require('../models/Expert');
const Booking = require('../models/Booking');

const getExperts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 8));
    const skip = (page - 1) * limit;
    const search = (req.query.search || '').trim();
    const category = (req.query.category || '').trim();

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) {
      filter.category = { $regex: category, $options: 'i' };
    }

    const [experts, total] = await Promise.all([
      Expert.find(filter).sort({ rating: -1, name: 1 }).skip(skip).limit(limit).lean(),
      Expert.countDocuments(filter),
    ]);

    res.json({
      experts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch experts',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
};

const getExpertById = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id).lean();
    if (!expert) {
      return res.status(404).json({ success: false, message: 'Expert not found' });
    }
    res.json(expert);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid expert ID' });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expert',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
};

const getExpertAvailableSlots = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id).lean();
    if (!expert) {
      return res.status(404).json({ success: false, message: 'Expert not found' });
    }

    const bookings = await Booking.find({
      expertId: expert._id,
      status: { $in: ['pending', 'confirmed'] },
    }).select('date timeSlot').lean();

    const bookedSet = new Set(bookings.map((b) => `${b.date}-${b.timeSlot}`));

    const slotsByDate = {};
    for (const slot of expert.availableSlots || []) {
      const key = `${slot.date}-${slot.time}`;
      if (bookedSet.has(key)) continue;
      if (!slotsByDate[slot.date]) slotsByDate[slot.date] = [];
      slotsByDate[slot.date].push(slot.time);
    }

    for (const date of Object.keys(slotsByDate)) {
      slotsByDate[date].sort();
    }

    const sortedDates = Object.keys(slotsByDate).sort();
    const grouped = sortedDates.map((date) => ({
      date,
      slots: slotsByDate[date],
    }));

    res.json({ expertId: expert._id, slotsByDate: grouped });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid expert ID' });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to fetch slots',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
};

module.exports = {
  getExperts,
  getExpertById,
  getExpertAvailableSlots,
};
