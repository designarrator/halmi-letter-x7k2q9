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
  /* 부적 배경화면: 1080×2340, 내 글자 그림 + 힘이 되는 기운 + 이름 */
  async function wallpaper(c, NAME) {
    const T = Object.fromEntries((c.table || []).map((x) => [x.label, x])), me = T["일"]?.gan || "", base = T["월"]?.zhi || "";
    const W = 1080, H = 2340, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    const load = (src) => new Promise((r, j) => { const im = new Image(); im.onload = () => r(im); im.onerror = j; im.src = src; });
    await Promise.all([document.fonts.load('200px "HSB"'), document.fonts.load('600 60px "KoPub"')]).catch(() => {});
    g.fillStyle = "#F7EFE2"; g.fillRect(0, 0, W, H);
    const im = await load(`img/w/s/${encodeURIComponent(me + base)}.webp`).catch(() => load("img/l/L1-7.jpg"));
    const ih = 1300, sc = Math.max(W / im.width, ih / im.height), dw = im.width * sc, dh = im.height * sc;
    g.save(); g.beginPath(); g.rect(0, 0, W, ih); g.clip(); g.drawImage(im, (W - dw) / 2, (ih - dh) / 2, dw, dh); g.restore();
    const gr = g.createLinearGradient(0, ih - 360, 0, ih); gr.addColorStop(0, "rgba(247,239,226,0)"); gr.addColorStop(1, "#F7EFE2"); g.fillStyle = gr; g.fillRect(0, ih - 360, W, 360);
    const press = c.useKind === "press", u = (press ? c.help : c.useful)?.[0], u2 = (press ? c.help : c.useful)?.[1];
    g.textAlign = "center"; g.fillStyle = "#6B5A49"; g.font = '500 44px "KoPub", serif'; g.fillText("2027 丁未年, 무사히 지나가거라", W / 2, ih + 40);
    if (u) { g.fillStyle = WXC[u]; g.font = '320px "HSB", serif'; g.fillText(u, W / 2, ih + 400); g.fillStyle = "#2B2219"; g.font = '600 64px "KoPub", serif'; g.fillText(`힘이 되는 기운 ${WXN[u]}`, W / 2, ih + 520); }
    if (u2) { g.fillStyle = "#6B5A49"; g.font = '500 44px "KoPub", serif'; g.fillText(`곁들일 기운 ${WXN[u2]}`, W / 2, ih + 600); }
    [u, u2].filter(Boolean).forEach((e, i, a) => { g.fillStyle = WXC[e]; g.beginPath(); g.arc(W / 2 + (i - (a.length - 1) / 2) * 120, ih + 700, 40, 0, 7); g.fill(); });
    if (NAME) { g.fillStyle = "#2B2219"; g.font = '600 56px "KoPub", serif'; g.fillText(`우리 ${NAME}${voc(NAME)}`, W / 2, ih + 860); }
    g.save(); g.translate(W - 190, H - 250); g.rotate(-0.08); g.strokeStyle = "#B8402F"; g.lineWidth = 8; g.strokeRect(-70, -70, 140, 140); g.fillStyle = "#B8402F"; g.font = '64px "HSB", serif'; g.fillText("할미", 0, 22); g.restore();
    g.fillStyle = "#A0907D"; g.font = '36px "KoPub", serif'; g.fillText("할미약방 부적", W / 2, H - 120);
    return cv.toDataURL("image/png");
  }
  /* 목차 아래에 붙일 HTML과 버튼 연결 */
  window.dumHTML = (c) => !c?.table ? "" : `<p class="cap">할미가 같이 넣었다<br><em>덤 둘이란다.</em></p><section class="dum"><div class="dbox"><b>一 조심 달력</b><p>조심할 날, 볕 드는 날, 처방전을 다시 펴 볼 날을 폰 달력에 한 번에 넣어요. 그날 아침 9시에 할미가 한마디 해요.</p><ul class="dlist">${events(c).map((e) => `<li><span>${e.m}월 ${e.d}일</span>${esc(e.t.replace(/^할미: /, ""))}</li>`).join("")}</ul><button class="dbtn" id="ics">폰 달력에 넣기</button></div><div class="dbox"><b>二 할미 부적 배경화면</b><p>네 글자 그림에 힘이 되는 기운과 색을 얹었어요. 길게 눌러 사진에 저장하세요.</p><div class="wp"><img id="wpimg" alt="할미 부적 배경화면"></div><a class="dbtn" id="wpdl" download="halmi-bujeok.png">배경화면 받기</a></div></section>`;
  window.dumBind = (c, NAME) => {
    if (!c?.table || !document.getElementById("ics")) return;
    const ev = events(c), $ = (s) => document.querySelector(s);
    const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp/i.test(navigator.userAgent);
    $("#ics").onclick = () => {
      if (inApp) { const u = new URL("cal.html", location.href); u.search = ""; u.hash = "e=" + btoa(unescape(encodeURIComponent(JSON.stringify(ev)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); location.href = /KAKAOTALK/i.test(navigator.userAgent) ? "kakaotalk://web/openExternal?url=" + encodeURIComponent(u.href) : u.href; return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics(ev)], { type: "text/calendar;charset=utf-8" })); a.download = "halmi-2027.ics"; document.body.appendChild(a); a.click(); a.remove(); $("#ics").textContent = "달력 파일을 열어 «모두 추가»를 눌러요";
    };
    wallpaper(c, NAME).then((url) => { $("#wpimg").src = url; $("#wpdl").href = url; }).catch(() => { $("#wpimg").alt = "배경화면을 못 만들었어요"; });
  };
})();
