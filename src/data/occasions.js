// The six themes in the banner. Everything that changes with the theme is here.
//   photo, depth   picture behind the curtain, and its depth map (white = close to the camera)
//   rows           foil balloon letters, one entry per line
//   velvet, foil   curtain and balloon colour: red, green, blue from 0 to 1
//   air            what floats in front: 'petal', 'heart' or 'spark', with its light and dark colour
//   booking        used in the WhatsApp message: "I'd like to book ..."
export const OCCASIONS = [
  {
    id: 'birthday', name: 'Birthday', booking: 'a birthday party', note: 'First birthdays to sixtieths, with cake and games',
    photo: 'photos/carpet.webp', depth: 'photos/carpet-depth.jpg', focus: [0.5, 0.47], flames: [],
    alt: 'Hall with a red carpet leading to a white and gold balloon arch',
    title: 'Walk in. Your birthday is ready.', text: 'Red carpet, a balloon arch and the lights already on. You bring the guests.',
    rows: ['HAPPY'], velvet: [0.5, 0.035, 0.045], foil: [1, 0.74, 0.32], air: 'petal', colors: ['#fffaf0', '#e3cfae'],
  },
  {
    id: 'anniversary', name: 'Anniversary', booking: 'an anniversary party', note: 'Silver, golden and every year in between',
    photo: 'photos/anniversary.webp', depth: 'photos/anniversary-depth.jpg', focus: [0.5, 0.44], flames: [[0.14, 0.864], [0.86, 0.864], [0.123, 0.822], [0.877, 0.822], [0.196, 0.807], [0.804, 0.807], [0.1, 0.79], [0.9, 0.79], [0.1795, 0.7765], [0.8205, 0.7765], [0.2226, 0.742], [0.7774, 0.742]],
    alt: 'Burgundy and gold ring backdrop with roses, a Happy Anniversary neon sign and a three-tier cake',
    title: 'An evening for the years you share', text: 'Burgundy and gold, fresh roses, candles along the aisle, and the people who were there from the start.', button: 'Plan an anniversary',
    rows: ['FOREVER'], velvet: [0.25, 0.018, 0.06], foil: [1, 0.76, 0.38], air: 'petal', colors: ['#a3203a', '#4a0615'],
  },
  {
    id: 'corporate', name: 'Corporate', booking: 'a corporate event', note: 'Annual days, award nights and launches',
    photo: 'photos/corporate.webp', depth: 'photos/corporate-depth.jpg', focus: [0.5, 0.5], flames: [],
    alt: 'Ballroom with a stage, a blue LED wall, a chandelier and black and gold banquet tables',
    title: 'Award nights, launches and annual days', text: 'Stage, LED wall, podium and round tables for your team, with the sound tested before you arrive.', button: 'Plan a corporate event',
    rows: ['SUCCESS'], velvet: [0.075, 0.08, 0.105], foil: [1, 0.78, 0.42], air: 'spark', colors: ['#fff0c4', '#c98f35'],
  },
  {
    id: 'love', name: 'Love', booking: 'a romantic celebration', note: 'Proposals, engagements and date nights',
    photo: 'photos/love.webp', depth: 'photos/love-depth.jpg', focus: [0.5, 0.43], flames: [[0.872, 0.952], [0.863, 0.918], [0.137, 0.921], [0.1795, 0.8455], [0.8204, 0.877], [0.768, 0.8125], [0.232, 0.833], [0.227, 0.795], [0.773, 0.804], [0.74, 0.771], [0.26, 0.784]],
    alt: 'Heart made of red balloons and roses around a glowing Love sign, with candles and petals on the floor',
    title: 'Say it under a heart of roses', text: 'Proposals, engagements and date nights, with candles, petals and the whole hall to yourselves.', button: 'Plan a surprise',
    rows: ['LOVE'], velvet: [0.5, 0.02, 0.14], foil: [1, 0.24, 0.34], air: 'heart', colors: ['#ff7f9d', '#b3123c'],
  },
  {
    id: 'bride', name: 'Bride to be', booking: 'a bride-to-be party', note: 'Showers and hen parties before the wedding',
    photo: 'photos/bride.webp', depth: 'photos/bride-depth.jpg', focus: [0.5, 0.45], flames: [[0.127, 0.796], [0.873, 0.796], [0.184, 0.764], [0.816, 0.764], [0.098, 0.799], [0.902, 0.799]],
    alt: 'Blush and white balloon garland, a Bride to be neon sign, a flower-covered cake and butterflies',
    title: 'One last party before the wedding', text: 'Blush balloons, fresh flowers, paper butterflies and a toast table for the bride and her friends.', button: 'Plan for the bride',
    rows: ['BRIDE', 'TO BE'], velvet: [0.5, 0.17, 0.19], foil: [1, 0.64, 0.52], air: 'petal', colors: ['#fff4ee', '#eab3a8'],
  },
  {
    id: 'groom', name: 'Groom to be', booking: 'a groom-to-be party', note: 'Bachelor nights and pre-wedding dinners',
    photo: 'photos/groom.webp', depth: 'photos/groom-depth.jpg', focus: [0.5, 0.45], flames: [[0.159, 0.794], [0.841, 0.794], [0.215, 0.759], [0.785, 0.759], [0.1285, 0.7965], [0.8715, 0.7965], [0.954, 0.776]],
    alt: 'Navy and gold backdrop with a Groom to be neon sign and a tuxedo cake on a wooden barrel',
    title: 'His night, before the big day', text: 'Navy and gold, a tuxedo cake on the barrel, and a playlist his friends choose.', button: 'Plan for the groom',
    rows: ['GROOM', 'TO BE'], velvet: [0.03, 0.09, 0.33], foil: [0.74, 0.86, 1.1], air: 'spark', colors: ['#fff3d2', '#d3a043'],
  },
]
