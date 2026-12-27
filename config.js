/* Edit this file for your business. Times are 24-hour "HH:MM". Days: 0 = Sunday ... 6 = Saturday. */
window.BOOKING = {
  name: { en: 'Noor Beauty Salon', ar: 'صالون نور للتجميل' },
  whatsapp: '96890000000',
  email: '',
  address: 'Sample Street, Sohar',
  mapUrl: '',
  staff: ['Any', 'Noor', 'Huda'],
  currency: 'OMR',
  slotStepMinutes: 30,
  leadMinutes: 60,
  daysAhead: 14,
  hours: {
    0: [['09:00', '13:00'], ['16:00', '21:00']], 1: [['09:00', '13:00'], ['16:00', '21:00']], 2: [['09:00', '13:00'], ['16:00', '21:00']],
    3: [['09:00', '13:00'], ['16:00', '21:00']], 4: [['09:00', '13:00'], ['16:00', '22:00']], 5: [['16:00', '22:00']], 6: [['10:00', '20:00']]
  },
  closedDates: [],
  services: [
    { id: 'hair', en: 'Haircut and styling', ar: 'قص وتصفيف الشعر', minutes: 60, price: 8 },
    { id: 'henna', en: 'Henna (hands)', ar: 'حناء (اليدين)', minutes: 45, price: 6 },
    { id: 'mani', en: 'Manicure', ar: 'مانيكير', minutes: 30, price: 5 },
    { id: 'facial', en: 'Facial', ar: 'تنظيف البشرة', minutes: 90, price: 15 }
  ]
};
