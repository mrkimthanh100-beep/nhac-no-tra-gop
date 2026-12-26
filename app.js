if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
const g = id => document.getElementById(id);
let list = [];
try { list = JSON.parse(localStorage.getItem('sogop') || '[]'); if (!Array.isArray(list)) list = []; } catch(e) { list = []; }
let tab = 'all';
const store = () => { try { localStorage.setItem('sogop', JSON.stringify(list)); } catch(e) {} };
const curMonth = () => { const n = new Date(); return `${n.getFullYear()}-${n.getMonth()+1}`; };
const getCStat = x => (x.cMonth === curMonth() && x.cStat) ? x.cStat : 'no';

try {
  const c = document.createElement('canvas'); c.width = 180; c.height = 180;
  const x = c.getContext('2d'), gr = x.createLinearGradient(0,0,180,180);
  gr.addColorStop(0,'#0a66ff'); gr.addColorStop(1,'#003db8');
  x.fillStyle = gr; x.fillRect(0,0,180,180);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'bold 76px -apple-system,sans-serif'; x.fillText('₫',90,78);
  x.font = 'bold 24px -apple-system,sans-serif'; x.fillText('TRẢ GÓP',90,140);
  g('appIcon').href = c.toDataURL('image/png');
} catch(e) {}

function playAlert() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.22, 0.44].forEach(t => {
      const o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      gn.gain.setValueAtTime(0.3, ctx.currentTime + t);
      gn.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + t + 0.18);
      o.connect(gn); gn.connect(ctx.destination);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.18);
    });
  } catch(e) {}
}

function loadLogo() {
  try { const img = localStorage.getItem('sogop_logo'); if (img) { g('logoBox').classList.add('ok'); g('logoBox').innerHTML = `<img src="${img}" alt="Logo"/>`; } } catch(e) {}
}
function pickLogo(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = ev => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas'), s = Math.min(160/i.width, 160/i.height, 1);
      c.width = i.width*s; c.height = i.height*s;
      c.getContext('2d').drawImage(i,0,0,c.width,c.height);
      try { localStorage.setItem('sogop_logo', c.toDataURL('image/png')); } catch(err) {}
      loadLogo();
    };
    i.src = ev.target.result;
  };
  r.readAsDataURL(f);
}

function only10(el) { el.value = el.value.replace(/\D/g,'').slice(0,10); }
function fmtMoney(el) { const r = el.value.replace(/\D/g,''); el.value = r ? r.replace(/\B(?=(\d{3})+(?!\d))/g,'.') : ''; }
function toggleType() {
  const c = g('type').value === 'Vay tiền mặt';
  g('grp-sp').style.display = c ? 'none' : 'block';
  g('grp-cash').style.display = c ? 'block' : 'none';
}
function daysLeft(d) {
  const n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const l1 = new Date(n.getFullYear(), n.getMonth()+1, 0).getDate();
  let nx = new Date(n.getFullYear(), n.getMonth(), Math.min(d||1, l1));
  if (nx < t) { const l2 = new Date(n.getFullYear(), n.getMonth()+2, 0).getDate(); nx = new Date(n.getFullYear(), n.getMonth()+1, Math.min(d||1, l2)); }
  return Math.round((nx - t) / 86400000);
}
function setTab(t) { tab = t; ['all','due','done'].forEach(k => g('t-'+k).classList.toggle('on', k===t)); draw(); }
function setCStat(id, st) { const x = list.find(i => i.id === id); if (x) { x.cStat = st; x.cMonth = curMonth(); store(); draw(); } }
function fmtRef(x) {
  let s = x.refName || '';
  if (x.refRel) s += (s ? ` (${x.refRel})` : x.refRel);
  if (x.tel2) s += (s ? ` - ${x.tel2}` : x.tel2);
  return s;
}

