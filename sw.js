/* شؤون الموظفين — عامل الخدمة v5 (تحديث أسرع + عمل كامل بدون إنترنت) */
var CACHE = 'mowazzafin-v5';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-512.png'];

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(FILES.map(function(f){
      return fetch(f, {cache:'reload'}).then(function(r){
        if(r && (r.ok || r.type === 'opaque')) return c.put(f, r);
      }).catch(function(){});
    }));
  }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE && k.indexOf('mowazzafin-') === 0; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

function timeout(ms, p){
  return new Promise(function(resolve){
    var done = false;
    setTimeout(function(){ if(!done){ done = true; resolve(null); } }, ms);
    p.then(function(v){ if(!done){ done = true; resolve(v); } })
     .catch(function(){ if(!done){ done = true; resolve(null); } });
  });
}

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;

  if(req.mode === 'navigate'){
    e.respondWith(
      timeout(3500, fetch(req).then(function(res){
        if(res && res.ok){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put('./index.html', copy).catch(function(){}); });
        }
        return res;
      })).then(function(res){
        if(res) return res;
        return caches.match('./index.html').then(function(hit){
          return hit || caches.match('./') || new Response('لا يوجد اتصال', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function(hit){
      if(hit) return hit;
      return fetch(req).then(function(res){
        if(res && res.ok){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy).catch(function(){}); });
        }
        return res;
      }).catch(function(){ return new Response('', {status:504}); });
    })
  );
});
