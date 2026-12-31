// Saves the whole app on the phone so it works with no internet.
// Bump VERSION with each change, or phones keep running the old copy.
const VERSION = 'party-4';
const FILES = [
  './', 'style.css', 'app.js', 'ui.js', 'manifest.webmanifest',
  'games/speedball.js', 'games/pot.js', 'games/imposter.js', 'games/deal.js', 'games/words.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'images/powerups/green.png', 'images/powerups/red.png', 'images/powerups/blue.png',
  'images/powerups/spiked.png', 'images/powerups/banana.png', 'images/powerups/bobomb.png',
  'images/powerups/chomp.png', 'images/powerups/mushroom.png', 'images/powerups/star.png',
  'images/powerups/lightning.png', 'images/powerups/blooper.png', 'images/powerups/bullet.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('party-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
