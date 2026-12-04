// Tęczowy Domek — service worker: zawsze najnowsza wersja z internetu, kopia tylko na wypadek braku sieci
var CACHE='td-shell-v4';
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  var fresh=(req.mode==='navigate'||/\.html($|\?)|\/$/.test(new URL(req.url).pathname))?fetch(req.url,{cache:'no-cache',credentials:'same-origin'}):fetch(req);
  e.respondWith(fresh.then(function(res){
    var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy);});return res;
  }).catch(function(){return caches.match(req).then(function(r){return r||caches.match('./');});}));
});
self.addEventListener('push',function(e){
  var d={};
  try{d=e.data?e.data.json():{};}catch(x){d={body:e.data?e.data.text():''};}
  var jobs=[self.registration.showNotification(d.title||'Tęczowy Domek',{
    body:d.body||'',icon:'icon-192.png',badge:'badge-96.png',tag:d.tag||'td',renotify:true,
    vibrate:[120,60,120],data:{url:d.url||'./'}
  })];
  if(d.badge&&self.navigator&&self.navigator.setAppBadge)jobs.push(self.navigator.setAppBadge(d.badge).catch(function(){}));
  e.waitUntil(Promise.all(jobs));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var url=(e.notification.data&&e.notification.data.url)||'./';
  var tab=url.indexOf('tab=daily')!==-1?'daily':null;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){if('focus' in cs[i]){if(tab)cs[i].postMessage({tab:tab});return cs[i].focus();}}
    return self.clients.openWindow(url);
  }));
});
