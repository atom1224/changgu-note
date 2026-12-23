/* 문창구 · 오프라인 도우미 (service worker)
   - 올린 판의 쪽을 기기에 저장해 두고, 인터넷이 안 될 때 저장된 판을 보여 줘요.
   - 쪽은 암호로 잠긴 채로 저장돼요. 기록 서버(다른 주소)로 가는 요청은 건드리지 않아요.
   - 처음 화면·할 일(todo.html)을 포함한 모든 쪽을 미리 받아요. 이 파일은 틀이에요. build_offline.py가 판 이름과 파일 목록을 채워 결과 폴더에 써요. */
var CACHE = 'cn-V14-20261223-2119-e6654ee8'; // 9판부터 판 번호가 앞에 붙어요(cn-V9-날짜-해시). 이름이 바뀌면 옛 판 저장본은 activate에서 지워요
var FILES = ["./index.html", "./about.html", "./admin.html", "./ask.html", "./benefit.html", "./calc.html", "./cardbook.html", "./case.html", "./desk.html", "./find.html", "./guide.html", "./line.html", "./log.html", "./lowinc.html", "./menu.html", "./move.html", "./note.html", "./quiz.html", "./search.html", "./shift.html", "./stuck.html", "./study.html", "./todo.html", "./trap.html", "./work.html", "./y2027.html", "./fonts/NanumSquareRoundB.woff2", "./fonts/NanumSquareRoundEB.woff2", "./fonts/NanumSquareRoundR.woff2", "./fonts/pretendard-v12.woff2", "./fonts/skin-blackhan.woff2", "./fonts/skin-coding-b.woff2", "./fonts/skin-coding-r.woff2", "./fonts/skin-dohyeon.woff2", "./fonts/skin-gaegu.woff2", "./fonts/skin-gowun.woff2", "./fonts/skin-hahmlet.woff2", "./books/care.bin", "./books/child.bin", "./books/csi.bin", "./books/ddact.bin", "./books/ddsup.bin", "./books/dfam.bin", "./books/dis1.bin", "./books/dis2.bin", "./books/first.bin", "./books/idol.bin", "./books/parent.bin", "./books/pension.bin", "./art/bell-arm.webp", "./art/bell-base.webp", "./art/bell-body.webp", "./art/bell-front.webp", "./art/bell-hat.webp", "./art/bell-knob.webp", "./art/bell-mail.webp", "./art/bell-moon.webp", "./art/bell-star-gold.webp", "./art/bell-star-lav.webp", "./art/bell-star-pink.webp", "./art/bell-star-sky.webp", "./art/bell-sun.webp", "./art/bell.webp", "./art/bellhappy.webp", "./art/bellsleep.webp", "./art/books.webp", "./art/bowl.webp", "./art/cal.webp", "./art/calc.webp", "./art/card.webp", "./art/chart.webp", "./art/check.webp", "./art/cin-balloon.webp", "./art/cin-cloud1-day.webp", "./art/cin-cloud1-dusk.webp", "./art/cin-cloud1-night.webp", "./art/cin-cloud2-day.webp", "./art/cin-cloud2-dusk.webp", "./art/cin-cloud2-night.webp", "./art/cin-far-day.webp", "./art/cin-far-dusk.webp", "./art/cin-far-night.webp", "./art/cin-mid-day.webp", "./art/cin-mid-dusk.webp", "./art/cin-mid-night.webp", "./art/cin-moon.webp", "./art/cin-near-day.webp", "./art/cin-near-dusk.webp", "./art/cin-near-night.webp", "./art/cin-propr-day.webp", "./art/cin-propr-dusk.webp", "./art/cin-propr-night.webp", "./art/cin-sun.webp", "./art/cin-sunray.webp", "./art/cin-town-day.webp", "./art/cin-town-dusk.webp", "./art/cin-town-night.webp", "./art/clip.webp", "./art/clock.webp", "./art/cone.webp", "./art/counter.webp", "./art/dia-cloudd.webp", "./art/dia-cloudn.webp", "./art/dia-crater.webp", "./art/dia-dimple.webp", "./art/dia-moon.webp", "./art/dia-rays.webp", "./art/dia-ringb.webp", "./art/dia-ringf.webp", "./art/dia-sun.webp", "./art/dry-cloud.webp", "./art/dry-day.webp", "./art/dry-dusk.webp", "./art/dry-moonball.webp", "./art/dry-night.webp", "./art/dry-sea-day.webp", "./art/dry-sea-dusk.webp", "./art/dry-sea-night.webp", "./art/dry-stamp.webp", "./art/flag.webp", "./art/folder.webp", "./art/gear.webp", "./art/gift.webp", "./art/glass.webp", "./art/info.webp", "./art/lifebuoy.webp", "./art/lock.webp", "./art/mail.webp", "./art/medal.webp", "./art/megaphone.webp", "./art/monitor.webp", "./art/moon.webp", "./art/note.webp", "./art/palette.webp", "./art/phone.webp", "./art/pick-cinema.webp", "./art/pick-classic.webp", "./art/pick-dial.webp", "./art/pick-diary.webp", "./art/pick-tactile.webp", "./art/question.webp", "./art/rocket.webp", "./art/sheet.webp", "./art/sub-act.webp", "./art/sub-aid.webp", "./art/sub-baby.webp", "./art/sub-card.webp", "./art/sub-care.webp", "./art/sub-dev.webp", "./art/sub-kid.webp", "./art/sub-pen.webp", "./art/sub-reg.webp", "./art/sub-svc.webp", "./art/sub-teen.webp", "./art/sun.webp", "./art/tac-groove-n.webp", "./art/tac-groove.webp", "./art/tac-jelly-n.webp", "./art/tac-jelly.webp", "./art/tac-jelly2-n.webp", "./art/tac-jelly2.webp", "./art/tac-key-cream-n.webp", "./art/tac-key-cream.webp", "./art/tac-knob-n.webp", "./art/tac-knob.webp", "./art/tac-pip-a-n.webp", "./art/tac-pip-a.webp", "./art/tac-pip-b-n.webp", "./art/tac-pip-b.webp", "./art/tac-pip-c-n.webp", "./art/tac-pip-c.webp", "./art/tac-pop-a-n.webp", "./art/tac-pop-a.webp", "./art/tac-pop-b-n.webp", "./art/tac-pop-b.webp", "./art/tac-pop-c-n.webp", "./art/tac-pop-c.webp", "./art/tac-ring-n.webp", "./art/tac-ring.webp", "./art/talk.webp", "./art/target.webp", "./art/tea.webp", "./art/train.webp", "./art/truck.webp", "./icon.png", "./icon-512.png", "./manifest.webmanifest"];
// 9판: 할 일 쪽(todo.html)은 인터넷이 없어도 적을 수 있게 꼭 미리 받아요(빌드 목록에 빠져도)
// 코드 리뷰(12-10): 꼭 있어야 하는 쪽(빌드 목록에 실제로 든 것만). 새 판을 깔 때 이 쪽을 새로도 못 받고 옛 저장본에도 없으면 새 판을 깔지 않아요(옛 판이 그대로 일해요)
var CORE = ['./index.html', './todo.html', './log.html'].filter(function (f) { return FILES.indexOf(f) >= 0; });
if (FILES.indexOf('./todo.html') < 0) FILES.push('./todo.html');
// 9판 새 공부: 창구 노선도(line.html)도 인터넷 없이 보게 꼭 미리 받아요
if (FILES.indexOf('./line.html') < 0) FILES.push('./line.html');
// 10판 테마 글꼴(fonts/skin-*.woff2, 7개 약 470KB)은 미리 받지 않아요: 고른 테마가 처음 쓸 때 받아 이 판 저장본에 넣어요(아래 asset).
// 판이 바뀌면 옛 저장본과 함께 지워지고, 다음에 쓸 때 다시 받아요. 인터넷이 없으면 그동안 NSRound로 보여요(글꼴만 바뀜, 내용은 그대로).
FILES = FILES.filter(function (f) { return f.indexOf('./fonts/skin-') !== 0; });
// V10.3 지침 찾기 12권: 잠근 권 자료 books/*.bin(합쳐 몇 MB)도 목록에 들어 있어 미리 받아요. 꼭 있어야 하는 쪽(CORE)은 아니라서,
// 깔리는 도중 못 받으면 옛 판 저장본에서 베껴 오고(oldCopy, 그 판의 salt가 파일 안에 있어 그대로 풀려요) 그것도 없으면 빈 채로 깔려요.
// 빈 권은 지침 찾기가 쓸 때 asset()으로 받아 이 판 저장본에 넣어요.
var WAIT = 3000; // 쪽(HTML)은 3초까지 새 판을 기다리고, 늦으면 저장된 판