function draw() {
  const k = g('q').value.toLowerCase().trim();
  const all = list.map(x => ({ ...x, dl: daysLeft(+x.day), ok: +x.paid >= +x.total, cs: getCStat(x) }));
  const act = all.filter(x => !x.ok), dueSoon = act.filter(x => x.dl <= 3), needCall = dueSoon.filter(x => x.cs !== 'ok');
  g('s1').innerText = act.length; g('s2').innerText = dueSoon.length; g('s3').innerText = needCall.length;

  if (needCall.length) {
    g('alertBox').style.display = 'block';
    g('alertTxt').innerHTML = `Chị Nhi đã liên hệ khách: ${needCall.map(x => `<b>${x.name}</b> (${x.cs==='tb'?'Thuê bao':'Chưa liên lạc'})`).join(', ')} chưa?`;
  } else g('alertBox').style.display = 'none';

  let arr = tab==='due' ? dueSoon : (tab==='done' ? all.filter(x => x.ok) : all);
  if (k) arr = arr.filter(x => ((x.name||'')+(x.addr||'')+(x.hd||'')+(x.cty||'')+(x.tel||'')+(x.tel2||'')+(x.refName||'')).toLowerCase().includes(k));
  arr.sort((a,b) => (a.ok - b.ok) || ((a.cs==='ok') - (b.cs==='ok')) || (a.dl - b.dl));

  if (!arr.length) { g('list').innerHTML = '<div class="emp">Chưa có hợp đồng nào trong mục này.<br>Bấm <b>+ Thêm khách</b> ở góc trên để tạo mới.</div>'; return; }
  g('list').innerHTML = arr.map(x => {
    let cls = 'card', bg = `<span class="bg bk1">Còn ${x.dl} ngày</span>`;
    if (x.ok) { cls+=' done'; bg='<span class="bg bg1">Đã tất toán</span>'; }
    else if (x.dl===0) { cls+=' today'; bg='<span class="bg br1">Đóng hôm nay</span>'; }
    else if (x.dl<=3) { cls+=' soon'; bg=`<span class="bg bo1">Còn ${x.dl} ngày</span>`; }
    const pct = Math.min(100, Math.round((+x.paid / Math.max(1,+x.total))*100));
    const dt = x.type==='Vay tiền mặt' ? (x.loanAmt ? `Vay ${x.loanAmt}đ` : 'Vay tiền mặt') : (x.sp ? `Mua: ${x.sp}` : 'Mua góp SP');
    const refTxt = fmtRef(x);
    const cstatHtml = !x.ok ? `<div class="cstat"><button class="csb ${x.cs==='ok'?'on-ok':''}" onclick="setCStat('${x.id}','ok')">✅ Đã liên lạc</button><button class="csb ${x.cs==='no'?'on-no':''}" onclick="setCStat('${x.id}','no')">⏳ Chưa liên lạc</button><button class="csb ${x.cs==='tb'?'on-tb':''}" onclick="setCStat('${x.id}','tb')">📵 Thuê bao</button></div>` : '';
    return `<div class="${cls}"><div onclick="edit('${x.id}')"><div class="ctop"><div><div class="cn">${x.name}</div>${x.cty?`<div class="cty">${x.cty}</div>`:''}<div class="cs">HĐ: ${x.hd} • ${dt}</div></div>${bg}</div><div class="mb"><div><span>Đóng mỗi kỳ (Ngày ${x.day})</span><strong>${x.monthly?x.monthly+'đ':'Chưa nhập'}</strong></div><div class="r"><span>Còn nợ / Lãi suất</span><strong>${x.debtAmt?x.debtAmt+'đ':'—'}${x.rate?' • '+x.rate:''}</strong></div></div><div class="mt"><div><span>SĐT khách</span><strong>${x.tel}</strong></div>${x.buy?`<div><span>Ngày mua / vay</span><strong>${x.buy}</strong></div>`:''}${x.type==='Mua góp SP'&&x.prepay?`<div><span>Đã trả trước</span><strong>${x.prepay}đ</strong></div>`:''}${x.addr?`<div class="full"><span>Địa chỉ</span><strong>${x.addr}</strong></div>`:''}${refTxt?`<div class="full"><span>Người thân dự phòng</span><strong>${refTxt}</strong></div>`:''}</div><div class="pw"><div class="pt"><span>Tiến độ góp</span><span>${x.paid} / ${x.total} kỳ (${pct}%)</span></div><div class="pb"><div class="pf" style="width:${pct}%"></div></div></div></div>${cstatHtml}<div class="acts"><a class="act ac" href="tel:${x.tel}">Gọi khách</a><a class="act az" href="https://zalo.me/${x.tel}" target="_blank">Nhắn Zalo</a>${x.tel2?`<a class="act ac" style="background:#f0fdf4" href="tel:${x.tel2}">Gọi người thân</a>`:''}${!x.ok?`<button class="act ap" onclick="plus('${x.id}')">Đã đóng (+1 kỳ)</button>`:''}<button class="act al" onclick="calOne('${x.id}')">Lịch nhắc riêng</button></div></div>`;
  }).join('');
}

function openForm() { g('f').reset(); g('cid').value=''; g('err').style.display='none'; g('mTitle').innerText='Thêm khách hàng'; g('btnDel').style.display='none'; toggleType(); g('m').style.display='block'; }
function closeForm() { g('m').style.display='none'; }

function save(e) {
  e.preventDefault();
  const t1 = g('tel').value.trim(), t2 = g('tel2').value.trim();
  if (t1.length !== 10) { g('err').innerText='SĐT người vay bắt buộc đúng 10 số!'; g('err').style.display='block'; return; }
  if (t2 && t2.length !== 10) { g('err').innerText='SĐT người thân bắt buộc đúng 10 số!'; g('err').style.display='block'; return; }
  g('err').style.display='none';
  const id = g('cid').value || Date.now().toString();
  const old = list.find(x => x.id === id) || {};
  const obj = { ...old, id, name:g('cname').value.trim(), dob:g('dob').value, addr:g('addr').value.trim(), refName:g('refName').value.trim(), refRel:g('refRel').value.trim(), cty:g('cty').value.trim(), hd:g('hd').value.trim(), type:g('type').value, sp:g('sp').value.trim(), prepay:g('prepay').value.trim(), loanAmt:g('loanAmt').value.trim(), debtAmt:g('debtAmt').value.trim(), rate:g('rate').value.trim(), monthly:g('monthly').value.trim(), tel:t1, tel2:t2, buy:g('buy').value, day:+g('day').value, total:+g('total').value, paid:+g('paid').value||0 };
  const i = list.findIndex(x => x.id === id);
  if (i >= 0) list[i] = obj; else list.push(obj);
  store(); closeForm(); draw();
}

