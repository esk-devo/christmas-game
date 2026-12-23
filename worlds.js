/* The worlds of quick play, in order. Their names and the penguin's lines are in content.js.
   Everything outside light / dark is shared by both looks of a world.
   at:     points needed to get there            land:  'pyramids' or 'sea'
   flake:  'snow', 'sand', 'rain' or 'star'      fall:  speed of the flakes     wind: sideways push on them
   push:   how far the wind moves falling ornaments     sway: how much they swing
   sky:    four colours from top to horizon      orb:   'moon', 'sun' or 'earth', the thing to pull
   hills / ground / caps / palms / sea: colours (caps: null = pyramids without snow)
   Dark ground must stay dark and light ground light: the forms are written on it. */
const WORLDS = [
  {
    at: 0, land: 'pyramids', flake: 'snow', fall: 1, wind: 0, push: 0, sway: 14,
    light: {
      sky: ['#2f86d6', '#63b3ee', '#bfe2fa', '#fff0dc'], orb: 'sun', stars: 0,
      pyramids: ['#f2c896', '#c99a7c'], caps: ['#ffffff', '#dbe8f8'], hills: ['#c4dcf5', '#dceaf9'], palms: ['#7a5a3c', '#4d8a5a', '#ffffff'],
      ground: ['#ffffff', '#dbe8f8'], tree: ['#0f4742', '#238069', '#f6fbff'],
    },
    dark: {
      sky: ['#1b2766', '#3f57ad', '#b591c4', '#fcc9ae'], orb: 'moon', stars: 1,
      pyramids: ['#d3a48f', '#85698f'], caps: ['#eef3ff', '#a9b8e0'], hills: ['#6f80bd', '#52639f'], palms: ['#2b2a56', '#2a3763', '#c9d6f5'],
      ground: ['#3d4d8d', '#18204c'], tree: ['#0c3a3c', '#1d6b5e', '#dbe8ff'],
    },
  },
  {
    at: 30, land: 'pyramids', flake: 'snow', fall: .8, wind: 0, push: 0, sway: 34,
    light: {
      sky: ['#6f9fe6', '#a9b9f5', '#e6c6f0', '#ffe3d6'], orb: 'sun', stars: 0, aurora: ['#2fd6a0', '#3fb8ff', '#c56bff'],
      pyramids: ['#d9b9d6', '#a58cc0'], caps: ['#ffffff', '#e3ddf6'], hills: ['#c5d3f3', '#dbe3f8'], palms: ['#6a5688', '#5a86a0', '#ffffff'],
      ground: ['#fafcff', '#d3e3f6'], tree: ['#14555c', '#2f9a8c', '#ffffff'],
    },
    dark: {
      sky: ['#050b2c', '#0c2a55', '#14606e', '#3f9f8c'], orb: 'moon', stars: 2, aurora: ['#5dffb0', '#4fd8ff', '#c77bff'],
      pyramids: ['#4f7f92', '#2b4a6b'], caps: ['#e6fff6', '#9cc9d8'], hills: ['#2f6477', '#285868'], palms: ['#12263f', '#17405a', '#c9f5ea'],
      ground: ['#1f5767', '#0a2338'], tree: ['#0a3a44', '#1c7a72', '#dcfff4'],
    },
  },
  {
    at: 80, land: 'pyramids', flake: 'sand', fall: .5, wind: 330, push: 85, sway: 14,
    light: {
      sky: ['#c9743a', '#e59a4c', '#f6c06b', '#fde5ac'], orb: 'sun', stars: 0,
      pyramids: ['#dc9a52', '#a4612f'], caps: null, hills: ['#dda560', '#ecbe7a'], palms: ['#6b3d1e', '#5f6b2a', '#8b9a3f'],
      ground: ['#fbe2b0', '#eec07a'], tree: ['#46551f', '#7f8c37', '#f3d08a'],
    },
    dark: {
      sky: ['#1c0d14', '#4a2019', '#8c4522', '#cf863d'], orb: 'moon', stars: .5,
      pyramids: ['#8f5832', '#55301f'], caps: null, hills: ['#6f4023', '#5f361e'], palms: ['#2c170f', '#3a3a17', '#7a7a34'],
      ground: ['#6a3f21', '#2e180d'], tree: ['#303a15', '#616c2a', '#d9a75c'],
    },
  },
  {
    at: 150, land: 'sea', flake: 'rain', fall: 7, wind: -90, push: -60, sway: 40, palms: null, stars: 0, lightning: true,
    light: {
      sky: ['#5f8197', '#87a7b9', '#b3cbd5', '#e2edf0'], orb: 'sun', clouds: '#6f8b9b', sea: ['#3f8296', '#74bcc4'], hills: ['#4d98a8', '#66b0ba'],
      ground: ['#f7ecd0', '#e0cda2'], tree: ['#12504a', '#338a78', '#f0fafc'],
    },
    dark: {
      sky: ['#131c26', '#26343f', '#43586a', '#71889a'], orb: 'moon', clouds: '#1b2630', sea: ['#1b3c4c', '#2c6373'], hills: ['#1f4c5b', '#285a68'],
      ground: ['#5a5140', '#26231f'], tree: ['#0b302d', '#1f5c50', '#b4ced6'],
    },
  },
  {
    at: 250, land: 'pyramids', flake: 'star', fall: .25, wind: 0, push: 0, sway: 75, orb: 'earth', craters: true, caps: null, palms: null,
    light: {
      sky: ['#5b50cf', '#9079e8', '#cf9cf0', '#ffcfe4'], stars: 1,
      pyramids: ['#d9cdf5', '#a294d4'], hills: ['#b7a8e6', '#cdbff2'],
      ground: ['#f6f0ff', '#d6c9f2'], tree: ['#3a2c92', '#7a66da', '#f4eeff'],
    },
    dark: {
      sky: ['#04030f', '#120a30', '#2a1457', '#51267f'], stars: 3,
      pyramids: ['#8d82b5', '#4c4376'], hills: ['#40376a', '#4a4177'],
      ground: ['#544a82', '#1c163e'], tree: ['#2a1f6b', '#5b49b8', '#d9ccff'],
    },
  },
  {
    at: 500, land: 'pyramids', flake: 'star', fall: .7, wind: 20, push: 45, sway: 45,
    light: {
      sky: ['#f58a4b', '#ffb45e', '#ffd985', '#fff4c9'], orb: 'sun', stars: 0,
      pyramids: ['#ffd35c', '#d3902c'], caps: ['#fffbe6', '#ffeaa8'], hills: ['#f3bd55', '#fbd479'], palms: ['#8a4a1c', '#b87a1e', '#fff0b0'],
      ground: ['#fff7d6', '#f7d47c'], tree: ['#a86a10', '#f0b92e', '#fffbe6'],
    },
    dark: {
      sky: ['#3a0f35', '#8c2b47', '#e0722f', '#ffcf6e'], orb: 'moon', stars: 1.5,
      pyramids: ['#e8ae3a', '#8f5a1c'], caps: ['#ffeaa8', '#e8b84e'], hills: ['#94561c', '#7f4718'], palms: ['#3f1d12', '#7a4a14', '#ffd97a'],
      ground: ['#85501b', '#38190c'], tree: ['#8a520c', '#dca126', '#fff0b8'],
    },
  },
];