function oldCopy(f) { // 옛 판 저장본(다른 cn- 칸)에 있는 같은 파일. 없으면 null
  var url = new URL(f, self.location.href).href;
  return caches.keys().then(function (ks) {
    ks = ks.filter(function (k) { return k.indexOf('cn-') === 0 && k !== CACHE; });
    return ks.reduce(function (p, k) {
      return p.then(function (hit) {
        return hit || caches.open(k).then(function (c) { return c.match(url, { ignoreSearch: true }); }).catch(function () { return null; });
      });
    }, Promise.resolve(null));
  }).catch(function () { return null; });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // 하나가 실패해도 나머지는 저장해요. 못 받은 파일은 옛 판 저장본에서 베껴 와요(깔리는 도중 인터넷이 끊겨도 그 쪽이 비지 않게).
    return Promise.all(FILES.map(function (f) {
      return fetch(new Request(f, { cache: 'reload' })).then(function (r) {
        if (!r.ok) return false;
        return c.put(f, r).then(function () { return true; });
      }).catch(function () { return false; }).then(function (done) {
        if (done) return true;
        return oldCopy(f).then(function (hit) {
          if (!hit) return false;
          return c.put(f, hit).then(function () { return true; }, function () { return false; });
        });
      });
    })).then(function (res) {
      // 꼭 있어야 하는 쪽이 새 저장본에 없으면 여기서 멈춰요: 이 판은 깔리지 않고(activate가 옛 저장본을 지우지 않음) 다음에 열 때 다시 해 봐요
      var miss = CORE.filter(function (f) { return !res[FILES.indexOf(f)]; });
      if (miss.length) throw new Error('core missing: ' + miss.join(' '));
    });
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
  var saved = null; // 새로 받은 쪽을 저장본에 넣는 일
  var net = fetch(req, { cache: 'no-cache' }).then(function (r) {
    if (r && r.ok && r.type === 'basic') {
      var copy = r.clone();
      saved = caches.open(CACHE).then(function (c) { return c.put(key(req), copy); }).catch(function () {});
    }
    return r;
  });
  // 3초를 넘겨 저장본으로 답한 뒤에 늦게 온 새 쪽도 끝까지 저장해요(다음에 열 때는 새 판). 여기서 미리 붙들어 둬야 해요:
  // 답한 뒤에 e.waitUntil을 부르면 이미 끝난 이벤트라 예외가 나고, 서비스워커가 먼저 꺼지면 저장이 안 돼요
  e.waitUntil(net.then(function () { return saved; }, function () {}));
  var timer = new Promise(function (ok) { setTimeout(ok, WAIT); });
  return Promise.race([net.catch(function () { return null; }), timer.then(function () { return null; })])
    .then(function (r) {
      if (r && r.ok) return r;
      return fromCache(req).then(function (hit) {
        if (hit) return hit;  // 늦거나, 끊겼거나, 서버가 오류(404·5xx)를 주면 저장된 쪽
        return r || net;      // 저장된 게 없으면 받은 그대로(오류 쪽), 아직 안 왔으면 계속 기다려요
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
  if (/\/sw\.js$/.test(u.pathname)) return; // 새 판이 왔는지 묻는 요청(home.html)은 저장본으로 답하면 안 돼요(V13.2)
  var isPage = req.mode === 'navigate' || /\.html$/.test(u.pathname) || u.pathname.charAt(u.pathname.length - 1) === '/';
  e.respondWith(isPage ? page(e) : asset(req));
});
