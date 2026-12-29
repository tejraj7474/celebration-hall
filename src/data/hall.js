// Everything the hall owner needs to change is in this file. All values are samples.
export const HALL = {
  name: 'Jashn Birthday Hall',
  whatsapp: '915555501234', // country code + number, digits only
  phone: '+91 55555 01234',
  address: '12 Sample Road, Bengaluru',
  email: 'hello@jashnhall.example',
  mapPlace: 'Bengaluru, Karnataka', // what the map shows: your exact Google Maps name or full address
  social: { Instagram: 'https://www.instagram.com/', Facebook: 'https://www.facebook.com/', YouTube: 'https://www.youtube.com/' },
  poweredBy: 'DigitalNock', // small credit in the footer, leave empty to hide it
  rent: 25000,
}

export const SETUPS = [
  { id: 'carpet', name: 'Red carpet arch', price: 18000 },
  { id: 'memory', name: 'Memory wall', price: 14000 },
  { id: 'blush', name: 'Blush garden', price: 24000 },
  { id: 'cake', name: 'Candlelight table', price: 12000 },
]

export const PACKAGES = [
  { id: 'hall', name: 'Hall and decoration', note: 'Setup, sound system, host', perGuest: 0 },
  { id: 'snack', name: 'With snacks', note: 'Adds 4 snacks and a welcome drink', perGuest: 280 },
  { id: 'dinner', name: 'With dinner', note: 'Adds a full veg buffet and dessert', perGuest: 550 },
]

export const EXTRAS = [
  { id: 'photo', name: 'Photographer', price: 7000 },
  { id: 'magic', name: 'Magic show', price: 6000 },
  { id: 'booth', name: 'Photo booth', price: 5000 },
  { id: 'gifts', name: 'Return gift table', price: 3000 },
]

export const SLOTS = [
  { id: 'lunch', name: 'Lunch, 11 am to 3 pm' },
  { id: 'evening', name: 'Evening, 6 pm to 10 pm' },
]

export const FACTS = [
  ['guests', '150 guests', 'seated, or 220 standing'],
  ['clock', '4 hours', 'per slot, decoration done before you enter'],
  ['car', '40 cars', 'parking, with a guard at the gate'],
  ['snow', 'Fully AC', 'with power backup for lights and sound'],
]

// time is in minutes after noon, so 6:00 pm is 360
export const EVENING = [
  { time: 360, title: 'Carpet entry', text: 'Lights up, music on, photos at the arch.', photo: 'photos/carpet.webp', depth: 'photos/carpet-depth.jpg', focus: [0.5, 0.47] },
  { time: 405, title: 'Games', text: 'A host keeps the children busy while balloons fill the hall.', photo: 'photos/blush.webp', depth: 'photos/blush-depth.jpg', focus: [0.5, 0.5] },
  {
    time: 450, title: 'Cake cutting', text: 'Hall lights dim, candles lit, everyone sings.', photo: 'photos/cake.webp', out: 'photos/cake-out.webp', depth: 'photos/cake-depth.jpg', focus: [0.51, 0.64],
    flames: [[0.451, 0.6114], [0.486, 0.5999], [0.525, 0.5995], [0.5624, 0.6056], [0.1833, 0.6657], [0.3539, 0.6274], [0.3171, 0.6684], [0.667, 0.6229], [0.6859, 0.6983], [0.59, 0.7676], [0.0977, 0.7489], [0.1367, 0.7259]],
  },
  { time: 480, title: 'Dinner', text: 'Buffet opens and the long table is laid.', photo: 'photos/dinner.webp', depth: 'photos/dinner-depth.jpg', focus: [0.5, 0.55], flames: [[0.369, 0.732], [0.442, 0.589], [0.483, 0.547], [0.509, 0.488]] },
  { time: 570, title: 'Return gifts', text: 'Handed out at the door as guests leave.', photo: 'photos/gifts.webp', depth: 'photos/gifts-depth.jpg', focus: [0.5, 0.55], flames: [[0.038, 0.654], [0.962, 0.654]] },
]

export const FAQ = [
  ['Can we bring our own cake?', 'Yes. Hand it over at the gate and we keep it chilled until cake cutting.'],
  ['Can the balloon colours be changed?', 'Yes, any setup can be made in your colours. Tell us at least five days before the party.'],
  ['How do we hold a date?', 'A 25% advance holds the slot. The balance is due on the day of the party.'],
  ['What if we need to move the date?', "You can move once at no charge with seven days' notice, if the new date is free."],
]

export const rupees = (n) => '₹' + n.toLocaleString('en-IN')

export function estimate(form) {
  const setup = SETUPS.find((s) => s.id === form.setup)
  const pack = PACKAGES.find((p) => p.id === form.pack)
  const extras = EXTRAS.filter((e) => form.extras.includes(e.id))
  const total = HALL.rent + setup.price + pack.perGuest * form.guests + extras.reduce((sum, e) => sum + e.price, 0)
  return { setup, pack, extras, total }
}
