'use strict'
const CACHE = 'dinflow-v7-journey'
const ASSETS = [
  './','./index.html','./style.css','./pip.css','./pip.js','./pip.webp',
  './activity.js','./storage.js','./motion.js','./app.js','./manifest.webmanifest',
  './journey.js','./studio.js','./training.js','./studio.css','./poses.webp','./dishes.webp',
  './objects.webp','./sky.webp','./jakarta.ttf','./planner.js','./screens.js',
  './icon.svg','./icon-192.png','./icon-512.png','./apple-touch-icon.png'
]
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)))
})
self.addEventListener('message',event=>{
  if(event.data==='activate')event.waitUntil(self.skipWaiting())
})
self.addEventListener('activate',event=>{
  const retired = ['dinflow-v1','dinflow-v2-pip','dinflow-v3-weekly','dinflow-v4-pink-pip','dinflow-v5-pip-motion','dinflow-v6-studio']
  event.waitUntil(Promise.all(retired.map(key=>caches.delete(key))).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET' || !event.request.url.startsWith(self.registration.scope)) return
  event.respondWith(caches.open(CACHE)
    .then(cache=>cache.match(event.request,{ignoreSearch:true}))
    .catch(()=>undefined)
    .then(hit=>hit || fetch(event.request)))
})
