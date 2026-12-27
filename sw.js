const CACHE = 'dinflow-v3-weekly'
const ASSETS = ['./','./index.html','./style.css','./pip.js','./activity.js','./app.js','./manifest.webmanifest','./icon.svg']
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)))
})
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all(['dinflow-v1','dinflow-v2-pip'].map(key => caches.delete(key)))
    .then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if(!url.href.startsWith(self.registration.scope)) return
  event.respondWith(caches.open(CACHE).then(async cache => {
    const response = await cache.match(event.request,{ignoreSearch:true})
    return response || fetch(event.request)
  }))
})
