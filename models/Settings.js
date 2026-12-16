const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  instituteName: { type: String, default: 'Sunrise Public School' },
  address: { type: String, default: 'Main Road, Lucknow, Uttar Pradesh' },
  phone: { type: String, default: '' },
  upiId: { type: String, default: 'school@upi' },
  payeeName: { type: String, default: 'Sunrise Public School' },
});

settingsSchema.statics.getMain = async function () {
  let s = await this.findOne({ key: 'main' });
  if (!s) s = await this.create({ key: 'main' });
  return s;
};

module.exports = mongoose.model('Settings', settingsSchema);
