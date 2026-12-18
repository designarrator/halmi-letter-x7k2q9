/* 12/19 다혜 Go: 상세페이지가 약속한 덤 둘(조심 달력·부적 배경화면)을 결제 뒤 화면에서 준다.
   yakbang2.html의 P3(예전 가짜 결제 흐름)에서 옮김. 날짜는 처방전과 같은 값(chart.sum)을 쓴다 */
(() => {
  const WXC = { 木: "#5E9C8F", 火: "#D9705A", 土: "#C9A25B", 金: "#9A948C", 水: "#4E5A7A" }, WXN = { 木: "나무", 火: "불", 土: "흙", 金: "쇠", 水: "물" };
  const hasJ = (w) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c % 28 > 0; };
  const voc = (w) => (/[가-힣]$/.test(String(w)) ? (hasJ(w) ? "아" : "야") : "");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const yOf = (m) => (m >= 2 ? 2027 : 2028), md = (s) => String(s).split("/").map(Number);
  /* 조심할 날(처방전 8첩과 같은 날) · 좋은 날 · 다시 펴 볼 날(첫 조심할 날 일주일 전, 서버 요지와 같은 셈) */
  function events(c) {
    const S = c.sum || {}, out = [], SAY = ["오늘은 말을 아껴라. 하고 싶은 말은 내일 해도 늦지 않다.", "오늘은 큰 도장은 미뤄라.", "오늘은 일찍 들어가 쉬거라. 몸이 먼저다."];
    const caution = S.caution?.length ? S.caution : (c.caution || []).slice(0, 2);
    let k = 0;
    for (const g of caution) for (const ds of g.days || []) { const [m, d] = md(ds); if (m && d) out.push({ y: yOf(m), m, d, t: `할미: ${SAY[k++ % SAY.length]}`, bad: 1 }); }
    for (const g of S.goodDays || []) for (const ds of (g.days || []).slice(0, 2)) { const [m, d] = md(ds); if (m && d) out.push({ y: yOf(m), m, d, t: "할미: 오늘은 볕 드는 날이다. 미뤄 둔 일을 꺼내 보거라." }); }
    if (!(S.goodDays || []).some((g) => g.days?.length)) for (const l of S.good || []) { const n = parseInt(String(l)); if (n) out.push({ y: yOf(n), m: n, d: 1, t: "할미: 이달은 볕 드는 달이다. 미뤄 둔 일을 꺼내 보거라." }); }
    const key = (e) => new Date(e.y, e.m - 1, e.d);
    out.sort((a, b) => key(a) - key(b));
    const first = out.find((e) => e.bad);
    if (first) { const r = new Date(first.y, first.m - 1, first.d - 7); out.push({ y: r.getFullYear(), m: r.getMonth() + 1, d: r.getDate(), t: "할미: 처방전을 다시 펴 볼 날이다. 다음 주가 조심할 때란다." }); }
    return out.sort((a, b) => key(a) - key(b)).map(({ bad, ...e }) => e);
  }
  function ics(ev) {
    const p = (n) => String(n).padStart(2, "0"), ymd = (e, plus = 0) => { const t = new Date(e.y, e.m - 1, e.d + plus); return `${t.getFullYear()}${p(t.getMonth() + 1)}${p(t.getDate())}`; };
    const link = location.href.split("#")[0], now = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//halmi-yakbang//KO", "CALSCALE:GREGORIAN", "X-WR-CALNAME:할미약방 2027"];
    ev.forEach((e, i) => L.push("BEGIN:VEVENT", `UID:halmi-${ymd(e)}-${i}@yakbang`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${ymd(e)}`, `DTEND;VALUE=DATE:${ymd(e, 1)}`, `SUMMARY:${e.t}`, `DESCRIPTION:할미 처방전 다시 열기 ${link}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${e.t}`, "TRIGGER:PT9H", "END:VALARM", "END:VEVENT"));
    L.push("END:VCALENDAR");
    return L.join("\r\n");
  }
  /* 부적 배경화면(12/19 다혜 «안 예쁨» → 다시): 1080×2340. 뒤는 같은 그림을 번지게 깔고(시계 자리),
     가운데 둥근 창에 내 글자 그림을 선명하게, 그 아래 노란 부적 종이에 힘이 되는 기운 글자를 붓글씨로 */
  async function wallpaper(c, NAME) {
    const T = Object.fromEntries((c.table || []).map((x) => [x.label, x])), me = T["일"]?.gan || "", base = T["월"]?.zhi || "";
    const W = 1080, H = 2340, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    const load = (src) => new Promise((r, j) => { const im = new Image(); im.onload = () => r(im); im.onerror = j; im.src = src; });
    await Promise.all([document.fonts.load('200px "HSB"'), document.fonts.load('600 60px "KoPub"')]).catch(() => {});
    const im = await load(`img/s/${encodeURIComponent(me + base)}.jpg`).catch(() => load(`img/w/s/${encodeURIComponent(me + base)}.webp`)).catch(() => load("img/l/L1-7.jpg"));
    const cover = (x, y, w, h) => { const s = Math.max(w / im.width, h / im.height); g.drawImage(im, x + (w - im.width * s) / 2, y + (h - im.height * s) / 2, im.width * s, im.height * s); };
    /* 1) 번진 뒷그림: 아주 작게 줄였다 키우면 어느 브라우저든 고르게 번진다 */
    if ("filter" in g) { g.save(); g.filter = "blur(48px) saturate(1.1)"; g.translate(-120, -120); { const s = Math.max((W + 240) / im.width, (H + 240) / im.height); g.drawImage(im, (W + 240 - im.width * s) / 2, (H + 240 - im.height * s) / 2, im.width * s, im.height * s); } g.restore(); }
    else { /* 번짐 필터가 없는 브라우저: 두 번 줄였다 키운다 */ const a1 = document.createElement("canvas"); a1.width = 54; a1.height = 117; const a2 = a1.getContext("2d"); const s0 = Math.max(54 / im.width, 117 / im.height); a2.drawImage(im, (54 - im.width * s0) / 2, (117 - im.height * s0) / 2, im.width * s0, im.height * s0); const b1 = document.createElement("canvas"); b1.width = 27; b1.height = 58; b1.getContext("2d").drawImage(a1, 0, 0, 27, 58); g.imageSmoothingQuality = "high"; g.drawImage(b1, 0, 0, W, H); }
    const dk = g.createLinearGradient(0, 0, 0, H); dk.addColorStop(0, "rgba(30,22,16,.30)"); dk.addColorStop(.45, "rgba(30,22,16,.10)"); dk.addColorStop(1, "rgba(30,22,16,.45)"); g.fillStyle = dk; g.fillRect(0, 0, W, H);
    /* 2) 둥근 창(위가 둥근 문틀) */
    const fx = 150, fw = 780, fy = 860, fh = 860, r = fw / 2;
    const arch = (inset) => { g.beginPath(); g.moveTo(fx + inset, fy + fh - inset); g.lineTo(fx + inset, fy + r); g.arc(fx + fw / 2, fy + r, r - inset, Math.PI, 0); g.lineTo(fx + fw - inset, fy + fh - inset); g.closePath(); };
    g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 60; g.shadowOffsetY = 20; arch(-18); g.fillStyle = "#F4E7CF"; g.fill(); g.restore();
    g.save(); arch(0); g.clip(); cover(fx, fy, fw, fh); g.restore();
    g.lineWidth = 4; g.strokeStyle = "#B8402F"; arch(-8); g.stroke();
    /* 3) 부적 종이: 노란 한지, 붉은 두 줄 테, 붓글씨 기운 글자 */
    const u = (c.useKind === "press" ? c.help : c.useful)?.[0], u2 = (c.useKind === "press" ? c.help : c.useful)?.[1];
    const px = 390, pw = 300, py = 1580, ph = 520;
    g.save(); g.translate(px + pw / 2, py + ph / 2); g.rotate(-0.035); g.translate(-pw / 2, -ph / 2);
    g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = "#EBCB6E"; g.fillRect(0, 0, pw, ph); g.shadowColor = "transparent";
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "255,250,225" : "150,110,40"},${Math.random() * .12})`; g.fillRect(Math.random() * pw, Math.random() * ph, 1 + Math.random() * 3, 1 + Math.random() * 10); }
    g.strokeStyle = "#B8402F"; g.lineWidth = 6; g.strokeRect(18, 18, pw - 36, ph - 36); g.lineWidth = 2; g.strokeRect(30, 30, pw - 60, ph - 60);
    g.textAlign = "center"; g.fillStyle = "#A8321F";
    g.font = '40px "HSB", serif'; g.fillText("丁未", pw / 2, 92);
    if (u) { g.font = '210px "HSB", serif'; g.fillText(u, pw / 2, 320); }
    g.font = '600 34px "KoPub", serif'; g.fillStyle = "#7A2A1E"; g.fillText(u ? `${WXN[u]}${u2 ? `·${WXN[u2]}` : ""} 기운` : "무사히", pw / 2, 392);
    g.font = '500 26px "KoPub", serif'; g.fillText("무사히 지나가거라", pw / 2, 448);
    g.restore();
    /* 4) 이름과 할미 도장 */
    g.textAlign = "center"; g.fillStyle = "#FFF4E2"; g.font = '600 40px "KoPub", serif'; g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 12;
    if (NAME) g.fillText(`우리 ${NAME}${voc(NAME)}, 2027 丁未年`, W / 2, 790);
    g.shadowColor = "transparent";
    g.save(); g.translate(px + pw + 70, py + ph - 10); g.rotate(-0.12); g.fillStyle = "#B8402F"; g.fillRect(-52, -52, 104, 104); g.fillStyle = "#F4E7CF"; g.font = '700 40px "KoPub", serif'; g.fillText("할미", 0, 14); g.restore();
    return cv.toDataURL("image/jpeg", 0.92);
  }
  /* 목차 아래에 붙일 HTML과 버튼 연결.
     12/19 다혜 «파일 받고 어떻게 넣는지 모르겠다» → 폰마다 넣는 길을 단계로 보여 준다.
     아이폰: 서버 달력 주소를 열면 «모두 추가» 창이 바로 뜬다. 안드로이드: 날짜마다 구글 캘린더 «저장»(구글 캘린더 앱은 파일을 못 읽음), 삼성 캘린더는 파일로 한 번에 */
  const ICS = (id) => `https://ddtmqpcrfrvdwxtpcsfb.supabase.co/functions/v1/halmi?ics=${id}`;
  const RID = () => new URLSearchParams(location.search).get("id") || window.RID || "";
  const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), AND = /Android/i.test(UA), KAKAO = /KAKAOTALK/i.test(UA), INAPP = /Instagram|FBAN|FBAV|NAVER\(inapp|Line\//i.test(UA);
  const p2 = (n) => String(n).padStart(2, "0"), ymd = (e, k = 0) => { const d = new Date(e.y, e.m - 1, e.d + k); return `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`; };
  const gcal = (e) => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.t)}&dates=${ymd(e)}/${ymd(e, 1)}&details=${encodeURIComponent("할미 처방전 다시 열기 " + location.href.split("#")[0])}`;
  const steps = (a) => `<ol class="dstep">${a.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  window.dumHTML = (c) => {
    if (!c?.table) return ""; const ev = events(c), id = RID(), ics = ICS(id), done = JSON.parse(localStorage.getItem("dum_g_" + id) || "[]");
    const row = (e, i) => `<li><span>${e.m}월 ${e.d}일</span><em>${esc(e.t.replace(/^할미: /, ""))}</em>${AND || !IOS ? `<a class="dadd${done.includes(i) ? " ok" : ""}" data-i="${i}" href="${gcal(e)}" target="_blank" rel="noopener">${done.includes(i) ? "넣음" : "넣기"}</a>` : ""}</li>`;
    let how;
    if (INAPP) how = `<p class="dwarn">이 앱 안에서는 달력이 안 열려요. 오른쪽 위 <b>⋯</b>를 눌러 <b>다른 브라우저로 열기</b>를 고른 뒤, 거기서 이 처방전을 다시 열어 주세요.</p>`;
    else if (IOS) how = steps([`아래 <b>아이폰 캘린더에 넣기</b>를 눌러요.${KAKAO ? " (사파리로 열려요)" : ""}`, `«캘린더 이벤트 ${ev.length}개» 창이 뜨면 오른쪽 위 <b>모두 추가</b>를 눌러요.`, "넣을 캘린더를 고르면 끝이에요. 그날 아침 9시에 할미 알림이 와요."]) + `<a class="dbtn" id="ics" href="${KAKAO ? "kakaotalk://web/openExternal?url=" + encodeURIComponent(ics) : ics}">아이폰 캘린더에 넣기</a>`;
    else if (AND) how = steps(["날짜 옆 <b>넣기</b>를 눌러요.", "구글 캘린더가 열리면 오른쪽 위 <b>저장</b>을 눌러요.", "뒤로 가기로 돌아와 다음 날짜도 넣어요. 넣은 날은 <b>넣음</b>으로 바뀌어요."]) + `<p class="dsub">삼성 캘린더를 쓰면 한 번에 넣을 수 있어요. <a href="${ics}" download="halmi-2027.ics">달력 파일 받기</a>를 누르고, 위에서 내려오는 알림의 <b>halmi-2027.ics</b>를 눌러 <b>캘린더</b>를 고른 뒤 <b>저장</b>하세요.</p>`;
    else how = steps(["폰으로 이 처방전을 열면 가장 쉬워요.", `컴퓨터라면 <a href="${ics}" download="halmi-2027.ics">달력 파일 받기</a>를 눌러 받은 파일을 열고 <b>추가</b>를 눌러요.`, "구글 캘린더를 쓰면 날짜 옆 <b>넣기</b>로 하나씩 넣어요."]);
    return `<p class="cap">할미가 같이 넣었다<br><em>덤 둘이란다.</em></p><section class="dum"><div class="dbox"><b>一 조심 달력</b><p>조심할 날, 볕 드는 날, 처방전을 다시 펴 볼 날 ${ev.length}개를 폰 달력에 넣어 두면 그날 할미가 알려 줘요.</p>${how}<p class="dsub">들어가는 날</p><ul class="dlist">${ev.map(row).join("")}</ul></div><div class="dbox"><b>二 할미 부적 배경화면</b><p>네 글자 그림에 힘이 되는 기운을 얹은 잠금화면이에요.</p><div class="wp"><img id="wpimg" alt="할미 부적 배경화면"></div>${steps(IOS ? ["그림을 <b>길게 눌러</b> <b>사진 앱에 저장</b>을 골라요.", "사진 앱에서 그림을 열고 <b>공유</b> → <b>배경화면으로 사용</b>을 눌러요."] : ["<b>배경화면 받기</b>를 눌러 저장해요.", "갤러리에서 그림을 열고 <b>⋮</b> → <b>배경화면으로 설정</b> → <b>잠금화면</b>을 골라요."])}<a class="dbtn" id="wpdl" download="halmi-bujeok.jpg">배경화면 받기</a></div></section>`;
  };
  window.dumBind = (c, NAME) => {
    if (!c?.table || !document.querySelector(".dum")) return;
    const id = RID(), $ = (s) => document.querySelector(s);
    document.querySelectorAll(".dadd").forEach((a) => a.addEventListener("click", () => { const k = "dum_g_" + id, d = JSON.parse(localStorage.getItem(k) || "[]"); if (!d.includes(+a.dataset.i)) localStorage.setItem(k, JSON.stringify([...d, +a.dataset.i])); a.classList.add("ok"); a.textContent = "넣음"; }));
    wallpaper(c, NAME).then((url) => { $("#wpimg").src = url; $("#wpdl").href = url; }).catch(() => { $("#wpimg").alt = "배경화면을 못 만들었어요"; });
  };
})();
