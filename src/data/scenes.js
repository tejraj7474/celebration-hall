// The four photos. All positions are fractions of the photo: [0,0] top left, [1,1] bottom right.
//   photo   the picture            depth   a soft map, white = close to the camera
//   out     same photo with its candles out (only where there are candles)
//   focus   where the camera looks
//   flames  candle flames          spots   decorations a visitor can tap
export const SCENES = [
  {
    id: 'carpet', photo: 'photos/carpet.webp', depth: 'photos/carpet-depth.jpg', focus: [0.5, 0.47], flames: [],
    alt: 'Hall with a red carpet leading to a white and gold balloon arch',
    spots: [
      { at: [0.32, 0.4], name: 'Balloon arch', text: 'White and gold balloons with fresh white flowers, built around a full ring so every photo is framed.' },
      { at: [0.5, 0.515], name: 'Neon sign', text: 'Warm neon that stays readable in photos, even with the hall lights down.' },
      { at: [0.77, 0.565], name: 'Cake table', text: 'A round table beside the arch, dressed with flowers. Bring your own cake or order with us.' },
      { at: [0.5, 0.83], name: 'Red carpet', text: 'Runs from the door to the arch, so the birthday child gets a proper entry.' },
    ],
  },
  {
    id: 'memory', photo: 'photos/memory.webp', out: 'photos/memory-out.webp', depth: 'photos/memory-depth.jpg', focus: [0.5, 0.42],
    flames: [[0.1735, 0.6506], [0.2, 0.8367], [0.245, 0.8317], [0.903, 0.6758]],
    alt: 'Curtain of fairy lights with small photos clipped to it, lanterns and gold balloons',
    spots: [
      { at: [0.39, 0.475], name: 'Your photos', text: 'Send up to 20 photos on WhatsApp two days before. We print and clip them for you.' },
      { at: [0.33, 0.075], name: 'Flower canopy', text: 'White flowers and trailing leaves across the top of the curtain.' },
      { at: [0.245, 0.78], name: 'Lanterns', text: 'Candle lanterns on both sides. Switch the candles off in the panel to see them go out.' },
    ],
  },
  {
    id: 'blush', photo: 'photos/blush.webp', depth: 'photos/blush-depth.jpg', focus: [0.5, 0.52], flames: [],
    alt: 'Blush backdrop with rose, peach and grey balloons, flowers and a cake on a white stand',
    spots: [
      { at: [0.84, 0.4], name: 'Balloon garland', text: 'Rose fades to peach, then to grey. Any three colours can be used instead.' },
      { at: [0.2, 0.38], name: 'Butterflies', text: 'Paper butterflies and roses climbing the side panel.' },
      { at: [0.5, 0.53], name: 'Cake stand', text: 'A lit centre stand, so the cake is the first thing guests notice.' },
      { at: [0.5, 0.745], name: 'Flower bed', text: 'Roses and pampas grass laid along the front of the stage.' },
    ],
  },
  {
    id: 'cake', photo: 'photos/cake.webp', out: 'photos/cake-out.webp', depth: 'photos/cake-depth.jpg', focus: [0.51, 0.62],
    flames: [[0.451, 0.6114], [0.486, 0.5999], [0.525, 0.5995], [0.5624, 0.6056], [0.1833, 0.6657], [0.3539, 0.6274], [0.3171, 0.6684], [0.667, 0.6229], [0.6859, 0.6983], [0.59, 0.7676], [0.0977, 0.7489], [0.1367, 0.7259]],
    alt: 'Candlelit table with a pink birthday cake, cupcakes, roses and pink and gold balloons',
    spots: [
      { at: [0.51, 0.69], name: 'Birthday cake', text: 'Any flavour, with the name written on top. Order three days before, or bring your own.' },
      { at: [0.24, 0.735], name: 'Cupcakes', text: 'A plate for the table. More can be added for every guest.' },
      { at: [0.22, 0.32], name: 'Balloon garland', text: 'Pink, gold and confetti balloons with small white flowers tucked in between.' },
      { at: [0.755, 0.505], name: 'Roses', text: 'A fresh bouquet, yours to take home after the party.' },
    ],
  },
]