function edit(id) {
  const x = list.find(i => i.id === id); if (!x) return;
  g('err').style.display='none'; g('cid').value=x.id; g('cname').value=x.name||''; g('dob').value=x.dob||''; g('addr').value=x.addr||''; g('refName').value=x.refName||''; g('refRel').value=x.refRel||''; g('cty').value=x.cty||''; g('hd').value=x.hd||''; g('type').value=x.type||'Mua góp SP'; toggleType(); g('sp').value=x.sp||''; g('prepay').value=x.prepay||''; g('loanAmt').value=x.loanAmt||''; g('debtAmt').value=x.debtAmt||''; g('rate').value=x.rate||''; g('monthly').value=x.monthly||''; g('tel').value=x.tel||''; g('tel2').value=x.tel2||''; g('buy').value=x.buy||''; g('day').value=x.day||''; g('total').value=x.total||''; g('paid').value=x.paid||0;
  g('mTitle').innerText='Sửa thông tin khách'; g('btnDel').style.display='block'; g('m').style.display='block';
}
function del() { if (confirm('Xóa khách hàng này khỏi danh sách?')) { list = list.filter(x => x.id !== g('cid').value); store(); closeForm(); draw(); } }
function plus(id) { const x = list.find(i => i.id === id); if (x && x.paid < x.total) { x.paid++; x.cStat = 'no'; store(); draw(); } }

function buildEvents(items) {
  const byDay = {}; items.forEach(x => { const d = +x.day; if (!byDay[d]) byDay[d] = []; byDay[d].push(x); });
  const n = new Date(), p = v => String(v).padStart(2,'0'); let out = [];
  Object.keys(byDay).forEach(dayStr => {
    const day = +dayStr, grp = byDay[day];
    let due = new Date(n.getFullYear(), n.getMonth(), Math.min(day, 28));
    if (due < n) due = new Date(n.getFullYear(), n.getMonth()+1, Math.min(day, 28));
    const rem = new Date(due.getTime() - 3 * 86400000);
    const d = `${rem.getFullYear()}${p(rem.getMonth()+1)}${p(rem.getDate())}`;
    const cnt = Math.max(...grp.map(x => Math.max(1, x.total - x.paid)));
    const title = `Chị Nhi đã liên hệ khách ${grp.map(x => x.name).join(', ')} chưa?`;
    const desc = grp.map((x, idx) => `${idx+1}. ${x.name} [${getCStat(x)==='tb'?'Thuê bao':'Chưa liên lạc'}] | HĐ: ${x.hd} (${x.cty||'TC'}) | Đóng: ${x.monthly||''}đ ngày ${x.day} | SĐT: ${x.tel}${x.addr?' | ĐC: '+x.addr:''}${fmtRef(x)?' | Người thân: '+fmtRef(x):''}`).join('\\n');
    const ev = (h, lbl) => `BEGIN:VEVENT\r\nSUMMARY:${title} (${lbl})\r\nDESCRIPTION:${desc}\r\nDTSTART:${d}T${h}0000\r\nDTEND:${d}T${h}1500\r\nRRULE:FREQ=MONTHLY;COUNT=${cnt}\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:${title}\r\nEND:VALARM\r\nEND:VEVENT`;
    out.push(ev('10','10h sáng'), ev('15','3h chiều'));
  });
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\n${out.join('\r\n')}\r\nEND:VCALENDAR`;
}
function downloadIcs(ics, fname) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], {type:'text/calendar;charset=utf-8'})); a.download = fname; a.click(); }
function calOne(id) { const x = list.find(i => i.id === id); if (x) downloadIcs(buildEvents([x]), `nhac-${x.hd}.ics`); }
function syncAllCal() { const act = list.filter(x => +x.paid < +x.total && getCStat(x) !== 'ok'); if (!act.length) return alert('Tất cả khách đang góp đều đã liên lạc xong!'); downloadIcs(buildEvents(act), 'nhac-chua-lien-lac.ics'); }
function exportBackup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(list,null,2)],{type:'application/json'})); a.download = `sotragop-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); }
function importBackup(e) { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (Array.isArray(d)) { list = d; store(); draw(); alert('Khôi phục thành công '+d.length+' khách!'); } } catch { alert('File sao lưu không hợp lệ!'); } }; r.readAsText(f); }

loadLogo();
draw();
