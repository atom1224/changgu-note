/* 창구 노트 · 오프라인 도우미 (service worker)
   - 올린 판의 쪽을 기기에 저장해 두고, 인터넷이 안 될 때 저장된 판을 보여 줘요.
   - 쪽은 암호로 잠긴 채로 저장돼요. 기록 서버(다른 주소)로 가는 요청은 건드리지 않아요.
   - 이 파일은 틀이에요. build_offline.py가 판 이름과 파일 목록을 채워 결과 폴더에 써요. */
var CACHE = 'cn-20261209-1209-bb09942b';
var FILES = ["./index.html", "./about.html", "./ask.html", "./calc.html", "./cardbook.html", "./desk.html", "./find.html", "./guide.html", "./log.html", "./note.html", "./quiz.html", "./fonts/NanumSquareRoundB.woff2", "./fonts/NanumSquareRoundEB.woff2", "./fonts/NanumSquareRoundR.woff2", "./icon.png", "./icon-512.png", "./manifest.webmanifest"];
var WAIT = 3000; // 쪽(HTML)은 3초까지 새 판을 기다리고, 늦으면 저장된 판

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // 하나가 실패해도 나머지는 저장해요
    return Promise.all(FILES.map(function (f) {
      return fetch(new Request(f, { cache: 'reload' })).then(function (r) {
        if (r.ok) return c.put(f, r);
      }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) {
      if (k.indexOf('cn-') === 0 && k !== CACHE) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

function key(req) { // 물음표 뒤(?p=94)와 끝의 / 는 같은 파일로 봐요
  var u = new URL(req.url);
  var p = u.pathname;
  if (p.charAt(p.length - 1) === '/') p += 'index.html';
  return u.origin + p;
}

function fromCache(req) {
  return caches.open(CACHE).then(function (c) {
    return c.match(key(req), { ignoreSearch: true });
  });
}

function page(e) {
  var req = e.request;
  var net = fetch(req, { cache: 'no-cache' }).then(function (r) {
    if (r && r.ok && r.type === 'basic') {
      var copy = r.clone();
      e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(key(req), copy); }));
    }
    return r;
  });
  var timer = new Promise(function (ok) { setTimeout(ok, WAIT); });
  return Promise.race([net.catch(function () { return null; }), timer.then(function () { return null; })])
    .then(function (r) {
      if (r) return r;
      return fromCache(req).then(function (hit) {
        return hit || net; // 저장된 게 없으면 계속 기다려요
      });
    });
}

function asset(req) {
  return fromCache(req).then(function (hit) {
    return hit || fetch(req).then(function (r) {
      if (r && r.ok && r.type === 'basic') {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(key(req), copy); });
      }
      return r;
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return; // 기록 서버 같은 다른 주소는 그대로
  var scope = new URL(self.registration.scope).pathname;
  if (u.pathname.indexOf(scope) !== 0) return;
  var isPage = req.mode === 'navigate' || /\.html$/.test(u.pathname) || u.pathname.charAt(u.pathname.length - 1) === '/';
  e.respondWith(isPage ? page(e) : asset(req));
});
