/* The worlds of quick play, in order. Their names and the penguin's lines are in content.js.
   at:     points needed to get there
   sky:    four colours from top to horizon      light: 'moon', 'sun' or 'earth'
   hills / ground / caps / palms: colours (caps: null = pyramids without snow)
   land:   'pyramids' or 'sea'
   flake:  'snow', 'sand', 'rain' or 'star'      fall: speed of the flakes     wind: sideways push on them
   push:   how far the wind moves falling ornaments     sway: how much they swing */
const WORLDS = [
  {
    at: 0, sky: ['#1b2766', '#3f57ad', '#b591c4', '#fcc9ae'], light: 'moon', stars: 1, land: 'pyramids',
    pyramids: ['#e8b795', '#a07f9f'], caps: ['#ffffff', '#cfdcf4'], hills: ['#b9cbee', '#d3e0f6'], palms: ['#4b4778', '#3d4f78', '#ffffff'],
    ground: ['#ffffff', '#dbe8f8'], tree: ['#0f4742', '#238069', '#f6fbff'], flake: 'snow', fall: 1, wind: 0, push: 0, sway: 14,
  },
  {
    at: 30, sky: ['#050b2c', '#0c2a55', '#14606e', '#3f9f8c'], light: 'moon', stars: 2, aurora: ['#5dffb0', '#4fd8ff', '#c77bff'], land: 'pyramids',
    pyramids: ['#4f7f92', '#2b4a6b'], caps: ['#e6fff6', '#9cc9d8'], hills: ['#3d7488', '#6fa9b3'], palms: ['#12263f', '#17405a', '#c9f5ea'],
    ground: ['#e2fbf5', '#8fc7cf'], tree: ['#0a3a44', '#1c7a72', '#dcfff4'], flake: 'snow', fall: .8, wind: 0, push: 0, sway: 34,
  },
  {
    at: 80, sky: ['#a8502a', '#d47a36', '#eea94f', '#fbd98f'], light: 'sun', stars: 0, land: 'pyramids',
    pyramids: ['#dc9a52', '#a4612f'], caps: null, hills: ['#d99a52', '#e8b46b'], palms: ['#6b3d1e', '#5f6b2a', '#8b9a3f'],
    ground: ['#f6d596', '#dfa758'], tree: ['#46551f', '#7f8c37', '#f3d08a'], flake: 'sand', fall: .5, wind: 330, push: 85, sway: 14,
  },
  {
    at: 150, sky: ['#26343f', '#43586a', '#71889a', '#a9bcc6'], light: null, stars: 0, clouds: '#2f3f4d', lightning: true, land: 'sea',
    hills: ['#2f6d80', '#3f8a99'], palms: null,
    ground: ['#e6d8b4', '#c7b184'], tree: ['#0f3f3b', '#2a7565', '#cfe4ea'], flake: 'rain', fall: 7, wind: -90, push: -60, sway: 40,
  },
  {
    at: 250, sky: ['#04030f', '#120a30', '#2a1457', '#51267f'], light: 'earth', stars: 3, land: 'pyramids', craters: true,
    pyramids: ['#a59bc9', '#5d5388'], caps: null, hills: ['#4f4678', '#6f659b'], palms: null,
    ground: ['#d3cce8', '#8f86b8'], tree: ['#2a1f6b', '#5b49b8', '#d9ccff'], flake: 'star', fall: .25, wind: 0, push: 0, sway: 75,
  },
  {
    at: 500, sky: ['#5a1a4a', '#b43a4f', '#f08a3c', '#ffe08a'], light: 'sun', stars: 1, land: 'pyramids',
    pyramids: ['#ffd35c', '#c8862a'], caps: ['#fff6cf', '#ffe59a'], hills: ['#e9a43c', '#f7c65a'], palms: ['#8a4a1c', '#b87a1e', '#fff0b0'],
    ground: ['#fff3c4', '#f2c75c'], tree: ['#a86a10', '#f0b92e', '#fffbe6'], flake: 'star', fall: .7, wind: 20, push: 45, sway: 45,
  },
];
