/* 문창구 · 오프라인 도우미 (service worker)
   - 올린 판의 쪽을 기기에 저장해 두고, 인터넷이 안 될 때 저장된 판을 보여 줘요.
   - 쪽은 암호로 잠긴 채로 저장돼요. 기록 서버(다른 주소)로 가는 요청은 건드리지 않아요.
   - 처음 화면·할 일(todo.html)을 포함한 모든 쪽을 미리 받아요. 이 파일은 틀이에요. build_offline.py가 판 이름과 파일 목록을 채워 결과 폴더에 써요. */
var CACHE = 'cn-V10.1-20261210-1919-50b97d9f'; // 9판부터 판 번호가 앞에 붙어요(cn-V9-날짜-해시). 이름이 바뀌면 옛 판 저장본은 activate에서 지워요
var FILES = ["./index.html", "./about.html", "./admin.html", "./ask.html", "./calc.html", "./cardbook.html", "./desk.html", "./find.html", "./guide.html", "./line.html", "./log.html", "./note.html", "./quiz.html", "./shift.html", "./todo.html", "./work.html", "./fonts/NanumSquareRoundB.woff2", "./fonts/NanumSquareRoundEB.woff2", "./fonts/NanumSquareRoundR.woff2", "./fonts/skin-blackhan.woff2", "./fonts/skin-coding-b.woff2", "./fonts/skin-coding-r.woff2", "./fonts/skin-dohyeon.woff2", "./fonts/skin-gaegu.woff2", "./fonts/skin-gowun.woff2", "./fonts/skin-hahmlet.woff2", "./icon.png", "./icon-512.png", "./manifest.webmanifest"];
// 9판: 할 일 쪽(todo.html)은 인터넷이 없어도 적을 수 있게 꼭 미리 받아요(빌드 목록에 빠져도)
if (FILES.indexOf('./todo.html') < 0) FILES.push('./todo.html');
// 9판 새 공부: 창구 노선도(line.html)도 인터넷 없이 보게 꼭 미리 받아요
if (FILES.indexOf('./line.html') < 0) FILES.push('./line.html');
// 10판 테마 글꼴(fonts/skin-*.woff2, 7개 약 470KB)은 미리 받지 않아요: 고른 테마가 처음 쓸 때 받아 이 판 저장본에 넣어요(아래 asset).
// 판이 바뀌면 옛 저장본과 함께 지워지고, 다음에 쓸 때 다시 받아요. 인터넷이 없으면 그동안 NSRound로 보여요(글꼴만 바뀜, 내용은 그대로).
FILES = FILES.filter(function (f) { return f.indexOf('./fonts/skin-') !== 0; });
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
