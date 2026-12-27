'use strict'
const CACHE = 'dinflow-v4-pink-pip'
const ASSETS = [
  './','./index.html','./style.css','./pip.css','./pip.js','./pip.webp',
  './activity.js','./storage.js','./motion.js','./app.js','./manifest.webmanifest',
  './icon.svg','./icon-192.png','./icon-512.png','./apple-touch-icon.png'
]
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)))
})
self.addEventListener('activate',event=>{
  const retired = ['dinflow-v1','dinflow-v2-pip','dinflow-v3-weekly']
  event.waitUntil(Promise.all(retired.map(key=>caches.delete(key))).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET' || !event.request.url.startsWith(self.registration.scope)) return
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const hit = await cache.match(event.request,{ignoreSearch:true})
    return hit || fetch(event.request)
  }).catch(()=>fetch(event.request)))
})
