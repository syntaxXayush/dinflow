'use strict'
const CACHE = 'dinflow-v10-life'
const ASSETS = [
  './life.js','./life-store.js','./life-view.js','./life.css','./life-map.js','./memories.js',
  './','./index.html','./style.css','./pip.css','./pip.js','./pip.webp',
  './catalog.js','./highlights.css','./highlights.js','./drafts.js','./coach.js','./coach.css','./daily.js','./connect.js','./account.js',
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
  const retired = ['dinflow-v1','dinflow-v2-pip','dinflow-v3-weekly','dinflow-v4-pink-pip','dinflow-v5-pip-motion','dinflow-v6-studio','dinflow-v7-journey','dinflow-v8-coach','dinflow-v9-polish']
  event.waitUntil(Promise.all(retired.map(key=>caches.delete(key))).then(()=>self.clients.claim()))
})
self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil(self.clients.matchAll({type:'window'}).then(list=>{
    const open=list.find(c=>c.url.startsWith(self.registration.scope))
    return open?open.focus():self.clients.openWindow(self.registration.scope)
  }))
})
self.addEventListener('fetch',event=>{
  if(new URL(event.request.url).pathname.startsWith('/api/'))return
  if(event.request.method!=='GET' || !event.request.url.startsWith(self.registration.scope)) return
  event.respondWith(caches.open(CACHE)
    .then(cache=>cache.match(event.request,{ignoreSearch:true}))
    .catch(()=>undefined)
    .then(hit=>hit || fetch(event.request)))
})
