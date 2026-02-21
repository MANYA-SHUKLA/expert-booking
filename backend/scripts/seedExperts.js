const path = require('path');
// Load backend .env so seed uses same MONGODB_URI as server (whether run from repo root or backend/)
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Expert = require('../models/Expert');

const getNextDays = (n) => {
  const dates = [];
  for (let i = 0; i < n; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
};

const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

const experts = [
  { name: 'Manya Shukla', category: 'Career Coaching', experience: '12 years', rating: 4.9, bio: 'Executive coach and leadership expert.' },
  { name: 'Mahi Shukla', category: 'Tech Mentorship', experience: '8 years', rating: 4.8, bio: 'Former CTO, startup advisor.' },
  { name: 'Raj Shukla', category: 'Career Coaching', experience: '6 years', rating: 4.7, bio: 'Career transition specialist.' },
  { name: 'Rajkumar Shukla', category: 'Leadership', experience: '15 years', rating: 5.0, bio: 'Leadership and organizational development.' },
  { name: 'Rajkumar Yogi', category: 'Tech Mentorship', experience: '10 years', rating: 4.8, bio: 'Software engineering and system design.' },
  { name: 'Mahi Raj', category: 'Leadership', experience: '9 years', rating: 4.6, bio: 'Team building and culture.' },
];

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/expert-booking';
  await mongoose.connect(uri);
  await Expert.deleteMany({});
  const dates = getNextDays(14);
  const expertsWithSlots = experts.map((e) => ({
    ...e,
    availableSlots: dates.flatMap((date) =>
      times.map((time) => ({ date, time }))
    ),
  }));
  await Expert.insertMany(expertsWithSlots);
  console.log('Seeded', expertsWithSlots.length, 'experts');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
