'use strict';

const $ = (s) => document.querySelector(s),
  dlg = $('dialog'),
  esc = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    ),
  uid = () => Math.random().toString(36).slice(2),
  sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
  fmt = (n) =>
    Number(n / 100).toLocaleString('en-US', {
      minimumFractionDigits: n % 100 ? 2 : 0,
      maximumFractionDigits: 2,
    }),
  money = (n) => 'QAR ' + fmt(n),
  cents = (x) => Math.round(Number(x || 0) * 100),
  today = () =>
    new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Qatar',
    }).format(new Date()),
  shift = (d, n) => new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10),
  day = (n) => shift(today(), n),
  date = (
    d,
    opt = {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    },
  ) =>
    new Date(d + 'T12:00Z').toLocaleDateString('en-GB', {
      ...opt,
      timeZone: 'UTC',
    }),
  time = () =>
    new Date().toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Qatar',
      hour: '2-digit',
      minute: '2-digit',
    });
const paths = {
  home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  box: 'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  sell: 'M3 4h2l3 12h10l3-9H6M10 20h.1M17 20h.1',
  people: 'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 3 0 7M18 14q4 1 4 7',
  more: 'M4 12h.2m7.8 0h.2m7.8 0h.2',
  scan: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M7 8v8m3-8v8m4-8v8m3-8v8M2 12h20',
  plus: 'M12 5v14M5 12h14',
  expense: 'M20 7H4Q2 7 4 5L16 2v5M3 6v14h18V7M21 11h-7v5h7',
  report: 'M4 20V10h4v10zM10 20V4h4v16zM16 20V8h4v12z',
  swap: 'M3 7h17l-4-4M21 17H4l4 4',
  arrow: 'm9 5 7 7-7 7',
  close: 'M6 6l12 12M18 6 6 18',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  receipt: 'M5 2h14v20l-4-2-3 2-3-2-4 2zM9 7h6M9 11h6M9 15h3',
  phone: 'M6 2h12v20H6zM11 18h2',
  print: 'M6 8V3h12v5M6 17H3V9h18v8h-3M6 13h12v9H6z',
  share: 'M12 16V2m-5 5 5-5 5 5M4 11v10h16V11',
  check: 'm4 12 5 5L20 6',
  back: 'M20 12H4m7-7-7 7 7 7',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  gear: 'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6',
  logo: 'M3 18V6l6 8 6-8v12M20 6v12',
};
const icon = (k) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (k === 'more' ? 4 : 2) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[k] +
    '"/></svg>',
  logo = '<span class="logo">' + icon('logo') + '</span>',
  tile = (k, t = '') => '<span class="tile ' + t + '">' + icon(k) + '</span>',
  btn = (s, a, cl = '', title = '') =>
    '<button type="button" class="' +
    cl +
    '" onclick="' +
    esc(a) +
    '" ' +
    (title ? 'aria-label="' + esc(title) + '"' : '') +
    '>' +
    s +
    '</button>',
  tag = (s, t = '') => '<span class="tag ' + t + '">' + s + '</span>',
  line = (l, r) => '<div class="line"><span>' + l + '</span><b>' + r + '</b></div>',
  card = (x) => '<section class="card">' + x + '</section>',
  empty = (s) => '<div class="empty">' + s + '</div>',
  note = (s) => '<div class="notice amber">' + s + '</div>',
  metric = (s, n) => card('<small>' + s + '</small><strong class="metric">' + n + '</strong>'),
  item = (i, s, t, r, a) =>
    btn(
      i +
        '<span class="grow"><b>' +
        s +
        '</b><small>' +
        t +
        '</small></span><span class="right">' +
        r +
        '</span>',
      a,
      'item',
    ),
  menu = (k, s, t, a, color = '') => item(tile(k, color), s, t, icon('arrow'), a),
  field = (s, n, v = '', type = 'text', extra = '') =>
    '<label>' +
    s +
    '<input name="' +
    n +
    '" type="' +
    type +
    '" value="' +
    esc(v) +
    '" ' +
    extra +
    '></label>',
  amt = (s, n, v = '', extra = 'required') =>
    field(s, n, v, 'number', 'min="0" max="99999999" step=".01" inputmode="decimal" ' + extra),
  qty = (s, n, v, min = 0, max = 99999) =>
    field(
      s,
      n,
      v,
      'number',
      'required step="1" min="' + min + '" max="' + max + '" inputmode="numeric"',
    ),
  sel = (s, n, arr, v, extra = '') =>
    '<label>' +
    s +
    '<select name="' +
    n +
    '" ' +
    extra +
    '>' +
    arr.map((x) => '<option ' + (x === v ? 'selected' : '') + '>' + esc(x) + '</option>').join('') +
    '</select></label>',
  submit = (s) => '<button class="primary full">' + s + '</button>',
  form = (a, h, s) =>
    '<form class="stack" onsubmit="event.preventDefault();run(()=>' +
    a +
    '(Object.fromEntries(new FormData(this))))">' +
    h +
    submit(s) +
    '</form>',
  grid = (a, b) => '<div class="grid">' + a + b + '</div>',
  head = (s, b = '') => '<div class="line"><h2>' + s + '</h2>' + b + '</div>',
  go = (b) => btn('View all', "navTo('" + b + "')", 'link');

function art(p) {
  let col = p.color || '#6773a2';
  return (
    '<svg class="art" viewBox="0 0 50 54" aria-hidden="true">' +
    (p.phone
      ? '<g transform="rotate(10 26 28)"><rect x="14" y="6" width="24" height="42" rx="5" fill="' +
        col +
        '" stroke="#394053"/><rect x="16" y="8" width="13" height="15" rx="4" fill="#fff4"/><g fill="#182234" stroke="#d0d4de" stroke-width=".6"><circle cx="20" cy="12" r="3"/><circle cx="20" cy="19" r="3"/><circle cx="26" cy="15" r="3"/></g><circle cx="26" cy="30" r="2" fill="#fff6"/></g>'
      : /bud|audio/i.test(p.name + p.cat)
        ? '<rect x="9" y="22" width="32" height="23" rx="9" fill="white" stroke="#8794af"/><path d="M10 30h30M24 36h2" stroke="#63708a"/><path d="M19 23v-9h-5m17 9v-9h5" stroke="#8292b0" stroke-width="6" stroke-linecap="round"/>'
        : /charg|adapter/i.test(p.name)
          ? '<g transform="rotate(25 25 26)"><path d="M20 19V7m10 12V7" stroke="#677285" stroke-width="3"/><rect x="12" y="16" width="26" height="29" rx="5" fill="white" stroke="#8795ae"/><path d="M21 40h8" stroke="#263551" stroke-width="3"/></g>'
          : '<path d="M9 18l16-8 16 8v19l-16 8-16-8z" fill="#7894dc"/><path d="M9 18l16 8 16-8-16-8z" fill="#c3d4fa"/><path d="M25 26v19l16-8V18z" fill="#4263ae"/><path d="M17 14l16 8v7" stroke="#fff" stroke-width="3" fill="none"/>') +
    '</svg>'
  );
}

// Phone identifiers

function validIMEI(s) {
  return (
    /^\d{15}$/.test(s) &&
    [...s].reduce((a, x, i) => {
      let n = +x * (i % 2 ? 2 : 1);
      return a + n - (n > 9 ? 9 : 0);
    }, 0) %
      10 ===
      0
  );
}

function fake(i) {
  let s = '0000000000' + String(i).padStart(4, '0');
  return s + [...'0123456789'].find((x) => validIMEI(s + x));
}

// Sample products, invoices and balances

function seed() {
  let products = [
    ['iPhone 15 Pro', 2450, 2050, 1, '128 GB · Natural titanium', '#b2aca2'],
    ['Galaxy S24 Ultra', 2850, 2380, 1, '256 GB · Titanium black', '#555d69'],
    ['iPhone 13', 1150, 900, 1, '128 GB · Blue', '#6689b0'],
    ['Pixel 8', 1280, 990, 1, '128 GB · Mint', '#92b7ac'],
    ['USB-C charger · 20 W', 85, 45, 18, 'Chargers'],
    ['Wireless earbuds', 145, 90, 6, 'Audio'],
    ['USB-C cable · 1 m', 30, 12, 2, 'Cables'],
    ['Clear case · iPhone 15', 45, 16, 12, 'Cases'],
    ['Screen protector', 25, 6, 2, 'Protection'],
    ['Phone stand', 55, 28, 8, 'Other'],
    ['iPhone 15 Pro', 2450, 2000, 0, '256 GB · Blue', '#62759c'],
    ['Galaxy S23', 1500, 1200, 0, '128 GB · Black', '#505664'],
  ].map(([name, price, cost, q, cat, color], i) => ({
    id: 'p' + i,
    name,
    price: price * 100,
    cost: cost * 100,
    q,
    cat,
    color,
    phone: !!color,
    kind: color ? (i % 2 ? 'Used' : 'New') : 'Goods',
    imei: color ? fake(i + 1) : '',
    imei2: '',
    code: 'MD-' + (101 + i),
    w: color ? 90 : 14,
    r: 7,
    low: color ? 0 : 3,
  }));
  Object.assign(products[0], {
    brand: 'Apple',
    modelNo: 'A3102',
    storage: '128 GB',
    shade: 'Natural titanium',
    ram: '8 GB',
    sim: 'Dual SIM',
    serial: 'DEMO-15P-001',
    imei2: fake(80),
    battery: '100',
    grade: 'New',
    boxContents: 'Original box and cable',
    source: 'Doha Mobile Supply',
    acquired: day(-5),
    extras: [['Display shelf', 'A1']],
  });
  let sales = [0, 4, 0, 1, 2, 1, 2, 3, 2, 1, 3, 4, 5, 1, 3, 2, 1, 2, 1, 0, 2, 1, 3, 2, 1, 2, 1].map(
    (v, i) => {
      let p = products[[10, 5, 4, 11][i] ?? 4 + (i % 5)],
        q = i < 4 ? 1 : v + 1,
        d = day(i < 3 ? 0 : i === 3 ? -1 : -Math.floor(i / 3)),
        due = i === 0 ? 30000 : i === 3 ? 15000 : 0;
      return {
        id: 1208 - i,
        d,
        t: ['15:42', '14:18', '12:06', '17:35'][i] || '10:30',
        name: i === 0 ? 'Omar Ali' : i === 3 ? 'Sara Khan' : '',
        tel: i===0?'+974 0000 1208':i===3?'+974 0000 1205':'',
        method: i % 2 ? 'Cash' : 'Card',
        total: p.price * q,
        paid: p.price * q - due,
        trade: 0,
        discount: 0,
        lines: [
          {
            ...p,
            q,
            net: p.price * q,
            returned: 0,
          },
        ],
      };
    },
  );
  const sample = sales[2],
    unit = sample.lines[0];
  unit.returned = 1;
  products.find((p) => p.id === unit.id).q++;
  return {
    shop: 'Bangash Mobile',
    owner: 'ALI',
    pin: '1234',
    products,
    sales,
    expenses: [
      {d:today(),t:'09:30',category:'Wi-Fi / internet',name:'Monthly broadband',payee:'Shop internet provider',reference:'NET-45',amount:12000,method:'Bank'},
      {d:day(-2),t:'09:00',category:'Shop rent',name:'Monthly rent',payee:'Property office',reference:'RENT-12',amount:95000,method:'Bank'},
      {
        d: today(),
        name: 'Delivery',
        amount: 4500,
        method: 'Cash',
      },
      {
        d: day(-1),
        name: 'Supplies',
        amount: 3500,
        method: 'Cash',
      },
    ],
    buys: [
      {
        d: day(-2),
        name: 'Doha Mobile Supply',
        tel: '',
        label: 'Opening stock',
        amount: 200000,
        paid: 140000,
        method: 'Bank',
      },
    ],
    payments: [
      {d:today(),t:'16:15',bid:0,name:'Doha Mobile Supply',amount:20000,method:'Bank',reference:'TR-801'},
      {d:today(),t:'11:20',sid:1205,name:'Sara Khan',amount:5000,method:'Cash',reference:'RC-214'}
    ],
    refunds: [
      {
        sid: sample.id,
        i: 0,
        name: unit.name,
        d: today(),
        t: '14:56',
        q: 1,
        amount: unit.net,
        credit: 0,
        cost: unit.cost,
        method: 'Card',
        reason: 'Changed mind',
        action: 'Restock',
      },
    ],
    cash: {},
    offline: false,
    pending: 0,
  };
}
const blankMode = location.hash === '#empty';
const key = blankMode ? 'mobileDesk.empty.2' : 'mobileDesk.preview.1';
let db = seed(),
  volatile = false;
try {
  db =
    JSON.parse(localStorage.getItem(key)) ||
    (blankMode
      ? {
          ...db,
          products: [],
          sales: [],
          payments: [], expenses: [],
          refunds: [],
          buys: [],
        }
      : db);
} catch {
  volatile = true;
}
let page = 'home',
  locked = true,
  cart = [],
  trade = null,
  query = '',
  filter = 'All',
  group = 'Customers',
  period = 'Week',
  from = day(-6),
  to = today(),
  timer,
  stream,
  scanTimer,
  checkoutDraft = {},
  stockDraft = {},
  scanning = false;
const product = (id) => db.products.find((x) => x.id === id),
  sale = (id) => db.sales.find((x) => x.id === id),
  total = () => sum(cart, (x) => x.price * x.q),
  methods = ['Cash', 'Card', 'Bank'],
  offline = () => db.offline || !navigator.onLine;

// Messages, dialogs and local storage

function toast(s) {
  let t = $('#toast');
  document.body.append(t);
  if (dlg.open) dlg.append(t);
  t.textContent = s;
  t.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    t.hidden = true;
    document.body.append(t);
  }, 3100);
}

function run(fn) {
  try {
    fn();
  } catch (e) {
    toast(e.message);
  }
}

function need(ok, s) {
  if (!ok) throw Error(s);
}

function stop() {
  clearInterval(scanTimer);
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  scanning = false;
}

function closeBox() {
  stop();
  document.body.append($('#toast'));
  dlg.close();
}
dlg.oncancel = (e) => {
  e.preventDefault();
  if ($('video')) restore();
  else closeBox();
};

function modal(title, h, back = 'closeBox()') {
  stop();
  document.body.append($('#toast'));
  dlg.innerHTML =
    '<div class="line noPrint dialog-heading"><h2>' +
    title +
    '</h2>' +
    btn(icon('close'), back, 'compact', 'Close') +
    '</div>' +
    h;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}

function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
    volatile = false;
  } catch {
    volatile = true;
  }
}

function save(msg = 'Saved in demo', change = true) {
  if (change && offline()) db.pending++;
  persist();
  closeBox();
  render();
  toast(volatile ? 'Storage unavailable. Changes last only in this tab.' : msg);
}

function reconnect() {
  if (!offline() && db.pending) {
    db.pending = 0;
    persist();
    toast('Demo queue cleared. No cloud upload.');
  }
  if (!dlg.open && !locked) showStatus();
}
window.addEventListener('online', reconnect);
window.addEventListener('offline', () => {
  if (!locked) showStatus();
});

function openHistory(tab='All'){
  navTo('history',tab);
}
function navTo(p,tab='All') {
  if(p==='expenses'){p='history';tab='Expenses'}
  if(p==='history')journalTab=tab;
  closeBox();
  page = p;
  filter = 'All';
  query = '';
  render();
  scrollTo(0, 0);
}

// Demo PIN and navigation

function unlock() {
  if ($('#pin').value !== db.pin) {
    $('#pin').value = '';
    return toast('Incorrect PIN');
  }
  locked = false;
  render();
}

function lock() {
  locked = true;
  closeBox();
  render();
}

function digit(x) {
  let p = $('#pin');
  if (x === 'del') p.value = p.value.slice(0, -1);
  else if (p.value.length < 4) p.value += x;
  if (p.value.length === 4) unlock();
}

function showStatus() {
  if ($('#status'))
    $('#status').innerHTML = btn(
      offline() ? 'Offline · ' + db.pending + ' queued' : 'Demo · Local only',
      'syncBox()',
      offline() ? 'amber' : 'green',
    );
}

function render() {
  document.body.classList.toggle('dark', !!db.dark);
  let h = $('header'),
    m = $('main'),
    n = $('nav');
  h.classList.toggle('hide', locked);
  n.classList.toggle('hide', locked);
  if (locked) {
    m.innerHTML =
      '<section class="pin card stack">' +
      brandImage() +
      '<h1>' +
      esc(db.shop) +
      '</h1><p>Enter your shop PIN</p><input id="pin" aria-label="Shop PIN" type="password" inputmode="numeric" maxlength="4" autocomplete="off" onkeydown="if(event.key===\'Enter\')unlock()"><div class="num grid">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok']
        .map((x) =>
          btn(
            x === 'del' ? '⌫' : x === 'ok' ? icon('check') : x,
            x === 'ok' ? 'unlock()' : "digit('" + x + "')",
            x === 'ok' ? 'good' : '',
            x === 'ok' ? 'Unlock' : x === 'del' ? 'Delete digit' : '',
          ),
        )
        .join('') +
      '</div>' +
      btn('Open demo · PIN ' + db.pin, 'locked=false;render()', 'primary') +
      '<small>Interactive design preview · Sample data only<br>This PIN shows the flow and provides no real security.</small></section>';
    return;
  }
  h.innerHTML =
    topBar() +
    (volatile
      ? note(
          'Storage full or unavailable. Changes may be lost on reload. Remove large photos or free space.',
        )
      : '');
  n.innerHTML = links
    .map(([k, i, label]) =>
      btn(
        (k === 'sell' ? '<span class="orb">' + icon(i) + '</span>' : icon(i)) + label,
        "navTo('" + k + "')",
        (k === 'sell' ? 'sell ' : '') + (page === k ? 'sel' : ''),
      ),
    )
    .join('');
  m.innerHTML =
    {
      purchases,
      favorites,
      home,
      box: catalog,
      sell: catalog,
      people,
      more,
      history: historyPage,
      reports,
      cash,
    }[page]() +
    '<small class="space preview-note">Design preview · Use sample data only · ' +
    (volatile ? 'Temporary session' : 'Saved on this browser') +
    '</small>';
  if ($('#results')) {
    if (page === 'history') $('input[type=search]').value = query;
    results();
  }
  if (page === 'cash') countCash();
  queueMicrotask(remindIfReady);
}

// Dashboard and sales totals

function stats(a,b){
  const inRange=x=>x.d>=a && x.d<=b;
  const totals=figures([
    ...db.sales.filter(inRange).map(source=>({kind:'Sales',source,n:source.total,cost:sum(source.lines,l=>l.cost*l.q)})),
    ...db.refunds.filter(inRange).map(source=>({kind:'Returns',source,n:-source.amount,cost:-source.cost})),
    ...db.expenses.filter(inRange).map(source=>({kind:'Expenses',source,n:-source.amount}))
  ]);
  return {...totals,sales:totals.net};
}
const due = (s) =>
    s.total -
    s.trade -
    s.paid -
    sum(
      db.payments.filter((p) => p.sid === s.id),
      (x) => x.amount,
    ) -
    sum(
      db.refunds.filter((r) => r.sid === s.id),
      (r) => r.credit,
    ),
  owed = (b) =>
    b.amount -
    b.paid -
    sum(
      db.payments.filter((p) => p.bid === db.buys.indexOf(b)),
      (x) => x.amount,
    ),
  low = (p) => !p.phone && p.q <= p.low;

function saleRow(s) {
  return item(
    art(s.lines[0]),
    esc(s.lines[0].name) + (s.lines.length > 1 ? ' +' + (s.lines.length - 1) : ''),
    '#' + s.id + ' · ' + (s.d === today() ? s.t : date(s.d)) + ' · ' + esc(s.name || 'Walk-in'),
    '<b>' +
      money(s.total) +
      '</b><br>' +
      tag(
        s.lines.some((l) => l.returned) ? 'Return' : due(s) ? 'Due ' + fmt(due(s)) : 'Paid',
        due(s) ? 'amber' : 'green',
      ),
    'receipt(' + s.id + ')',
  );
}

function title(s, a = '') {
  return '<div class="line"><h1>' + s + '</h1>' + a + '</div>';
}

function sub(s) {
  return title(s, btn(icon('back') + ' More', "navTo('more')", 'outline'));
}

// Inventory, search and product details

function catalog() {
  let selling = page === 'sell';
  return (
    '<div class="stack">' +
    title(
      selling ? 'New sale' : 'Inventory',
      selling
        ? btn(icon('swap') + ' Trade-in', 'tradeIn()', 'outline')
        : btn(icon('plus') + ' Add stock', 'stock()', 'primary'),
    ) +
    (selling
      ? grid(
          btn(icon('scan') + 'Scan IMEI<small>Phone or box</small>', "scan('search','IMEI')", 'scanner'),
          btn(
            icon('qr') + 'Scan barcode / QR<small>Accessories and tags</small>',
            "scan('search')",
            'scanner',
          ),
        )
      : grid(
          metric(
            'Phones available',
            sum(
              db.products.filter((p) => p.phone),
              (p) => p.q,
            ),
          ),
          metric('Stock cost · QAR', fmt(stockValue())),
        )) +
    '<div class="row"><input type="search" aria-label="Search inventory" placeholder="Name, IMEI, category or code" value="' +
    esc(query) +
    '" oninput="query=this.value;results()">' +
    btn(icon('scan'), "scan('search')", 'primary', 'Scan code') +
    '</div><div class="chips" id="filters"></div><section class="card" id="results"></section>' +
    (selling ? '<div id="cartbar" class="bar">' + cartbar() + '</div>' : '') +
    '</div>'
  );
}

function cartbar() {
  return btn(
    icon('sell') +
      ' Review cart (' +
      sum(cart, (x) => x.q) +
      ') · ' +
      money(total() - (trade?.cost || 0)),
    'checkout()',
    'primary full',
  );
}

function setFilter(v) {
  filter = v;
  results();
}

function results() {
  let selling = page === 'sell';
  if ($('#filters')) {
    $('#filters').innerHTML = [
      'All',
      'Phones',
      'Accessories',
      'Other goods',
      ...(selling ? [] : ['Low stock', 'Sold out']),
    ]
      .map((x) => btn(x, "setFilter('" + x + "')", filter === x ? 'active' : ''))
      .join('');
    let a = db.products.filter(
      (p) =>
        (!selling || p.q) &&
        {
          All: true,
          Phones: p.phone,
          Accessories: !p.phone,
          'Other goods':
            !p.phone && !['Chargers', 'Audio', 'Cables', 'Cases', 'Protection'].includes(p.cat),
          'Low stock': low(p),
          'Sold out': !p.q,
        }[filter] &&
        [
          p.name,
          p.cat,
          p.imei,
          p.imei2,
          p.code,
          p.serial,
          p.kind,
          p.brand,
          p.modelNo,
          p.storage,
          p.ram,
          p.shade,
          p.eid,
          p.meid,
          p.sku,
          p.extras,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
    $('#results').innerHTML =
      head(a.length + ' items', '<small>QAR</small>') +
      a
        .map((p) =>
          item(
            art(p),
            esc(p.name),
            esc(p.cat || [p.storage, p.ram, p.shade].filter(Boolean).join(' · ') || p.kind) +
              ' · ' +
              (p.phone ? p.kind + ' · …' + p.imei.slice(-5) : p.q + ' in stock') +
              (!p.q ? ' · Sold out' : low(p) ? ' · Low stock' : ''),
            '<b>' +
              fmt(p.price) +
              '</b><br>' +
              (selling
                ? tag(cart.find((x) => x.id === p.id)?.q + ' in cart', 'green').replace(
                    'undefined in cart',
                    '+ Add',
                  )
                : icon('arrow')),
            (selling ? 'add' : 'detail') + "('" + p.id + "')",
          ),
        )
        .join('') +
      (a.length ? '' : empty('No matches. Try another name or code.'));
  } else if (page === 'history') $('#results').innerHTML = historyRows();
}

function policies(p) {
  return grid(qty('Warranty days', 'w', p.w), qty('Return days', 'r', p.r));
}

function edit(id) {
  let p = product(id);
  modal(
    'Edit item',
    form(
      'editSave',
      field('Product name', 'name', p.name, 'text', 'required') +
        amt('Selling price', 'price', p.price / 100) +
        field('Category', 'cat', p.cat) +
        field('Barcode / SKU', 'code', p.code) +
        policies(p) +
        (p.phone ? '' : qty('Low stock alert', 'low', p.low)) +
        '<input type="hidden" name="id" value="' +
        id +
        '"><small>Changes apply to future sales.</small>',
      'Save changes',
    ),
  );
}

function editSave(f) {
  need(f.name.trim(), 'Enter a name');
  Object.assign(product(f.id), {
    name: f.name,
    cat: f.cat,
    code: f.code,
    price: cents(f.price),
    w: +f.w,
    r: +f.r,
    low: +f.low || 0,
  });
  save();
}

function fillSample() {
  let f = dlg.querySelector('form');
  for (let [k, v] of Object.entries({
    name: 'Galaxy A55',
    cat: '128 GB · Navy',
    imei: fake(100 + Math.floor(Math.random() * 9000)),
    cost: 650,
    price: 820,
  }))
    f.elements[k].value = v;
}

// Register phones and receive accessories

function stock(type = 'phone', id = '', v = {}) {
  let p = product(id),
    ph = type === 'phone';
  stockDraft = {
    type,
    id,
  };
  modal(
    p ? 'Restock ' + esc(p.name) : 'Add stock',
    (p
      ? ''
      : '<div class="chips">' +
        btn('Phone', 'stock()', ph ? 'active' : '') +
        btn('Accessories & goods', "stock('goods')", ph ? '' : 'active') +
        '</div><br>') +
      form(
        'stockSave',
        (p
          ? ''
          : (ph
              ? phoneFields(v)
              : field(
                  'Item name',
                  'name',
                  v.name,
                  'text',
                  'required placeholder="Cable, watch, speaker, gift…"',
                ) +
                field('Category · type any', 'cat', v.cat || 'Other', 'text', 'required list="cats"') +
                '<datalist id="cats"><option>Chargers</option><option>Audio</option><option>Cases</option><option>Cables</option><option>Other</option></datalist>' +
                qty('Low stock alert', 'low', v.low ?? 3)) +
            field('Barcode / SKU · optional', 'code', v.code) +
            btn(icon('scan') + ' Scan product code', "scan('code')", 'outline')) +
          (ph ? '' : qty('Quantity received', 'q', v.q || 1, 1)) +
          grid(
            amt('Unit cost · QAR', 'cost', v.cost ?? (p ? p.cost / 100 : '')),
            amt('Sale price · QAR', 'price', v.price ?? (p ? p.price / 100 : '')),
          ) +
          (p
            ? ''
            : policies({
                w: v.w ?? (ph ? 90 : 0),
                r: v.r ?? 7,
              })) +
          (ph
            ? ''
            : field('Supplier or previous owner', 'name2', v.name2) +
              field('Contact number', 'tel', v.tel, 'tel')) +
          amt('Amount paid · blank means paid in full', 'paid', v.paid, '') +
          sel('Paid by', 'method', methods, v.method),
        'Save stock',
      ),
  );
}

function makePhone(f) {
  let ids = [f.imei, f.imei2].filter(Boolean);
  need(f.name.trim() && ids.length && ids.every(validIMEI), 'Enter a name and valid 15-digit IMEI');
  need(new Set(ids).size === ids.length, 'Both IMEIs must be different');
  need(
    !db.products.some((p) => p.phone && ids.some((i) => [p.imei, p.imei2].includes(i))),
    'IMEI already registered. Check its history.',
  );
  return {
    ...specs(f),
    id: uid(),
    name: f.name,
    phone: true,
    cat: f.cat,
    kind: f.kind,
    imei: f.imei,
    imei2: f.imei2,
    serial: f.serial,
    q: 1,
    cost: cents(f.cost),
    price: cents(f.price),
    w: +f.w,
    r: +f.r,
    code: f.code || '',
  };
}

function stockSave(f) {
  let { type, id } = stockDraft,
    p = product(id),
    q = +(f.q || 1),
    amount = q * cents(f.cost),
    paid = f.paid === '' ? amount : cents(f.paid);
  if (type === 'phone') {
    f.name2 = f.source;
    f.tel = f.sourceTel;
  }
  need(p || f.name.trim(), 'Enter an item name');
  need(paid <= amount, 'Payment exceeds cost');
  need(paid === amount || f.name2.trim(), 'Enter supplier for outstanding dues');
  if (p) {
    p.cost = Math.round((p.q * p.cost + amount) / (p.q + q));
    p.q += q;
    p.price = cents(f.price);
  } else {
    p =
      type === 'phone'
        ? makePhone(f)
        : {
            id: uid(),
            phone: false,
            kind: 'Goods',
            name: f.name,
            cat: f.cat,
            code: f.code,
            q,
            cost: cents(f.cost),
            price: cents(f.price),
            low: +f.low,
            w: +f.w,
            r: +f.r,
          };
    db.products.unshift(p);
  }
  db.buys.push({
    pid: p.id,reference:f.reference||'',t:!f.acquired||f.acquired===today()?time():'',
    d: f.acquired || today(),
    name: f.name2 || 'Unspecified',
    tel: f.tel,
    label: p.name + ' × ' + q,
    amount,
    paid,
    method: f.method,
  });
  query = '';
  filter = 'All';
  save('Stock received');
}

function add(id) {
  let p = product(id),
    x = cart.find((x) => x.id === id);
  if ((x?.q || 0) >= p.q) return toast('All available units are already in the cart');
  if (x) x.q++;
  else
    cart.push({
      id,
      q: 1,
      price: p.price,
    });
  delete checkoutDraft.paid;
  results();
  $('#cartbar').innerHTML = cartbar();
  toast(p.name + ' added');
}

function tradeIn(v = {}) {
  modal(
    'Trade-in phone',
    form(
      'tradeSave',
      note('Register the incoming phone. Its agreed value reduces the amount to collect.') +
        phoneFields({
          kind: 'Used',
          ...v,
        }) +
        grid(amt('Trade value', 'cost', v.cost), amt('Resale price', 'price', v.price)) +
        policies({
          w: v.w ?? 30,
          r: v.r ?? 7,
        }),
      'Apply trade-in',
    ) + (trade ? btn('Remove trade-in', 'trade=null;closeBox();render()', 'danger full') : ''),
  );
}

function tradeSave(f) {
  trade = makePhone(f);
  delete checkoutDraft.paid;
  closeBox();
  render();
  toast('Trade-in added. Choose the outgoing items.');
}

// Checkout, discounts and trade-ins

function checkout() {
  if (!cart.length) return toast('Add an item to the sale first');
  let v = checkoutDraft;
  modal(
    'Review sale',
    '<form class="stack" id="pay" oninput="calc(event.target)" onsubmit="event.preventDefault();run(finalizeSale)">' +
      cart
        .map((x, i) => {
          let p = product(x.id);
          return (
            '<div>' +
            head(
              esc(p.name),
              btn(icon('close'), 'removeLine(' + i + ')', 'compact danger', 'Remove item'),
            ) +
            grid(qty('Pieces', 'q' + i, x.q, 1, p.q), amt('Unit price', 'p' + i, x.price / 100)) +
            '</div>'
          );
        })
        .join('') +
      amt('Total discount · QAR', 'discount', v.discount || 0) +
      (trade
        ? line('Trade-in · ' + esc(trade.name), '−' + money(trade.cost))
        : btn(icon('swap') + ' Add trade-in', 'tradeIn()', 'outline')) +
      '<div id="balance"></div>' +
      sel('Payment method', 'method', methods, v.method) +
      amt('Received now · blank means full amount', 'paid', v.paid ?? '', '') +
      '<b id="remaining"></b>' +
      field('Customer name · required for dues or exchange', 'name', v.name) +
      field('Phone number', 'tel', v.tel, 'tel') +
      field('Sale date · Qatar', 'd', v.d || today(), 'date', 'required max="' + today() + '"') +
      '<small>Confirm the amount received yourself. This demo does not process payments.</small>' +
      submit('Complete sale') +
      '</form>',
  );
  calc();
}

function calc() {
  let v = (checkoutDraft = Object.fromEntries(new FormData($('#pay'))));
  cart.forEach((x, i) => {
    x.q = +v['q' + i];
    x.price = cents(v['p' + i]);
  });
  let left = total() - cents(v.discount) - (trade?.cost || 0);
  $('#balance').innerHTML = line('To collect', money(left));
  const rest = v.paid === '' ? 0 : left - cents(v.paid);
  $('#remaining').textContent =
    rest < 0 && v.method === 'Cash'
      ? 'Change to give · ' + money(-rest)
      : 'Customer due · ' + money(rest);
  const below = cart.some((x) => product(x.id).floor && x.price < cents(product(x.id).floor));
  if (below)
    $('#balance').innerHTML += note(
      'A unit price is below the recorded minimum. Review it before completing this sale.',
    );
  $('#pay button:not([type])').textContent = 'Complete sale · ' + money(left);
  $('#cartbar').innerHTML = cartbar();
  return left;
}

function removeLine(i) {
  cart.splice(i, 1);
  delete checkoutDraft.paid;
  $('#cartbar').innerHTML = cartbar();
  results();
  if (cart.length) checkout();
  else closeBox();
}

function finalizeSale() {
  let left = calc(),
    v = checkoutDraft,
    paid = v.paid === '' ? left : v.method === 'Cash' ? Math.min(left, cents(v.paid)) : cents(v.paid),
    discount = cents(v.discount),
    gross = total();
  need(left >= 0 && paid <= left, 'Check discount, trade value and payment');
  need((paid === left && !trade) || v.name.trim(), 'Enter customer name');
  need(
    cart.every((x) => x.q > 0 && product(x.id).q >= x.q),
    'Check available stock',
  );
  if (trade)
    need(
      !db.products.some((p) =>
        [trade.imei, trade.imei2].filter(Boolean).some((i) => [p.imei, p.imei2].includes(i)),
      ),
      'Trade-in already registered',
    );
  let running = 0,
    lines = cart.map((x) => {
      let amount = x.q * x.price,
        net =
          amount -
          (gross
            ? Math.round(((running + amount) * discount) / gross) -
              Math.round((running * discount) / gross)
            : 0);
      running += amount;
      return {
        ...product(x.id),
        photo: undefined,
        ...x,
        net,
        returned: 0,
      };
    }),
    s = {
      id: (db.sales[0]?.id || 1000) + 1,
      d: v.d,
      t: v.d === today() ? time() : 'Late entry',
      name: v.name,
      tel: v.tel,
      method: v.method,
      total: gross - discount,
      discount,
      paid,
      trade: trade?.cost || 0,
      incoming: trade,
      lines,
    };
  lines.forEach((x) => (product(x.id).q -= x.q));
  if (trade) {
    trade.source ||= v.name;
    trade.sourceTel ||= v.tel;
    db.products.unshift(trade);
  }
  db.sales.unshift(s);
  cart = [];
  trade = null;
  checkoutDraft = {};
  page = 'home';
  save('Sale recorded');
  receipt(s.id);
}

// Receipts, warranty and returns

function policy(d, n) {
  return !n ? 'None' : (today() >= shift(d, n) ? 'Expired' : 'Through') + ' ' + date(shift(d, n - 1));
}

// The receipt preview and all three actions share one set of rendered pages.
const shopMark = () => (db.shop.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('') || 'BM').toUpperCase();
function brandImage(){
  return '<span class="brandFallback">'+esc(shopMark())+'</span><img class="brandImg" alt="" src="'+
    esc(db.image || './images/logo.jpeg')+'" onload="this.previousElementSibling.hidden=true" onerror="this.hidden=true">';
}
function signatureSettings(){
  return '<label>Authorised signature image<input type="file" accept="image/png,image/jpeg" onchange="loadSignature(this)"></label>'+
    '<input type="hidden" name="signature" value="'+esc(db.signature||'')+'">'+
    '<img class="sigPreview" alt="Signature preview" '+(db.signature?'src="'+esc(db.signature)+'"':'hidden')+'>'+
    btn('Clear uploaded signature','setSignature("")','link')+
    '<small>Use only an approved image. It appears on every generated receipt, including reprints. Without an upload the app checks images/signature.png, then leaves a line for signing by hand.</small>'+
    field('Shop address or contact','contact',db.contact||'','text','maxlength="100"')+
    field('Authorised signatory name','signer',db.signer||'','text','maxlength="45"');
}
function setSignature(src){
  dlg.querySelector('[name=signature]').value=src;
  const img=dlg.querySelector('.sigPreview');
  img.hidden=!src;
  img.src=src;
}
async function loadSignature(input){
  const file=input.files[0];
  if(!file)return;
  const submit=input.form.querySelector('button:not([type])');
  submit.disabled=true;
  try{
    const bitmap=await createImageBitmap(file),c=document.createElement('canvas');
    const scale=Math.min(1,900/bitmap.width,360/bitmap.height);
    c.width=Math.max(1,Math.round(bitmap.width*scale));
    c.height=Math.max(1,Math.round(bitmap.height*scale));
    c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);
    bitmap.close();
    if(input.isConnected)setSignature(c.toDataURL('image/png'));
  }catch{toast('Choose a valid PNG or JPEG signature.')}
  finally{submit.disabled=false}
}
async function receiptAsset(src){
  try{
    const img=new Image();
    img.src=src;
    await img.decode();
    // Some browsers block exporting images from file URLs. Test before drawing.
    const test=document.createElement('canvas');
    test.getContext('2d').drawImage(img,0,0,1,1);
    test.toDataURL();
    return img;
  }catch{return null}
}
function identifiers(x){
  return [[x.imei2?'IMEI 1':'IMEI',x.imei],['IMEI 2',x.imei2],['Serial',x.serial]]
    .filter(([,v])=>v).map(([label,v])=>label+'  '+v);
}
let slipFile;
async function receipt(id){
  const s=sale(id);
  slipFile=null;
  const returns=s.lines.map((x,i)=>x.returned<x.q && x.r && today()<shift(s.d,x.r)
    ?btn('Return '+esc(x.name),'refund('+id+','+i+')','outline'):'').join('');
  modal('Invoice #'+id,'<section class="receipt paper" aria-label="Receipt preview">Preparing PDF…</section>'+
    '<div class="stack noPrint space">'+returns+
    (due(s)?btn('Receive payment','payment('+id+',false)','primary'):'')+
    '<div id="slipActions"></div><small id="docHint"></small></div>');
  const target=dlg.querySelector('.paper');
  const [mark,signature]=await Promise.all([
    receiptAsset(db.image||'./images/logo.jpeg'),receiptAsset(db.signature||'./images/signature.png')
  ]);
  if(!target.isConnected||!dlg.open)return;
  try{
    const pages=invoicePages(s,mark,signature);
    slipFile=pdfPages('Invoice-'+id,pages.length,i=>pages[i]);
    target.replaceChildren(...pages.map(({canvas,description})=>{
      const img=new Image();
      img.src=canvas.toDataURL('image/jpeg',0.94);
      img.alt=description;
      return img;
    }));
    $('#slipActions').innerHTML=btn(icon('exportFile')+'Save PDF','downloadFile(slipFile)','outline')+
      btn(icon('share')+'WhatsApp','sharePDF(slipFile)','wa')+
      btn(icon('print')+'Print','printReceipt()','primary');
    $('#docHint').textContent=[
      'Choose WhatsApp and the recipient in the share menu. Print opens the same PDF.',
      !mark?'Using shop initials. Add the shop logo in Settings.':'',
      !signature?'No signature image loaded. Add one in Settings or sign by hand.':''
    ].join(' ');
  }catch(error){target.textContent='The receipt could not be prepared. Reopen the saved invoice to retry.';console.error(error)}
}
function printReceipt(){printPDF(slipFile)}
function printPDF(file){
  const url=URL.createObjectURL(file);
  const viewer=window.open(url,'_blank');
  if(!viewer){downloadFile(file);toast('Open the downloaded PDF and choose Print.')}
  else {
    // Some mobile PDF viewers require the user to select Print in their own menu.
    try{viewer.addEventListener('load',()=>{try{viewer.focus();viewer.print()}catch{}},{once:true})}catch{}
  }
  setTimeout(()=>URL.revokeObjectURL(url),300000);
}

// Lay out an 80 mm receipt in logical pixels, then render at print resolution.
function invoicePages(s,mark,signature){
  const width=360,margin=18,right=342,blue='#075b9e',ink='#122339',grey='#43546a';
  const measure=document.createElement('canvas').getContext('2d');
  const font=(size,bold)=>(bold?'700 ':'400 ')+size+'px Arial, sans-serif';
  const blocks=[];
  const row=(left,right='',style='normal')=>({left:String(left),right,style});
  const detail=t=>row(t,'','detail');
  blocks.push([row('Customer',buyer(s)),...(s.tel?[detail(s.tel)]:[])]);
  for(const x of s.lines){
    blocks.push([row(x.name+' × '+x.q,money(x.net),'bold'),
      ...identifiers(x).map(v=>row(v,'','identifier')),
      detail('Warranty · '+policy(s.d,x.w)),detail('Return · '+policy(s.d,x.r)),
      ...(x.returned?[detail(x.returned+' returned')]:[])]);
  }
  blocks.push([row('Subtotal',money(s.total+s.discount)),
    ...(s.discount?[row('Discount','−'+money(s.discount))]:[]),
    row('Invoice total',money(s.total),'bold'),row('Paid · '+s.method,money(s.paid)),
    ...(s.trade?[row('Trade-in',money(s.trade))]:[])]);
  for(const p of db.payments.filter(p=>p.sid===s.id))blocks.push([row('Payment · '+date(p.d),money(p.amount))]);
  for(const r of db.refunds.filter(r=>r.sid===s.id))blocks.push([
    row('Return · '+r.name,'−'+money(r.amount)),detail(date(r.d)+' · Due reduced '+money(r.credit)),
    detail('Refunded via '+r.method+' · '+money(r.amount-r.credit))]);
  blocks.push([row('Balance due',money(due(s)),'total')]);

  const sheets=[[]];
  let used=0;
  for(const block of blocks){
    const lines=[];
    for(const item of block){
      const {left,right:value,style}=item;
      const size=style==='total'?17:style==='detail'?12:14;
      const bold=['bold','total','identifier'].includes(style);
      measure.font=font(size,bold);
      const space=324-(value?Math.min(151,measure.measureText(value).width)+12:0);
      let part='',amount=value;
      const push=()=>{lines.push({text:part.trim(),amount,size,bold,style,step:size+7,space});part='';amount=''};
      for(const word of left.split(/(\s+)/)){
        if(part && measure.measureText(part+word).width>space)push();
        for(const ch of word){
          if(measure.measureText(part+ch).width>space)push();
          part+=ch;
        }
      }
      push();
    }
    const height=lines.reduce((n,l)=>n+l.step,18);
    if(used && used+height>690){sheets.push([]);used=0}
    sheets.at(-1).push({lines,height});
    used+=height;
  }
  return sheets.map((blocks,index)=>{
    const last=index===sheets.length-1;
    const top=db.contact?119:102;
    const height=top+blocks.reduce((n,b)=>n+b.height,0)+(last?145:42);
    const canvas=document.createElement('canvas');
    canvas.width=width*3;canvas.height=height*3;
    const ctx=canvas.getContext('2d'),words=[];
    ctx.scale(3,3);
    function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function label(t,x,y,size=13,bold=false,color=ink,align='left',max=324){
      ctx.font=font(size,bold);ctx.fillStyle=color;ctx.textAlign=align;
      ctx.fillText(t,x,y,max);words.push(t);
    }
    function fit(img,x,y,w,h){
      const scale=Math.min(w/img.width,h/img.height),a=img.width*scale,b=img.height*scale;
      ctx.drawImage(img,x+(w-a)/2,y+(h-b)/2,a,b);
    }
    rect(0,0,width,height,'white');rect(0,0,width,4,blue);
    if(mark) {
  ctx.save();

  ctx.beginPath();
  ctx.arc(margin + 23, 40, 23, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  fit(mark, margin, 17, 46, 46);

  ctx.restore();
}
    else{rect(margin,17,46,46,ink);label(shopMark(),41,47,20,true,'white','center',38)}
    label(db.shop,76,36,21,true,ink,'left',265);
    label('SALES INVOICE   /   #'+s.id,76,56,12,true,blue);
    if(db.contact)label(db.contact,margin,79,12,false,grey);
    label(date(s.d)+'  ·  '+s.t+'  ·  Qatar',margin,top-16,12,false,grey);
    label('QAR',right,top-16,12,true,blue,'right');
    rect(margin,top-7,324,1.5,blue);
    let y=top;
    for(const block of blocks){
      if(block.lines[0].style==='total')rect(9,y,342,block.height,'#e6f2fd');
      y+=9;
      for(const l of block.lines){
        const color=l.style==='detail'?grey:l.style==='total'?blue:ink;
        label(l.text,margin,y+l.size,l.size,l.bold,color,'left',l.space);
        if(l.amount)label(l.amount,right,y+l.size,l.size,l.bold,color,'right',151);
        y+=l.step;
      }
      y+=9;rect(margin,y,324,0.7,'#cbd5e0');
    }
    if(last){
      label('Thank you for shopping with us.',margin,y+26,12,false,grey,'left',176);
      label(db.shop,margin,y+47,14,true,ink,'left',172);
      if(signature)fit(signature,202,y+8,139,50);
      rect(200,y+62,142,1,ink);
      label(db.signer||'Authorised signature',271,y+79,12,true,ink,'center',142);
      if(db.signer)label('Authorised signature',271,y+94,11,false,grey,'center',142);
    }
    label('DESIGN PREVIEW',margin,height-16,10,true,grey);
    label((index+1)+' / '+sheets.length,right,height-16,11,false,grey,'right');
    return {canvas,w:226.77,h:226.77*height/width,description:words.join(' · ')};
  });
}


function refund(id, i) {
  let s = sale(id),
    x = s.lines[i];
  modal(
    'Return ' + esc(x.name),
    form(
      'returnSave',
      '<input type="hidden" name="id" value="' +
        id +
        '"><input type="hidden" name="i" value="' +
        i +
        '">' +
        qty('Quantity', 'q', 1, 1, x.q - x.returned) +
        sel('Stock action', 'action', ['Restock', 'Damaged · keep out of stock']) +
        sel('Refund via', 'method', methods, s.method) +
        field('Reason', 'reason', '', 'text', 'required') +
        '<small>Uses the discounted price. Any outstanding balance is reduced first.</small><b id="refundSum"></b>',
      'Confirm return',
    ),
  );
  let q = dlg.querySelector('[name=q]');
  q.oninput = () => {
    let n = returnValue(x, +q.value);
    $('#refundSum').textContent = 'Return ' + money(n) + ' · Pay back ' + money(Math.max(0, n - due(s)));
  };
  q.oninput();
}

function returnValue(x, q) {
  return Math.round((x.net * (q + x.returned)) / x.q) - Math.round((x.net * x.returned) / x.q);
}

function returnSave(f) {
  let s = sale(+f.id),
    x = s.lines[f.i],
    q = +f.q;
  need(
    +x.r > 0 &&
      today() < shift(s.d, x.r) &&
      Number.isInteger(q) &&
      q > 0 &&
      f.reason.trim() &&
      q <= x.q - x.returned,
    'Return no longer eligible',
  );
  let amount = returnValue(x, q),
    credit = Math.min(amount, due(s));
  db.refunds.push({
    ...f,
    sid: s.id,
    t: time(),
    name: x.name,
    d: today(),
    amount,
    credit,
    cost: f.action === 'Restock' ? x.cost * q : 0,
  });
  x.returned += q;
  if (f.action === 'Restock') product(x.id).q += q;
  else product(x.id).hold = true;
  save('Return recorded');
  receipt(s.id);
}

// Customer and supplier balances

function people() {
  let c = group === 'Customers',
    a = c ? db.sales : db.buys,
    bal = c ? due : owed;
  return (
    '<div class="stack">' +
    title('People') +
    grid(
      metric('To collect · QAR', fmt(sum(db.sales, due))),
      metric('To pay · QAR', fmt(sum(db.buys, owed))),
    ) +
    '<div class="chips">' +
    ['Customers', 'Suppliers']
      .map((x) => btn(x, "group='" + x + "';render()", group === x ? 'active' : ''))
      .join('') +
    '</div>' +
    card(
      head(c ? 'Customer invoices' : 'Supplier purchases') +
            a
              .filter((x) => !c || x.name)
              .map((x) =>
                item(
                  tile(c ? 'people' : 'box'),
                  esc(x.name),
                  esc(x.tel) + ' ' + (c ? '#' + x.id : esc(x.label)) + ' · ' + date(x.d),
                  tag(bal(x) ? money(bal(x)) + ' due' : 'Settled', bal(x) ? 'amber' : 'green'),
                  c ? 'receipt(' + x.id + ')' : 'supplier(' + a.indexOf(x) + ')',
                ),
              )
              .join(''),
    ) +
    '</div>'
  );
}

function supplier(i) {
  let b = db.buys[i];
  modal(
    esc(b.name),
    '<div class="stack">' +
      esc(b.label) + line('Purchase ID',purchaseRef(i))+
      (b.reference?line('Reference',esc(b.reference)):'')+line('Date',date(b.d))+
      line('Purchase', money(b.amount)) +
      line('Initially paid · '+esc(b.method), money(b.paid)) +
      db.payments
        .filter((x) => x.bid === i)
        .map((x) => line(esc(joinDetails(date(x.d),x.method,x.reference)), money(x.amount)))
        .join('') +
      line('Outstanding', money(owed(b))) +
      (owed(b) ? btn('Pay supplier', 'payment(' + i + ',true)', 'primary') : '') +
      '</div>',
  );
}

function payment(i, b) {
  let n = b ? owed(db.buys[i]) : due(sale(i));
  modal(
    b ? 'Pay supplier' : 'Receive payment',
    form(
      'paySave',
      '<input type="hidden" name="id" value="' +
        i +
        '"><input type="hidden" name="kind" value="' +
        (b ? 'bid' : 'sid') +
        '">' +
        line('Outstanding', money(n)) +
        amt('Amount', 'amount', n / 100) +
        sel('Method', 'method', methods)+
        field('Payment reference','reference','','text','maxlength="80"')+
        field('Notes','note','','text','maxlength="160"')+
        field('Payment date','d',today(),'date','required min="'+(b?db.buys[i]:sale(i)).d+'" max="'+today()+'"'),
      'Record payment',
    ),
  );
}

function paySave(f) {
  let b = f.kind === 'bid',
    i = +f.id,
    x = b ? db.buys[i] : sale(i),
    amount = cents(f.amount);
  need(amount > 0 && amount <= (b ? owed(x) : due(x)), 'Check payment amount');
  need(f.d>=x.d && f.d<=today(),'Check the payment date.');
  db.payments.unshift({
    d:f.d,t:f.d===today()?time():'',reference:f.reference,note:f.note,
    [f.kind]: i,
    amount,
    name: x.name,
    method: f.method,
  });
  save('Payment recorded');
}

// Settings, printer preview and simulated sync

function more() {
  return (
    '<div class="stack">' +
    title('More') +
    '<div class="split">' +
    card(
      
        menu('report', 'Reports', 'Sales, profit and WhatsApp sharing', "navTo('reports')", 'green') +
        menu('expense', 'Expenses', 'Record shop costs', "navTo('expenses')", 'amber') +
        menu('expense', 'Cash drawer', 'Opening and closing balances', "navTo('cash')", 'purple'),
    ) +
    card(
      menu('print', 'Receipt printer', 'Bluetooth setup preview', 'printer()') +
        menu('swap', 'Offline sales', 'Try the pending queue', 'syncBox()') +
        menu('refresh','Update app','Version '+appVersion,'updatePanel()')+
        menu('gear', 'Shop settings', 'Name, demo PIN and reset', 'settings()') +
        menu('lock', 'Lock dashboard', 'Return to PIN screen', 'lock()'),
    ) +
    '</div></div>'
  );
}

function printer() {
  modal(
    'Receipt printer',
    '<div class="stack">' +
      note('Bluetooth preview only. No hardware connection is made.') +
      sel('Receipt width', 'width', ['80 mm', '58 mm'], db.width || '80 mm') +
      btn(
        'Simulate pairing',
        'db.width=dlg.querySelector("select").value;db.paired=true;persist();printer()',
        'primary',
      ) +
      (db.paired
        ? tag('Demo printer paired · ' + db.width, 'green') +
          btn('Preview test receipt', 'testPrint()', 'outline')
        : '') +
      '<small>Use a compatible Android and Windows thermal printer. Test with the exact model before purchase.</small></div>',
  );
}

function testPrint() {
  modal(
    'Test print',
    '<section class="receipt">' +
      brandImage() +
      '<h2>' +
      esc(db.shop) +
      '</h2><p>Sample thermal receipt · ' +
      db.width +
      '</p>' +
      line('USB cable × 1', 'QAR 30') +
      line('Total', 'QAR 30') +
      '</section>' +
      btn('Browser print', 'window.print()', 'primary'),
  );
}

function syncBox() {
  modal(
    'Offline sales preview',
    '<div class="stack">' +
      note(
        'This HTML demo saves locally. The switch simulates losing and restoring internet. There is no cloud database. Keep this tab open when testing offline.',
      ) +
      line('Pending changes', db.pending) +
      btn(
        db.offline ? 'End simulated outage' : 'Simulate outage',
        'db.offline=!db.offline;persist();closeBox();reconnect();render()',
        'primary',
      ) +
      '<small>Try recording a sale during the outage. Restoring connectivity clears the demo queue. The Android version will retain pending transactions until the server confirms them.</small></div>',
  );
}

function settings() {
  modal(
    'Shop settings',
    form(
      'settingsSave',
      field('Shop name', 'shop', db.shop, 'text', 'required maxlength="32"') +
        '<img id="photoPreview" class="brandImg" ' +
        (db.image ? 'src="' + esc(db.image) + '"' : 'hidden') +
        ' alt="Shop logo"><input type="hidden" name="photo" value="' +
        esc(db.image) +
        '"><label>Optional shop logo<input type="file" accept="image/*" onchange="photoFile(this)"></label>' +
        btn('Remove logo', "setPhoto('')", 'link') +
        signatureSettings() +
        qty('Financial year starts in month (1–12)', 'fy', db.fy || 1, 1, 12) +
        field('Owner name', 'owner', owner(), 'text', 'required maxlength="24"') +
        field(
          'Demo PIN · visible on welcome screen',
          'pin',
          db.pin,
          'text',
          'pattern="[0-9]{4}" required inputmode="numeric"',
        ) +
        line('Currency', 'QAR') +
        line('Time zone', 'Asia/Qatar') +
        note('Use fictitious details only. This prototype has no secure authentication.'),
      'Save settings',
    ) +
      btn(
        blankMode ? 'Switch to sample shop' : 'Switch to empty shop',
        "location.hash=blankMode?'':'empty';location.reload()",
        'outline full space',
      ) +
      btn('Reset all demo data', 'resetDemo()', 'danger full space'),
  );
}

function settingsSave(f) {
  need(f.shop.trim(), 'Enter a shop name');
  db.shop = f.shop.trim();
  db.image = f.photo;
  db.signature = f.signature;
  db.signer = f.signer.trim();
  db.contact = f.contact.trim();
  db.fy = +f.fy;
  db.owner = f.owner.trim() || 'Owner';
  db.pin = f.pin;
  save('Settings saved', false);
}

function resetDemo() {
  if (confirm('Replace all changes in this browser with the original samples?')) {
    db = blankMode
      ? {
          ...seed(),
          products: [],
          sales: [],
          payments: [], expenses: [],
          refunds: [],
          buys: [],
        }
      : seed();
    persist();
    location.reload();
  }
}

// Expenses and cash drawer

// Expenses and financial activity. All money stays in integer dirhams.
const expenseTypes = ['Shop rent','Wi-Fi / internet','Electricity','Water','Phone bills',
  'Staff salaries','Repairs and maintenance','Transport','Delivery','Shop supplies',
  'Food and refreshments','Advertising','Bank fees','Licences','Other'];
const expenseType = x => x.category || x.name || 'Other';
const joinDetails = (...parts) => parts.filter(Boolean).join(' · ');
const purchaseRef = i => 'P-' + String(i+1).padStart(4,'0');
const decimal = n => (n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function expense(){
  modal('Add expense',form('expenseSave',
    sel('Expense type','category',expenseTypes,'Other')+
    amt('Amount · QAR','amount')+
    field('Description or billing month','name','','text','maxlength="120" placeholder="December shop rent"')+
    field('Paid to','payee','','text','maxlength="100" placeholder="Landlord, provider or employee"')+
    field('Bill or payment reference','reference','','text','maxlength="80"')+
    sel('Paid by','method',methods)+
    field('Date','d',today(),'date','required max="'+today()+'"')+
    field('Notes','note','','text','maxlength="200"'),'Record expense'));
}
function expenseSave(f){
  const amount=cents(f.amount);
  need(Number.isSafeInteger(amount)&&amount>0,'Enter an amount above zero.');
  need(f.category!=='Other'||f.name.trim(),'Describe the expense.');
  db.expenses.unshift({...f,name:f.name.trim()||f.category,amount,t:f.d===today()?time():''});
  query='';
  save('Expense recorded');
}
// Each source record appears once. Transfers against old invoices stay separate from revenue.
function activities(){
  const rows=[];
  for(const s of db.sales){
    const products=s.lines.flatMap(x=>[x,product(x.id)||{}]);
    rows.push({kind:'Sales',type:'Sale',icon:'flight',tone:'in',d:s.d,t:s.t,n:s.total,
      cost:sum(s.lines,x=>x.cost*x.q),title:'Sold · '+s.lines[0].name+(s.lines.length>1?' +'+(s.lines.length-1):''),
      subtitle:buyer(s),ref:'#'+s.id,method:s.method,action:'receipt('+s.id+')',
      status:due(s)?'Due '+fmt(due(s)):s.lines.every(x=>x.returned===x.q)?'Returned':s.lines.some(x=>x.returned)?'Part returned':'Paid',
      ids:s.lines.flatMap(identifiers).filter(x=>x.startsWith('IMEI')),
      search:[s.tel,...products.flatMap(x=>[x.name,x.code,x.cat,x.brand,x.modelNo,x.sku,x.storage,x.shade,...identifiers(x)])],
      lines:[buyer(s)+'  /  #'+s.id,...s.lines.flatMap(x=>[x.name+' × '+x.q+(s.lines.length>1?'   ·   '+decimal(x.net):''),...identifiers(x)]),
        ...(s.paid!==s.total?['Paid at sale '+decimal(s.paid)]:[]),...(s.discount?['Discount included '+decimal(s.discount)]:[]),
        ...(s.trade?['Trade-in '+(s.incoming?.name||'')+'   ·   '+decimal(s.trade)]:[]),
        ...(s.total-s.paid-s.trade?['Credit at sale '+decimal(s.total-s.paid-s.trade)]:[])],source:s});
  }
  db.refunds.forEach((r,i)=>{
    const s=sale(r.sid),x=s?.lines[r.i];
    rows.push({kind:'Returns',type:'Return',icon:'flight',tone:'out',d:r.d,t:r.t,n:-r.amount,cost:-r.cost,
      title:'Return · '+r.name,subtitle:s?buyer(s):'Customer',ref:'#'+r.sid,method:r.method,
      action:'returnInfo('+i+')',status:'Returned',ids:x?identifiers(x):[],search:[s?.tel,x?.code,x?.modelNo,x?.sku],
      lines:[(s?buyer(s):'Customer')+'  /  #'+r.sid,r.name+' × '+r.q,...(x?identifiers(x):[]),
        joinDetails(r.reason,r.action),...(r.credit?['Refund '+decimal(r.amount-r.credit)+'   ·   Credit reduced '+decimal(r.credit)]:[])],source:r});
  });
  db.expenses.forEach((x,i)=>{
    const details=[x.name!==expenseType(x)?x.name:'',x.payee?'Paid to '+x.payee:'',
      x.reference?'Ref '+x.reference:'',x.note].filter(Boolean);
    rows.push({kind:'Expenses',type:'Expense',icon:'expense',tone:'spent',d:x.d,t:x.t,n:-x.amount,
      title:expenseType(x),subtitle:details.join(' · '),ref:x.method,method:x.method,status:'Expense',
      action:'activityDetail("Expenses",'+i+')',index:i,lines:[expenseType(x),...details],source:x});
  });
  db.buys.forEach((x,i)=>{
    rows.push({kind:'Suppliers',type:'Purchase',icon:'box',tone:'purchase',d:x.d,t:x.t,n:x.amount,
      title:x.name,subtitle:x.label,ref:purchaseRef(i),method:x.method,status:owed(x)?'Due '+fmt(owed(x)):'Paid',
      action:'supplier('+i+')',search:[x.tel],lines:[x.name+'  /  '+purchaseRef(i),x.label,
        x.reference?'Supplier reference '+x.reference:'','Paid on purchase '+decimal(x.paid)+'   ·   Credit '+decimal(x.amount-x.paid)].filter(Boolean),source:x});
  });
  db.payments.forEach((x,i)=>{
    const received=x.sid!=null, bill=received?sale(x.sid):db.buys[x.bid];
    const ref=received?'#'+x.sid:purchaseRef(x.bid);
    const type=received?'Due received':'Supplier paid';
    rows.push({kind:'Dues',type,icon:'swap',tone:received?'in':'spent',d:x.d,t:x.t,n:received?x.amount:-x.amount,
      title:x.name||bill?.name||type,subtitle:joinDetails(type,x.method,x.reference),ref,method:x.method,
      status:received?'Collected':'Paid out',action:'activityDetail("Dues",'+i+')',index:i,search:[bill?.tel],
      lines:[(x.name||bill?.name||type)+'  /  '+ref,received?bill?.lines.map(l=>l.name).join(', '):bill?.label,
        x.reference?'Ref '+x.reference:'',x.note].filter(Boolean),source:x});
  });
  for(const [d,x] of Object.entries(db.cash)){
    rows.push({kind:'Drawer',type:'Drawer',icon:'book',tone:'purchase',d,t:'',n:null,
      title:'Cash drawer',subtitle:x.count===''?'Opening recorded':'Closing count',ref:'Cash',method:'Cash',status:'',
      action:"navTo('cash')",lines:['Opening '+decimal(cents(x.opening)),x.count===''?'No closing count':
        'Counted '+decimal(cents(x.count))+'   ·   Difference at count '+decimal(x.diff)],source:x});
  }
  return rows.sort((a,b)=>(b.d+(b.t||'')).localeCompare(a.d+(a.t||'')));
}
function activityDetail(kind,index){
  const row=activities().find(x=>x.kind===kind&&x.index===index);
  const p=row.source;
  modal(row.type,'<div class="stack">'+line('Amount',money(Math.abs(row.n)))+
    line('Recorded',joinDetails(date(row.d),row.t))+line('Method',esc(row.method))+
    row.lines.map(v=>'<div class="recordLine">'+esc(v)+'</div>').join('')+
    (kind==='Dues'?btn('Open linked record',p.sid!=null?'receipt('+p.sid+')':'supplier('+p.bid+')','outline'):'')+'</div>');
}
function figures(rows){
  let sales=0,returns=0,cost=0,expenses=0,collected=0,paid=0,purchases=0,initial=0,received=0,refunds=0,count=0;
  for(const x of rows){
    switch(x.kind){
      case 'Sales':sales+=x.n;cost+=x.cost;received+=x.source.paid;count++;break;
      case 'Returns':returns-=x.n;cost+=x.cost;refunds+=x.source.amount-x.source.credit;break;
      case 'Expenses':expenses-=x.n;break;
      case 'Dues':if(x.n>0)collected+=x.n;else paid-=x.n;break;
      case 'Suppliers':purchases+=x.n;initial+=x.source.paid;break;
    }
  }
  const net=sales-returns,gross=net-cost,profit=gross-expenses;
  return {sales,returns,cost,expenses,collected,paid,purchases,initial,received,refunds,count,net,gross,profit,
    flow:received+collected-refunds-expenses-initial-paid};
}
function groupDays(rows){
  const map=new Map();
  for(const x of rows){
    if(!map.has(x.d))map.set(x.d,[]);
    map.get(x.d).push(x);
  }
  return [...map].map(([d,entries])=>({d,entries,...figures(entries)}));
}
function activityHTML(tab,search){
  let html='';
  const words=search.trim().toLowerCase().split(/\s+/);
  for(const day of groupDays(activities())){
    const matches=day.entries.filter(x=>{
      if(tab!=='All'&&tab!==x.kind&&!(tab==='Suppliers'&&x.kind==='Dues'&&x.n<0))return false;
      const text=[x.d,date(x.d),x.title,x.type,x.ref,x.method,x.subtitle,...x.lines,...(x.search||[])].join(' ').toLowerCase();
      return words.every(w=>text.includes(w));
    });
    if(!matches.length)continue;
    const totals=tab==='Expenses'?['Expenses '+money(day.expenses)]:
      tab==='Returns'?['Returns '+money(day.returns)]:
      tab==='Dues'?['Received '+money(day.collected),'Paid '+money(day.paid)]:
      tab==='Suppliers'?['Purchases '+money(day.purchases),'Paid '+money(day.initial+day.paid)]:
      ['Sales '+money(day.sales),...(day.returns?['Net sales '+money(day.net)]:[]),
       ...(tab==='All'?['Expenses '+money(day.expenses),'Profit '+money(day.profit)]:[])];
    html+='<h3 class="dayLabel">'+date(day.d,{day:'2-digit',month:'long',year:'numeric'})+
      '<span class="dailyTotal">'+totals[0]+totals.slice(1).map(v=>'<small>'+v+'</small>').join('')+'</span></h3><section class="card ledger">';
    for(const x of matches){
      html+=btn('<span class="flight">'+icon(x.icon)+'</span><span><b>'+esc(x.title)+'</b>'+
        (x.ids||[]).map(v=>'<small class="imeiLine">'+esc(v)+'</small>').join('')+
        (x.subtitle?'<small>'+esc(x.subtitle)+'</small>':'')+
        '<small>'+esc(joinDetails(x.t,x.ref))+'</small></span><span class="value">'+
        (x.n===null?'':(x.n<0?'−':x.kind==='Suppliers'?'':'+')+money(Math.abs(x.n)))+
        '<small>'+esc(tab==='Expenses'?'':x.status)+'</small></span>',x.action,'movement '+x.tone);
    }
    html+='</section>';
  }
  return html||empty('No matching records.');
}
function historyRows(){return journalTab==='Outstanding'?outstandingRows():activityHTML(journalTab,query)}


function movement() {
  let cash = (x) => x.d === today() && x.method === 'Cash';
  return (
    sum(db.sales.filter(cash), (x) => x.paid) -
    sum(db.expenses.filter(cash), (x) => x.amount) -
    sum(db.buys.filter(cash), (x) => x.paid) +
    sum(db.payments.filter(cash), (x) => (x.sid ? x.amount : -x.amount)) -
    sum(db.refunds.filter(cash), (x) => x.amount - x.credit)
  );
}

function cash() {
  let v = db.cash[today()] || {};
  return (
    '<div class="stack">' +
    sub('Cash drawer') +
    card(
      '<div class="stack"><small>Optional · ' +
        date(today()) +
        '</small>' +
        form(
          'cashSave',
          amt('Opening cash · QAR', 'opening', v.opening ?? 0, 'required oninput="countCash()"') +
            line('Net cash movement today', money(movement())) +
            '<div id="expected"></div>' +
            amt('Cash counted at closing · optional', 'count', v.count ?? '', 'oninput="countCash()"') +
            '<div id="difference"></div>',
          'Save drawer count',
        ) +
        '</div>',
    ) +
    card(
      head('Saved counts') +
        Object.entries(db.cash)
          .reverse()
          .map(([d, c]) => line(date(d), c.count === '' ? 'Open' : 'Difference ' + money(c.diff)))
          .join(''),
    ) +
    '</div>'
  );
}

function countCash() {
  let a = $('[name=opening]'),
    b = $('[name=count]');
  if (!a || !b) return;
  let n = cents(a.value) + movement();
  $('#expected').innerHTML = line('Expected cash', money(n));
  $('#difference').innerHTML = b.value === '' ? '' : line('Over / short', money(cents(b.value) - n));
  return cents(b.value) - n;
}

function cashSave(f) {
  db.cash[today()] = {
    ...f,
    diff: countCash(),
  };
  save('Cash count saved');
}

// Reports and sharing

function setPeriod(p) {
  period = p;
  to = today();
  from =
    p === 'Today'
      ? to
      : p === 'Week'
        ? day(-6)
        : p === 'Month'
          ? to.slice(0, 7) + '-01'
          : p === 'Year'
            ? to.slice(0, 4) + '-01-01'
            : from;
  render();
}

function reportBody() {
  let z = stats(from, to),
    top = {};
  for (let s of db.sales.filter((x) => x.d >= from && x.d <= to))
    for (let x of s.lines) top[x.id] = (top[x.id] || 0) + x.q;
  return (
    '<h2>' +
    esc(db.shop) +
    '</h2><small>Sample business report · Qatar<br>' +
    date(from) +
    ' – ' +
    date(to) +
    '</small><br>' +
    line('Invoices', z.count) +
    line('Net sales', money(z.sales)) +
    line('Cost of goods', money(z.cost)) +
    line('Gross profit', money(z.sales - z.cost)) +
    line('Expenses', money(z.expenses)) +
    line('Net operating profit', money(z.profit)) +
    '<h3 class="space">Current balances</h3>' +
    line('Customer dues', money(sum(db.sales, due))) +
    line('Supplier dues', money(sum(db.buys, owed))) +
    line('Stock at cost', money(sum(db.products, (x) => x.q * x.cost))) +
    '<h3 class="space">Top items · units before returns</h3>' +
    Object.entries(top)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, n]) => line(esc(product(id).name), n))
      .join('')
  );
}

function reports() {
  return (
    '<div class="stack">' +
    sub('Reports') +
    '<div class="chips">' +
    ['Today', 'Week', 'Month', 'Year', 'Custom']
      .map((x) => btn(x, "setPeriod('" + x + "')", period === x ? 'active' : ''))
      .join('') +
    '</div><small>' +
    {
      Today: 'Today',
      Week: 'Last 7 days',
      Month: 'Month to date',
      Year: 'Year to date',
      Custom: 'Choose an inclusive date range',
    }[period] +
    '</small>' +
    (period === 'Custom'
      ? grid(
          field('From', 'from', from, 'date', 'onchange="if(this.value){from=this.value;render()}"'),
          field('To', 'to', to, 'date', 'onchange="if(this.value){to=this.value;render()}"'),
        )
      : '') +
    (from > to
      ? note('Choose an end date on or after the start date.')
      : card('<div class="receipt">' + reportBody() + '</div>') +
        btn(icon('share') + ' Share report / Save PDF', 'reportModal()', 'primary')) +
    '</div>'
  );
}

function reportModal(){
  run(()=>statementPreview({start:from,end:to,scope:'Full records'}));
}
// One camera session for the whole box. Keep the original form, including unsaved inputs.
let boxScan;
const scanFields = {
  imei:'IMEI 1', imei2:'IMEI 2', serial:'Serial number', name:'Model',
  brand:'Brand', modelNo:'Model number', storage:'Storage', ram:'RAM',
  shade:'Colour', eid:'EID', meid:'MEID', sku:'SKU', region:'Region', code:'Product code'
};
function scanDevice(){
  document.body.append($('#toast'));
  const form=dlg.querySelector('form'), nodes=[...dlg.childNodes], top=dlg.scrollTop;
  boxScan={form, seen:new Set(), options:new Set()};
  restore=()=>{
    stop();
    dlg.replaceChildren(...nodes);
    dlg.scrollTop=top;
    boxScan=null;
  };
  modal('Scan device label','<div class="stack">'+
    '<small>Point at one box. Keep all its barcodes or QR code in view. Check the order of unlabelled IMEIs before applying.</small>'+
    '<video playsinline muted hidden></video><small role="status" id="scanmsg">Opening camera…</small>'+
    '<div id="readings" class="stack"></div>'+
    btn('Apply details','run(applyDevice)','primary')+
    '<details><summary>Paste codes or try a sample</summary><div class="stack">'+
    '<textarea id="codes" placeholder="Paste a QR payload or one barcode per line"></textarea>'+
    btn('Read pasted codes',"readBox($('#codes').value)",'outline')+
    btn('Try sample label','sampleLabel()','outline')+'</div></details></div>','restore()');
  renderReadings({});
  camera();
}
function sampleLabel(){
  const n=100+Math.floor(Math.random()*8500);
  readBox(JSON.stringify({model:'Galaxy S24',brand:'Samsung',imei1:fake(n),imei2:fake(n+1),
    serial:'DEMO'+n,storage:'256 GB',color:'Black'}));
}
function readBox(raw){
  const state=boxScan;
  if(!state || state.seen.has(raw))return;
  state.seen.add(raw);
  const chosen=Object.fromEntries([...dlg.querySelectorAll('[data-key]')].map(el=>[el.dataset.key,el.value]));
  const aliases={imei1:'imei',sn:'serial',serialnumber:'serial',serialno:'serial',model:'name',
    modelnumber:'modelNo',modelno:'modelNo',manufacturer:'brand',color:'shade',colour:'shade',
    capacity:'storage',barcode:'code'};
  function capture(label,value){
    if(typeof value!=='string' && typeof value!=='number')return;
    let v=String(value).trim();
    if(!v || v.length>160)return;
    let key=label.toLowerCase().replace(/[^a-z0-9]/g,'');
    if(Object.hasOwn(aliases,key))key=aliases[key];
    if(!key && validIMEI(v))key=chosen.imei?'imei2':'imei';
    if(key==='imei'||key==='imei2'){
      v=v.replace(/[\s-]/g,'');
      if(!validIMEI(v))return;
      if(chosen[key==='imei'?'imei2':'imei']===v)return;
    }
    state.options.add(v);
    if(Object.hasOwn(scanFields,key)&&!chosen[key])chosen[key]=v;
  }
  try{
    const obj=JSON.parse(raw);
    if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error();
    Object.entries(obj).forEach(([k,v])=>capture(k,v));
  }catch{
    const chunks=raw.replace(/\s+(?=(?:IMEI\s*[12]?|S\/N|serial(?: number)?|model|brand|storage|color)\s*[:=])/gi,'\n');
    for(const part of chunks.split(/[\n\r;,|&]+/)){
      const m=part.trim().match(/^([a-z][a-z0-9 /_.-]{0,24}?)\s*[:=]\s*(.+)$|^(IMEI\s*[12]?|S\/N|SN|Serial(?: number)?)\s+(.+)$/i);
      if(m)capture(m[1]||m[3],m[2]||m[4]);
      else capture('',part);
    }
  }
  const candidates=[...state.options].filter(v=>/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9-]{6,32}$/.test(v)&&!Object.values(chosen).includes(v));
  if(!chosen.serial && candidates.length===1)chosen.serial=candidates[0];
  renderReadings(chosen);
  $('#scanmsg').textContent=state.options.size+' values read. Check each field and assign any unlabelled serial from the list.';
}
function renderReadings(chosen){
  const {form,options}=boxScan;
  const keys=Object.keys(scanFields).filter(k=>form.elements[k] &&
    (['imei','imei2','serial'].includes(k)||chosen[k]));
  $('#readings').innerHTML=keys.map(k=>{
    const old=form.elements[k].value;
    return '<label>'+scanFields[k]+(old?' · currently '+esc(old):'')+
      '<select data-key="'+k+'"><option value="">Keep current value</option>'+
      [...options].map(v=>'<option '+(chosen[k]===v?'selected':'')+' value="'+esc(v)+'">'+esc(v)+'</option>').join('')+
      '</select></label>';
  }).join('');
}
function applyDevice(){
  const form=boxScan.form;
  const changes=[...dlg.querySelectorAll('[data-key]')].filter(el=>el.value);
  need(changes.length,'Read or select at least one value.');
  const values=Object.fromEntries(changes.map(el=>[el.dataset.key,el.value]));
  const a=values.imei||form.elements.imei.value,b=values.imei2||form.elements.imei2.value;
  need((!a||validIMEI(a))&&(!b||validIMEI(b))&&(!a||a!==b),'Check both IMEIs. Each must be a different valid 15-digit number.');
  const overwrite=changes.some(el=>form.elements[el.dataset.key].value && form.elements[el.dataset.key].value!==el.value);
  if(overwrite&&!confirm('Replace the existing values shown for the selected fields?'))return;
  for(const [k,v] of Object.entries(values))form.elements[k].value=v;
  restore();
  toast('Details filled. Review the form before saving.');
}

// A hosted release advertises its version in the same HTML entry point.
const appVersion=document.querySelector('meta[name="app-version"]').content;
function updatePanel(){
  const hosted=/^https?:$/.test(location.protocol);
  modal('App updates','<div class="stack">'+line('Current version',appVersion)+
    '<p id="updateStatus" role="status">'+(hosted?
      'Update checks this shop website for a newer release and reloads it automatically. Saved records stay in this browser.':
      'This copy is open from a file. To update it, replace the files with the latest release and reopen the page. Automatic updates work on the hosted website.')+
    '</p>'+(hosted?btn(icon('refresh')+' Update','updateApp(this)','primary'):
      btn('Reload replaced files','reloadLocalRelease()','primary'))+'</div>');
  if(hosted)updateApp(dlg.querySelector('button.primary'));
}
function reloadLocalRelease(){
  persist();
  if(volatile||cart.length||trade)return toast('Save your records and finish the current sale first.');
  location.reload();
}
async function updateApp(button){
  const msg=$('#updateStatus');
  if(cart.length||trade){msg.textContent='Finish the current sale before updating.';return}
  persist();
  if(volatile){msg.textContent='Unable to save records. Update cancelled.';return}
  button.disabled=true;
  msg.textContent='Checking for updates…';
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
  try{
    const url=new URL(location.href);
    url.searchParams.set('releaseCheck',Date.now());
    const res=await fetch(url,{cache:'no-store',signal:controller.signal,mode:'same-origin'});
    if(!res.ok)throw Error();
    const doc=new DOMParser().parseFromString(await res.text(),'text/html');
    const next=doc.querySelector('meta[name="app-version"]')?.content;
    if(!/^\d+\.\d+\.\d+$/.test(next))throw Error();
    const delta=next.split('.').map((n,i)=>Number(n)-Number(appVersion.split('.')[i])).find(n=>n);
    if(!delta||delta<0){msg.textContent='You have the latest available version.';return}
    for(const el of doc.querySelectorAll('script[src],link[rel=stylesheet]')){
      const asset=new URL(el.getAttribute('src')||el.getAttribute('href'),url);
      const file=await fetch(asset,{cache:'reload',mode:'same-origin',signal:controller.signal});
      if(!file.ok||/text\/html/.test(file.headers.get('content-type')||''))throw Error();
      await file.text();
    }
    if(!button.isConnected||!dlg.open||cart.length||trade)return;
    url.searchParams.delete('releaseCheck');
    url.searchParams.set('release',next);
    location.replace(url.href);
  }catch{
    msg.textContent='Could not load a verified release version. Check the connection and try again. Your current version is unchanged.';
  }finally{
    clearTimeout(timeout);
    button.disabled=false;
  }
}

let scanDest, restore;

// Camera scanning and manual fallback

function scan(dest, mode = 'code') {
  scanDest = dest;
  scan.imeiMode = mode === 'IMEI';
  let v = dlg.querySelector('form') ? Object.fromEntries(new FormData(dlg.querySelector('form'))) : {},
    tr = dlg.querySelector('h2')?.textContent === 'Trade-in phone';
  restore = () =>
    dest === 'search'
      ? closeBox()
      : tr
        ? tradeIn(v)
        : stockDraft.type === 'edit'
          ? deviceEdit(stockDraft.id, v)
          : stock(stockDraft.type, stockDraft.id, v);
  modal(
    mode === 'IMEI' || dest.startsWith('imei') ? 'Scan IMEI' : 'Scan barcode or QR',
    '<div class="stack"><small>Point at one code. Review the detected value before using it. Camera support depends on the browser.</small><video playsinline muted hidden></video>' +
      btn(icon('scan') + ' Start camera', 'camera()', 'primary') +
      field('Scanned or typed value', 'raw', '', 'text', 'id="raw"') +
      btn('Use this code', 'run(useCode)', 'outline') +
      btn('Try a sample code', 'sampleCode()', 'link') +
      '<small id="scanmsg">The camera runs only when requested. No images are uploaded.</small></div>',
    'restore()',
  );
}

function sampleCode() {
  let p = db.products.find((x) => x.phone && x.q);
  $('#raw').value =
    scanDest === 'search'
      ? p?.imei || 'MD-105'
      : scanDest === 'code'
        ? 'SAMPLE-' + Date.now().toString().slice(-6)
        : fake(100 + Math.floor(Math.random() * 9000));
}

function useCode() {
  let v = $('#raw').value.trim();
  need(v, 'Scan or enter a code');
  if (scan.imeiMode || scanDest.startsWith('imei')) {
    const candidates = [
      ...new Set((v.match(/\d{15,}/g) || []).map((x) => x.slice(0, 15)).filter(validIMEI)),
    ];
    if (candidates.length > 1) {
      $('#scanmsg').innerHTML =
        'Choose the correct IMEI ' +
        candidates
          .map((x) => btn(x, "$('#raw').value='" + x + "';run(useCode)", 'outline full'))
          .join('');
      return;
    }
    v = candidates[0] || v;
    need(validIMEI(v), 'Select the 15-digit IMEI barcode, or enter it manually.');
  }
  restore();
  if (scanDest === 'search') {
    filter = 'All';
    query = v;
    $('input[type=search]').value = v;
    results();
  } else {
    let field = dlg.querySelector('[name=' + scanDest + ']');
    field.value = v;
    field.scrollIntoView({
      block: 'center',
    });
  }
}
async function camera() {
  let video = $('video'),
    msg = $('#scanmsg');
  stop();
  try {
    if (!window.BarcodeDetector)
      throw Error('No browser barcode reader here. Use a sample or type the code.');
    let reader = new BarcodeDetector(),
      s = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: {
            ideal: 'environment',
          },
        },
      });
    if (!video.isConnected || !dlg.open) {
      s.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = s;
    video.srcObject = s;
    video.hidden = false;
    await video.play();
    msg.textContent = 'Looking for a code…';
    scanTimer = setInterval(async () => {
      if (scanning || !video.isConnected) return;
      scanning = true;
      try {
        let codes = await reader.detect(video);
        if (codes.length && video.isConnected && dlg.open && stream===s) {
          if(boxScan){
            codes.sort((a,b)=>(a.boundingBox?.y||0)-(b.boundingBox?.y||0));
            for(const code of codes)readBox(code.rawValue);
            return;
          }
          stop();
          video.hidden = true;
          $('#raw').value = codes[0].rawValue;
          msg.textContent = 'Check the value. If several codes are visible, cover the others and retry.';
        }
      } catch {
        msg.textContent = 'Unable to read. Try manual entry.';
      } finally {
        scanning = false;
      }
    }, 300);
  } catch (e) {
    if(!video.isConnected)return;
    stop();
    msg.textContent = e.message + ' You can still type or try a sample.';
  }
}

// Counter navigation and dashboard
Object.assign(paths, {
  find: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  refresh: 'M21 3v6h-6M3 21v-6h6M20 9a8.5 8.5 0 0 0-16-1M4 15a8.5 8.5 0 0 0 16 1',
  moon: 'M21 15A9 9 0 0 1 9 3a9 9 0 1 0 12 12Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  bell: 'M4 18h16l-2-3v-5a6 6 0 1 0-12 0v5zM10 21h4',
  heart: 'M12 21 3 12C-3 4 7 0 12 7c5-7 15-3 9 5z',
  book: 'M5 18V5q0-2 2-2h12v18H7q-4-1 0-4h12M9 7h6',
  undo: 'M11 4 4 11l7 7M4 11h11a5 5 0 0 1 0 10h-2',
  qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4M14 20v1m7-7h.1',
  scan: 'M3 9V6q0-3 3-3h3m6 0h3q3 0 3 3v3m0 6v3q0 3-3 3h-3m-6 0H6q-3 0-3-3v-3M7 12h10',
});
const owner = () => db.owner || 'ALI';
const links = [
  ['home', 'home', 'Home'],
  ['box', 'box', 'Stock'],
  ['sell', 'receipt', 'Sell'],
  ['purchases', 'sell', 'Purchase'],
  ['people', 'people', 'People'],
];
const shortcuts = [
  ['receipt', 'New sale', "navTo('sell')"],
  ['scan', 'New item', 'stock()', '#6ecbd8', '#0096a3'],
  ['sell', 'Purchase', "navTo('purchases')", '#74df8b', '#10bb46'],
  ['expense', 'Expense', 'expense()'],
  ['book', 'Cash book', 'cashBook()', '#ffba43', '#ff9000'],
  ['lock', 'Close day', "navTo('cash')", '#8c83ee', '#5241e7'],
  ['undo', 'Return', "openHistory('Sales')", '#ff847b', '#ff2719'],
  ['swap', 'Trade-in', "navTo('sell');tradeIn()", '#a3a3ac', '#6e6e78'],
];
const alerts = () => db.products.filter(low);

// Current inventory at recorded unit cost, independent of the sales date range.
function stockValue(){
  return sum(db.products, p => p.q * p.cost);
}
function topBar() {
  let count = alerts().length+pendingMonths().length;
  return (
    '<div class="shop">' +
    brandImage() +
    '<div class="shopIdentity">'+esc(db.shop)+
    (page==='home'?btn('Stock value at cost <b>'+money(stockValue())+'</b>',"navTo('box')",'stockWorth'):'')+
    '</div></div><div class="tools">' +
    btn(icon('find'), "navTo('box');$('input[type=search]').focus()", '', 'Search stock') +
    btn(
      icon('refresh'),
      "reconnect();render();toast('Local figures refreshed · Demo only')",
      '',
      'Refresh',
    ) +
    btn(icon(db.dark ? 'sun' : 'moon'), 'db.dark=!db.dark;persist();render()', '', 'Switch theme') +
    btn(
      icon('bell') + (count ? '<span class="badge">' + count + '</span>' : ''),
      'alertBox()',
      '',
      'Alerts',
    ) +
    btn(icon('hamburger'), 'shopMenu()', 'avatar', 'Menu') +
    '</div>'
  );
}

function profile() {
  modal(
    esc(owner()) + ' · Owner',
    '<div class="stack">' +
      note('Design preview. Use sample information only. Records stay in this browser.') +
      btn('Shop name, owner and PIN', 'settings()', 'outline') +
      btn('Offline demo · ' + db.pending + ' pending', 'syncBox()', 'outline') +
      btn(icon('lock') + ' Lock dashboard', 'lock()', 'primary') +
      '</div>',
  );
}

function alertBox() {
  modal(
    'Notifications',
    reminderMenu()+alerts()
      .map((p) =>
        menu(
          'box',
          esc(p.name),
          p.q + ' remaining · Reorder at ' + p.low,
          "detail('" + p.id + "')",
          'amber',
        ),
      )
      .join('') || empty('No low stock alerts.'),
  );
}

function glyph(i) {
  let [k, , , a = '#72c3ff', b = '#007aec'] = shortcuts[i];
  const filled = {
    receipt:
      '<path fill="white" d="M4 2h16v20l-3-2-2 2-3-2-3 2-2-2-3 2Z"/><path d="M8 7h8M8 11h8M8 15h5" stroke="#408bdd" stroke-width="1.5"/>',
    sell: '<path fill="white" d="M1 3h4l1 3h16l-3 10H7L4 5H1Z"/><circle fill="white" cx="9" cy="20" r="2"/><circle fill="white" cx="17" cy="20" r="2"/>',
    expense:
      '<rect fill="white" x="2" y="4" width="20" height="16" rx="3"/><rect fill="#418fe3" x="13" y="9" width="10" height="7" rx="2"/><circle fill="white" cx="16" cy="12.5" r="1"/>',
    lock: '<rect x="4" y="9" width="16" height="13" rx="2" fill="white"/><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="white" stroke-width="2.5"/>',
    book: '<rect x="4" y="2" width="16" height="20" rx="2" fill="white"/><path d="M6 18h14" stroke="#f4a61b" stroke-width="2"/>',
  };
  return (
    '<span class="glyph" style="--top:' +
    a +
    ';--base:' +
    b +
    '">' +
    (filled[k] ? '<svg aria-hidden="true" viewBox="0 0 24 24">' + filled[k] + '</svg>' : icon(k)) +
    '</span>'
  );
}

function purchases() {
  return (
    '<div class="stack">' +
    title('Purchase', btn(icon('plus') + ' Receive', 'stock()', 'primary')) +
    grid(btn('Buy a phone', 'stock()', 'outline'), btn('Add goods', "stock('goods')", 'outline')) +
    btn('Restock an existing accessory', "navTo('box');setFilter('Accessories')", 'outline') +
    btn('Purchase history and payments',"openHistory('Suppliers')",'outline')+
    btn('Supplier balances',"group='Suppliers';navTo('people')",'outline')+
    '</div>'
  );
}

function favorites() {
  return (
    '<div class="stack">' +
    title('Favorites', btn('Edit', 'chooseFavorites()', 'outline')) +
    card(
      (db.favs ?? [0, 1, 3, 6])
        .map((i) => menu(shortcuts[i][0], shortcuts[i][1], '', shortcuts[i][2]))
        .join('') || empty('Tap Edit to pin actions.'),
    ) +
    card(
      head('Pinned stock') +
        db.products
          .filter((p) => p.star)
          .map((p) =>
            item(art(p), esc(p.name), p.q + ' available', money(p.price), "detail('" + p.id + "')"),
          )
          .join('') +
        '<small>Open an item in Stock to pin it here.</small>',
    ) +
    '</div>'
  );
}
const check = (s, n, on) =>
  '<label class="check"><input type="checkbox" name="' +
  n +
  '" ' +
  (on ? 'checked' : '') +
  '>' +
  s +
  '</label>';

function chooseFavorites() {
  modal(
    'Favorite actions',
    form(
      'saveFavorites',
      shortcuts.map((x, i) => check(x[1], i, (db.favs ?? [0, 1, 3, 6]).includes(i))).join(''),
      'Save favorites',
    ),
  );
}

function saveFavorites(f) {
  db.favs = Object.keys(f).map(Number);
  save('Favorites updated', false);
}
const blocks = [
  'Monthly summary',
  'Activity cards',
  'Quick actions',
  'Stock alerts',
  'Best sellers',
  'Recent sales',
];

function customize() {
  modal(
    'Customize Home',
    form(
      'saveBlocks',
      blocks.map((x, i) => check(x, i, !(db.hidden || []).includes(i))).join(''),
      'Apply',
    ),
  );
}

function saveBlocks(f) {
  db.hidden = blocks.map((_, i) => i).filter((i) => !f[i]);
  save('Dashboard updated', false);
}
let rangeName = 'Today',
  start = day(0),
  end = day(0),
  chartIndex = 6;
const ranges = ['Today', 'Yesterday', 'Last 7 days', 'This month', 'Last month', 'Choose dates'];

function selectRange(r) {
  rangeName = r;
  end = today();
  start = end;
  if (r === 'Yesterday') start = end = day(-1);
  if (r === 'Last 7 days') start = day(-6);
  if (r === 'This month') start = end.slice(0, 7) + '-01';
  if (r === 'Last month') {
    end = shift(end.slice(0, 7) + '-01', -1);
    start = end.slice(0, 7) + '-01';
  }
  chartIndex = 6;
  render();
}

function rangeControls() {
  return (
    '<div class="chips">' +
    ranges
      .map((r, i) => btn(r, 'selectRange(ranges[' + i + '])', rangeName === r ? 'active' : ''))
      .join('') +
    '</div>' +
    (rangeName === 'Choose dates'
      ? grid(
          field(
            'From',
            'start',
            start,
            'date',
            'max="' + end + '" onchange="if(this.value&&this.value<=end){start=this.value;render()}"',
          ),
          field(
            'To',
            'end',
            end,
            'date',
            'min="' +
              start +
              '" max="' +
              today() +
              '" onchange="if(this.value>=start){end=this.value;render()}"',
          ),
        )
      : '')
  );
}

function weekChart() {
  let dates = Array.from(
      {
        length: 7,
      },
      (_, i) => shift(end, i - 6),
    ),
    values = dates.map((d) => stats(d, d).sales);
  let max = Math.max(1, ...values),
    avg = Math.round(sum(values, (n) => n) / 7);
  const short = (n) => (Math.abs(n) >= 1000 ? (n / 1000).toFixed(1) + 'k' : fmt(Math.round(n * 100)));
  return (
    '<div class="week"><span class="avg" style="bottom:' +
    Math.max(26, 26 + (avg / max) * 32) +
    'px">Avg ' +
    short(avg / 100) +
    '</span>' +
    dates
      .map((d, i) =>
        btn(
          (chartIndex === i ? '<span class="bubble">' + short(values[i] / 100) + '</span>' : '') +
            '<span class="stick" style="height:' +
            Math.max(4, (values[i] / max) * 32) +
            'px"></span><small>' +
            (d === today()
              ? 'Today'
              : date(d, {
                  weekday: 'short',
                })) +
            '</small>',
          'chartIndex=' + i + ';render()',
          chartIndex === i ? 'selected' : '',
          date(d) + ' · ' + money(values[i]),
        ),
      )
      .join('') +
    '</div>'
  );
}

function openPeriodReport() {
  period = 'Custom';
  from = start;
  to = end;
  navTo('reports');
}

function balances() {
  let cashNow = (db.cash[today()] ? cents(db.cash[today()].opening) : 0) + movement();
  const bank = (x) => x.method !== 'Cash' && x.d <= today();
  let bankNow =
    sum(db.sales.filter(bank), (x) => x.paid) -
    sum(db.buys.filter(bank), (x) => x.paid) -
    sum(db.expenses.filter(bank), (x) => x.amount) +
    sum(db.payments.filter(bank), (x) => (x.sid ? x.amount : -x.amount)) -
    sum(db.refunds.filter(bank), (x) => x.amount - x.credit);
  return {
    cashNow,
    bankNow,
  };
}

function cashBook() {
  let { cashNow, bankNow } = balances();
  modal(
    'Cash book',
    '<div class="stack">' +
      line('Expected in drawer', money(cashNow)) +
      line('Bank movement', money(bankNow)) +
      '<small>The drawer uses today’s opening amount and cash transactions. Bank shows net recorded movements from a zero opening balance.</small>' +
      btn('Count cash / close day', "navTo('cash')", 'primary') +
      btn('Expenses', "navTo('expenses')", 'outline') +
      btn('Payment history', "openHistory('Dues')", 'outline') +
      '</div>',
  );
}

function home() {
  let inRange = (x) => x.d >= start && x.d <= end,
    s = db.sales.filter(inRange),
    r = db.refunds.filter(inRange),
    z = stats(start, end);
  let hour = +new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Qatar',
  }).format(new Date());
  let greeting = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  let phones = sum(
      db.products.filter((p) => p.phone),
      (p) => p.q,
    ),
    { cashNow, bankNow } = balances();
  let show = (i, content) => ((db.hidden || []).includes(i) ? '' : content);
  let cell = (label, num, hint, action, cl = '') =>
    btn(
      '<small>' +
        label +
        '</small><strong>' +
        num +
        '</strong>' +
        (hint ? '<small>' + hint + '</small>' : ''),
      action,
      'cell ' + cl,
    );

  let history = "navTo('history')",
    report = 'openPeriodReport()',
    cash = 'cashBook()',
    bills = s.length + ' ' + (s.length === 1 ? 'bill' : 'bills');
  let hero =
    '<section class="sales-panel"><div class="line"><div><small>Good ' +
    greeting +
    '</small>' +
    btn(
      '<small>' +
        (rangeName === 'Today' ? 'Today’s sales' : 'Net sales') +
        ' ›</small><div class="revenue">' +
        money(z.sales) +
        '</div>',
      history,
    ) +
    '</div>' +
    btn(bills + ' ›', "openHistory('Sales')", 'bills') +
    '</div>' +
    weekChart() +
    '<div class="trio">' +
    btn('<small>Net profit ›</small><b>' + fmt(z.profit) + '</b>', report) +
    btn('<small>Expenses ›</small><b>' + fmt(z.expenses) + '</b>', "navTo('expenses')") +
    btn('<small>Phones in stock ›</small><b>' + phones + '</b>', "navTo('box');setFilter('Phones')") +
    '</div></section>';
  const counter=monthlyCard();
  const drawer=
    '<div class="drawer"><div><small>Cash in drawer<br>should be</small><b>' +
    money(cashNow) +
    '</b></div><div><small>Bank now</small><b>' +
    money(bankNow) +
    '</b></div>' +
    btn('Close day', "navTo('cash')", 'primary') +
    '</div>';
  let mini =
    '<div class="trio mini-grid">' +
    cell(
      'Phones sold',
      sum(s, (x) =>
        sum(
          x.lines.filter((l) => l.phone),
          (l) => l.q,
        ),
      ),
      rangeName,
      history,
    ) +

    cell('Other items sold',sum(s,x=>sum(x.lines.filter(l=>!l.phone),l=>l.q)),rangeName,history)+
    cell('Purchases', db.buys.filter(inRange).length, rangeName, "navTo('purchases')") +
    '</div>';
  let actions =
    '<section class="shortcuts">' +
    shortcuts.map((x, i) => btn(glyph(i) + x[1], x[2])).join('') +
    '</section>';
  let best = new Map();
  s.forEach((x) => x.lines.forEach((l) => best.set(l.name, (best.get(l.name) || 0) + l.q)));
  let sellers = card(
    head('Best sellers · ' + rangeName, btn('All', report, 'link')) +
      ([...best]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([n, q]) => line(esc(n), q + ' sold'))
        .join('') || '<small>Nothing sold yet</small>'),
  );
  let count = alerts().length+pendingMonths().length;
  return (
    '<div class="dash">' +
    rangeControls() +
    '<div class="customize">' +
    btn(icon('gear') + ' Customize', 'customize()') +
    '</div><div class="home-grid"><div class="column">' +
    hero +
    show(0, counter) + drawer +
    '</div><div class="column">' +
    show(1, mini) +
    show(2, actions) +
    show(
      3,
      count
        ? btn(
            icon('bell') + count + (count === 1 ? ' alert' : ' alerts') + ' to check' + icon('arrow'),
            'alertBox()',
            'alertstrip',
          )
        : '',
    ) +
    show(4, sellers) +
    show(5, card(head('Recent sales', go('history')) + s.slice(0, 4).map(saleRow).join(''))) +
    '</div></div></div>'
  );
}

// Device records. Optional fields can be left blank when a device arrives.
const groups = [
  [
    'Specifications',
    [
      ['brand', 'Brand'],
      ['modelNo', 'Model number'],
      ['storage', 'Storage'],
      ['ram', 'RAM'],
      ['shade', 'Colour'],
      ['region', 'Region / variant'],
      ['os', 'Operating system'],
      ['cpu', 'Processor'],
      ['screen', 'Display'],
      ['network', 'Network / bands'],
      ['sim', 'SIM / eSIM configuration'],
    ],
  ],
  [
    'Additional identifiers',
    [
      ['eid', 'eSIM EID'],
      ['meid', 'MEID'],
      ['sku', 'Internal stock ID'],
      ['locker', 'Shelf / bin'],
      ['carrier', 'Carrier / lock status'],
    ],
  ],
  [
    'Condition and inspection',
    [
      ['grade', 'Condition grade'],
      ['battery', 'Battery health (%)', 'number'],
      ['cycles', 'Charge cycles', 'number'],
      ['capacity', 'Battery capacity'],
      ['displayCheck', 'Screen and touch'],
      ['cameraCheck', 'Cameras'],
      ['audioCheck', 'Speakers and microphones'],
      ['portCheck', 'Charging and ports'],
      ['biometrics', 'Biometrics test result'],
      ['radioCheck', 'Wi-Fi, Bluetooth and signal'],
      ['accountCheck', 'Account lock check'],
      ['damage', 'Cosmetic or liquid damage'],
      ['repairs', 'Repair history / replaced parts'],
      ['boxContents', 'Included box and accessories'],
      ['tested', 'Inspection date', 'date'],
    ],
  ],
  [
    'Purchase and warranty details',
    [
      ['source', 'Supplier / previous owner'],
      ['sourceTel', 'Seller contact', 'tel'],
      ['acquired', 'Date received', 'date'],
      ['reference', 'Purchase invoice / reference'],
      ['floor', 'Minimum price (QAR)', 'number'],
      ['activated', 'Activation date', 'date'],
      ['makerEnd', 'Manufacturer warranty ends', 'date'],
      ['supplierEnd', 'Supplier warranty ends', 'date'],
      ['terms', 'Shop warranty notes'],
      ['notes', 'Private device notes'],
    ],
  ],
];

function extraInputs(v) {
  return (
    groups
      .map(
        ([title, fields]) =>
          '<details><summary>' +
          title +
          '</summary><div class="stack">' +
          fields
            .map(([k, label, type]) =>
              field(
                label,
                k,
                v[k] ?? '',
                type || 'text',
                type === 'number' ? 'min="0" step="any" ' + (k === 'battery' ? 'max="100"' : '') : '',
              ),
            )
            .join('') +
          '</div></details>',
      )
      .join('') +
    '<details><summary>Photo and custom details</summary><div class="stack"><small>Use a sample photo only. Never save passwords, unlock PINs or identity documents here.</small>' +
    '<img class="portrait" id="photoPreview" alt="Device preview" ' +
    (v.photo ? 'src="' + esc(v.photo) + '"' : 'hidden') +
    '>' +
    '<input type="hidden" name="photo" value="' +
    esc(v.photo || '') +
    '"><label>Device photo<input type="file" accept="image/*" onchange="photoFile(this)"></label>' +
    btn('Remove photo', "setPhoto('')", 'link') +
    '<div id="extras" class="stack">' +
    customPairs(v)
      .map(([k, x]) => pair(k, x))
      .join('') +
    '</div>' +
    btn('+ Add any other detail', 'newPair()', 'outline') +
    '</div></details>'
  );
}

function customPairs(v) {
  return (
    v.extras ||
    Object.keys(v)
      .filter((k) => k.startsWith('key_'))
      .map((k) => [v[k], v['val_' + k.slice(4)] || ''])
  );
}

function pair(k = '', v = '') {
  let id = uid();
  return (
    '<div class="custom-pair">' +
    field('Field name', 'key_' + id, k, 'text', 'required') +
    field('Value', 'val_' + id, v) +
    btn(icon('close'), 'this.parentNode.remove()', 'compact', 'Remove detail') +
    '</div>'
  );
}

function newPair() {
  $('#extras').insertAdjacentHTML('beforeend', pair());
  $('#extras').lastElementChild.querySelector('input').focus();
}

function setPhoto(src) {
  let el = $('#photoPreview');
  el.hidden = !src;
  el.src = src;
  dlg.querySelector('[name=photo]').value = src;
}
async function photoFile(el) {
  let file = el.files[0];
  if (!file) return;
  try {
    let im = await createImageBitmap(file),
      c = document.createElement('canvas'),
      factor = Math.min(1, 520 / Math.max(im.width, im.height));
    c.width = Math.max(1, im.width * factor);
    c.height = Math.max(1, im.height * factor);
    const context = c.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0, 0, c.width, c.height);
    context.drawImage(im, 0, 0, c.width, c.height);
    im.close();
    if (el.isConnected) setPhoto(c.toDataURL('image/jpeg', 0.74));
  } catch {
    toast('Could not read this photo. Try a JPEG or PNG.');
  }
}

function specs(f) {
  let data = {
    extras: customPairs(f),
    photo: f.photo || '',
  };
  for (let [, fields] of groups) for (let [k] of fields) data[k] = f[k] || '';
  data.source = f.name2 || data.source;
  data.sourceTel = f.tel || data.sourceTel;
  data.acquired = data.acquired || today();
  return data;
}

function phoneFields(v) {
  return (
    btn(icon('scan')+' Scan device label','scanDevice()','primary full')+
    '<small>Scan all device codes together, or enter the details below.</small>'+
    btn('Fill sample phone details', 'fillSample()', 'link') +
    '<div class="chips">' +
    ['Apple', 'Samsung', 'Xiaomi', 'Google', 'Honor', 'Oppo']
      .map((x) =>
        btn(
          x,
          "dlg.querySelector('[name=brand]').value='" + x + "';dlg.querySelector('[name=name]').focus()",
        ),
      )
      .join('') +
    '</div>' +
    field(
      'Phone name / model',
      'name',
      v.name || '',
      'text',
      'required placeholder="e.g. Galaxy S24 Ultra"',
    ) +
    grid(
      field('Variant label', 'cat', v.cat || '', 'text', 'placeholder="256 GB · Black"'),
      sel('Condition', 'kind', ['New', 'Used', 'Refurbished'], v.kind),
    ) +
    field(
      'IMEI 1 · required',
      'imei',
      v.imei || '',
      'text',
      'required inputmode="numeric" maxlength="15"',
    ) +
    field('IMEI 2 · optional', 'imei2', v.imei2 || '', 'text', 'inputmode="numeric" maxlength="15"') +
    field('Serial number', 'serial', v.serial || '') +
    extraInputs(v)
  );
}

function deviceEdit(id, v) {
  let p = v || product(id);
  stockDraft = {
    type: 'edit',
    id,
  };
  modal(
    'Edit device',
    form(
      'deviceSave',
      phoneFields(p) +
        field('Product code', 'code', p.code) +
        amt('Selling price · QAR', 'price', v ? p.price : p.price / 100) +
        policies(p) +
        '<small>Existing invoice details and purchase amounts stay unchanged.</small>',
      'Save device',
    ),
  );
}

function deviceSave(f) {
  let p = product(stockDraft.id),
    ids = [f.imei, f.imei2].filter(Boolean);
  need(
    f.name.trim() && ids.every(validIMEI) && new Set(ids).size === ids.length,
    'Check the model and both IMEIs',
  );
  need(
    !db.products.some((x) => x.id !== p.id && x.phone && ids.some((i) => [x.imei, x.imei2].includes(i))),
    'This IMEI belongs to another device',
  );
  Object.assign(p, specs(f), {
    name: f.name,
    kind: f.kind,
    cat: f.cat,
    imei: f.imei,
    imei2: f.imei2,
    serial: f.serial,
    code: f.code,
    price: cents(f.price),
    w: +f.w,
    r: +f.r,
  });
  save('Device updated');
  detail(p.id);
}

function toggleStar(id) {
  product(id).star = !product(id).star;
  persist();
  detail(id);
}

function detail(id) {
  let p = product(id),
    sold = db.sales.filter((s) => s.lines.some((l) => l.id === id));
  let status = p.q ? 'In stock' : p.hold ? 'Returned · unavailable' : 'Out of stock';
  let specsHTML = groups
    .map(([title, fields]) => {
      let rows = fields
        .filter(([k]) => p[k])
        .map(([k, label]) => line(label, esc(p[k])))
        .join('');
      return rows ? '<details open><summary>' + title + '</summary>' + rows + '</details>' : '';
    })
    .join('');
  let history = sold
    .map((s) => {
      let l = s.lines.find((x) => x.id === id);
      return menu(
        'receipt',
        '#' + s.id + ' · ' + esc(s.name || 'Walk-in'),
        date(s.d) +
          ' · ' +
          money(l.net) +
          (l.returned ? ' · Returned ' + l.returned : '') +
          ' · Warranty ' +
          policy(s.d, l.w),
        'receipt(' + s.id + ')',
      );
    })
    .join('');
  modal(
    esc(p.name),
    '<div class="stack">' +
      (p.photo ? '<img class="portrait" alt="Device photo" src="' + esc(p.photo) + '">' : art(p)) +
      line(esc(p.cat || p.kind), tag(status, p.q ? 'green' : 'amber')) +
      (p.q ? btn('Add to sale', "navTo('sell');add('" + id + "')", 'primary') : '') +
      (p.phone
        ? btn('Edit device details', "deviceEdit('" + id + "')", 'outline')
        : btn('Restock', "stock('goods','" + id + "')", 'outline') +
          btn('Edit item', "edit('" + id + "')", 'outline')) +
      '<details open><summary>Stock and pricing</summary>' +
      line('Quantity', p.q) +
      line('Product code', esc(p.code || '—')) +
      (p.phone
        ? line('Condition', p.kind) +
          line('IMEI 1', p.imei) +
          line('IMEI 2', p.imei2 || '—') +
          line('Serial', esc(p.serial || '—'))
        : '') +
      line('Cost', money(p.cost)) +
      line('Sale price', money(p.price)) +
      line('Warranty', p.w + ' days') +
      line('Return period', p.r + ' days') +
      '</details>' +
      specsHTML +
      ((p.extras || []).length
        ? '<details open><summary>Other details</summary>' +
          p.extras.map(([k, v]) => line(esc(k), esc(v))).join('') +
          '</details>'
        : '') +
      '<h3>Item history</h3>' +
      db.buys
        .filter((b) => b.pid === id)
        .map((b) => line('Received · ' + date(b.d), esc(b.name)))
        .join('') +
      db.sales
        .filter((s) => s.incoming?.id === id)
        .map((s) => btn('Trade-in · #' + s.id, 'receipt(' + s.id + ')', 'outline'))
        .join('') +
      (history || '<small>No sales recorded for this item.</small>') +
      btn(
        icon('heart') + (p.star ? ' Remove from favorites' : ' Pin to favorites'),
        "toggleStar('" + id + "')",
        'outline',
      ) +
      '</div>',
  );
}
// Shop navigation and transaction journal
paths.hamburger = 'M4 6h16M4 12h16M4 18h16';
paths.exportFile = 'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6';
paths.flight = 'M7 5l14 7-14 7 3-7zM10 12h11M2 8h2M1 12h5M2 16h2';
function shopMenu() {
  modal(
    'Menu',
    menu(
      'receipt',
      'Transaction history',
      'Sales, expenses, dues and statements',
      "openHistory('All')",
    ) +
      menu('clock','Monthly summaries','Share a monthly image or revisit a past month','monthArchive()')+
      menu('heart', 'Favorites', 'Pinned actions and products', "navTo('favorites')") +
      menu('more', 'More', 'Reports, expenses and shop tools', "navTo('more')") +
      menu('refresh','Update app','Version '+appVersion,'updatePanel()')+
      menu('box', 'Shop settings', 'Name, logo and PIN', 'settings()') +
      menu('lock', 'Session', 'Lock or manage the demo', 'profile()'),
  );
}
let journalTab = 'All';
const buyer=s=>s.name||'Walk-in';
function historyPage(){
  const outstanding=journalTab==='Outstanding';
  const duesTab=outstanding||journalTab==='Dues';
  const toggle=duesTab?'<div class="grid balanceTabs">'+
    btn('Remaining dues',"openHistory('Outstanding')",outstanding?'primary':'outline')+
    btn('Payment history',"openHistory('Dues')",outstanding?'outline':'primary')+'</div>':'';
  return '<div class="stack"><div class="journalTools">'+
    btn(icon('back'),"navTo('home')",'outline','Back home')+
    '<input type="search" aria-label="Search transactions" placeholder="'+(outstanding?'Customer, phone or invoice':'Search records or IMEI')+'"  oninput="query=this.value;results()">'+
    (outstanding?btn(icon('exportFile'),'duesDocument()','outline','Export remaining dues'):btn(icon('exportFile'),'statement()','outline','Download statement'))+
    '</div><h1>Transaction history</h1><div class="journalTabs">'+
    ['All','Sales','Returns','Expenses','Dues','Suppliers'].map(v=>btn(v,"openHistory('"+v+"')",(journalTab===v||(v==='Dues'&&outstanding))?'active':'outline')).join('')+
    '</div>'+toggle+(journalTab==='Expenses'?btn(icon('plus')+' Add expense','expense()','primary'):'')+
    '<small>'+({Outstanding:'Open an invoice to collect payment. Only unpaid customer balances are shown.',Dues:'Later payments received from customers or paid to suppliers.',Suppliers:'Purchases and supplier payments. Paid includes the initial payment.',Sales:'Open an invoice to view its receipt or return an item.',Returns:'Open a return to check its refund and stock adjustment.',Expenses:'Open an expense for its bill, payee and payment details.',All:'Open a record for details. Daily totals include the full day.'})[journalTab]+
    '</small><div id="results"></div></div>';
}
function returnInfo(i) {
  const r = db.refunds[i];
  modal(
    'Return · #' + r.sid,
    '<div class="stack">' +
      line(esc(r.name) + ' × ' + r.q, money(r.amount)) +
      line('Recorded', date(r.d) + ' ' + (r.t || '')) +
      line('Reason', esc(r.reason)) +
      line('Stock', esc(r.action)) +
      line('Due reduced', money(r.credit)) +
      line('Refund · ' + esc(r.method), money(r.amount - r.credit)) +
      btn('Open original receipt', 'receipt(' + r.sid + ')', 'primary') +
      '</div>',
  );
}

// Date ranges use the Qatar shop date. Financial years default to January.
function statement(choice={}) {
  modal(
    'Shop statement',
    form(
      'statementPreview',
      sel('What to include','scope',['Full records','Family summary'],choice.scope||'Full records')+
      '<small>Full records include names, supplier details and payments. Family summary includes totals only. Both cover the entire date range.</small>' +
        grid(
          field('Start date', 'start', choice.start||day(-6), 'date', 'required'),
          field('End date', 'end', choice.end||today(), 'date', 'required'),
        ) +
        '<div class="presets">' +
        [
          'Last week',
          'Last month',
          'Last 3 months',
          'Last year',
          'Current financial year',
          'Last financial year',
          'All dates',
        ]
          .map((v, i) => btn(v, 'chooseDates(' + i + ',this)', 'outline'))
          .join('') +
        '</div><small>Last week runs Monday to Sunday. Month and year shortcuts use completed periods.</small>',
      'Next',
    ),
  );
}
function chooseDates(i, el) {
  const d = today(),
    y = +d.slice(0, 4),
    m = +d.slice(5, 7),
    f = db.fy || 1,
    fy = y - (m < f);
  const first = (year, month) => new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 10);
  const monday = day(-((new Date(d).getUTCDay() + 6) % 7));
  const [a, b] = [
    [shift(monday, -7), shift(monday, -1)],
    [first(y, m - 1), shift(first(y, m), -1)],
    [first(y, m - 3), shift(first(y, m), -1)],
    [first(y - 1, 1), shift(first(y, 1), -1)],
    [first(fy, f), d],
    [first(fy - 1, f), shift(first(fy, f), -1)],
    [activities().at(-1)?.d || d, d],
  ][i];
  dlg.querySelector('[name=start]').value = a;
  dlg.querySelector('[name=end]').value = b;
  el.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('chosen', b === el));
  el.form.oninput = () => el.classList.remove('chosen');
}
let reportFile;
// Reconstruct balances at the selected end date, ignoring later payments.
function accountsAt(start,end){
  const accounts=new Map();
  function post(side,ref,name,d,added,paid,credit=0){
    if(d>end)return;
    const key=side+ref;
    const a=accounts.get(key)||{side,ref,name,opening:0,added:0,paid:0,credit:0,closing:0};
    const delta=added-paid-credit;
    if(d<start)a.opening+=delta;
    else {a.added+=added;a.paid+=paid;a.credit+=credit}
    a.closing+=delta;
    accounts.set(key,a);
  }
  for(const s of db.sales)post('Customer','#'+s.id,buyer(s),s.d,s.total-s.paid-s.trade,0);
  db.buys.forEach((b,i)=>post('Supplier',purchaseRef(i),b.name,b.d,b.amount-b.paid,0));
  for(const p of db.payments){
    if(p.sid!=null)post('Customer','#'+p.sid,p.name,p.d,0,p.amount);
    else post('Supplier',purchaseRef(p.bid),p.name,p.d,0,p.amount);
  }
  for(const r of db.refunds)post('Customer','#'+r.sid,'',r.d,0,0,r.credit);
  return [...accounts.values()].filter(a=>a.opening||a.added||a.paid||a.credit);
}
function buildReport(start,end){
  need(start&&end&&start<=end,'Check the selected dates.');
  const rows=activities().filter(x=>x.d>=start&&x.d<=end);
  const accounts=accountsAt(start,end);
  need(rows.length||accounts.length,'No records or outstanding balances in that period.');
  const balance=side=>sum(accounts.filter(a=>a.side===side),a=>a.closing);
  return {start,end,period:date(start)+' – '+date(end),rows,accounts,days:groupDays(rows),
    customer:balance('Customer'),supplier:balance('Supplier'),...figures(rows)};
}

// A single layout drives the preview, the compact text PDF and the Unicode fallback.
function statementLayout(r,brief){
  const navy='#122947',ink='#10253e',muted='#455d75',blue='#125aa1',green='#00694e',
    red='#a32e36',purple='#594199',white='#ffffff',pale='#eff4fa',rule='#cdd9e5';
  const sign=n=>n<0?red:green;
  const measure=document.createElement('canvas').getContext('2d');
  const pages=[];
  let ops,y;
  const box=(x,y,w,h,color)=>ops.push({x,y,w,h,color});
  function text(v,x,y,size=11,color=ink,bold=false,max=531,right=false){
    measure.font=(bold?'bold ':'')+size+'px Arial';
    const str=String(v),width=measure.measureText(str).width;
    const scale=Math.min(1,max/Math.max(1,width));
    ops.push({str,x:right?x-width*scale:x,y,size,color,bold,scale});
  }
  function wrap(v,max,size=11,bold=false){
    measure.font=(bold?'bold ':'')+size+'px Arial';
    const lines=[];let line='';
    for(const word of String(v).split(/(\s+)/)){
      if(line&&measure.measureText(line+word).width>max){lines.push(line.trim());line=''}
      for(const ch of word){
        if(measure.measureText(line+ch).width>max){lines.push(line.trim());line=''}
        line+=ch;
      }
    }
    if(line.trim())lines.push(line.trim());
    return lines;
  }
  function page(title){
    ops=[];pages.push(ops);
    box(0,0,595,842,white);box(0,0,595,78,navy);box(0,76,595,3,'#16b5a2');
    box(31,17,43,43,white);text(shopMark(),40,44,17,navy,true,26);
    text(db.shop,87,34,18,white,true,275);
    text(title,87,55,12,'#c9e5ff',false,265);
    text(r.period,563,34,12,white,true,197,true);
    text('QATAR   /   QAR',563,54,10,'#c9e5ff',true,180,true);
    y=101;
  }
  function heading(title){text(title,32,y+12,15,navy,true);y+=25}
  function cards(items){
    items.forEach(([label,n,c,bg],i)=>{
      const x=32+180*i;
      box(x,y,171,62,bg);box(x,y,3,62,c);
      text(label,x+12,y+20,10,c,true,149);
      text(decimal(n),x+12,y+46,20,c,true,148);
    });y+=79;
  }
  function pair(x,title,values){
    text(title,x,y,13,navy,true);
    values.forEach(([label,n],i)=>{
      const yy=y+10+i*24;
      box(x,yy,255,24,i===values.length-1?pale:white);
      box(x,yy+23,255,0.6,rule);
      text(label,x+7,yy+16,10.5,ink,false,149);
      text(decimal(n),x+248,yy+16,11,n<0?red:ink,true,94,true);
    });
  }
  const columns=[32,135,224,302,386,477,563];
  function table(values,header=false,total=false,alt=false,profit=false){
    box(32,y,531,25,header?navy:total?'#dceafa':alt?pale:white);
    values.forEach((v,i)=>text(v,i?columns[i+1]-7:39,y+17,header?10:11,
      header?white:profit&&i===5?(String(v).startsWith('-')?red:green):ink,
      header||total||i===5,columns[i+1]-columns[i]-14,i>0));
    y+=25;
  }
  page(brief?'Family summary':'Business statement');
  cards([['SALES AFTER DISCOUNTS',r.sales,blue,'#e4f0ff'],['SHOP EXPENSES',r.expenses,red,'#ffeded'],
    ['NET PROFIT',r.profit,sign(r.profit),r.profit<0?'#ffeded':'#dff6ec']]);
  pair(32,'Profit calculation',[['Returns',-r.returns],['Net sales',r.net],['Cost of goods sold',-r.cost],
    ['Gross profit',r.gross],['Shop expenses',-r.expenses],['Net profit',r.profit]]);
  pair(308,'Money received and paid',[['Received at sale',r.received],['Customer dues received',r.collected],
    ['Refunds paid',-r.refunds],['Suppliers paid¹',-r.initial-r.paid],['Shop expenses',-r.expenses],['Net movement',r.flow]]);
  y+=174;
  text('¹ Includes '+decimal(r.initial)+' paid on purchase and '+decimal(r.paid)+' paid against supplier dues.',32,y,10,muted);
  y+=14;text('Debt payments affect money movement. Profit includes stock costs when goods are sold.',32,y,10,muted);
  y+=18;
  box(32,y,531,41,pale);
  text('Balances at '+date(r.end),42,y+25,10.5,navy,true,149);
  text('Customers owe   '+decimal(r.customer),201,y+25,11,blue,true,166);
  text('Owed to suppliers   '+decimal(r.supplier),553,y+25,11,purple,true,181,true);
  y+=62;
  const dayHead=()=>{heading('Daily results');table(['Date','Sales','Returns','Stock cost','Expenses','Net profit'],true)};
  dayHead();
  const dayValues=d=>[d.sales,d.returns,d.cost,d.expenses,d.profit].map(decimal);
  r.days.forEach((d,i)=>{
    if(y+50>790){page('Daily results · continued');dayHead()}
    table([date(d.d),...dayValues(d)],false,false,i%2,true);
  });
  if(y+52>790){page('Daily results');dayHead()}
  table(['Total',...dayValues(r)],false,true,false,true);
  y+=19;text(r.count+' invoices   /   '+r.days.length+' days with activity   /   Dates without activity are omitted.',32,y,10,muted);
  if(y+70<=794){
    y+=15;
    const cash=figures(r.rows.filter(x=>x.method==='Cash')).flow;
    box(32,y,531,45,pale);
    [['Cash movement',cash],['Card and bank movement',r.flow-cash],['Stock purchased',r.purchases]].forEach(([k,n],i)=>{
      text(k,44+i*174,y+16,10,muted,true,154);
      text(decimal(n),44+i*174,y+33,12,navy,true,154);
    });
  }
  if(!brief){
    // Reconcile amounts outstanding per original bill. Do not repeat transaction entries.
    page('Accounts and expenses');
    const category=new Map();
    for(const x of r.rows.filter(x=>x.kind==='Expenses'))category.set(x.title,(category.get(x.title)||0)-x.n);
    if(category.size){
      heading('Expenses by type');
      for(const [name,n] of [...category].sort((a,b)=>b[1]-a[1])){
        if(y+31>788){page('Expense categories · continued')}
        box(32,y,531,28,pale);box(32,y,3,28,red);
        text(name,43,y+18,11,ink,true,220);
        box(276,y+12,145,5,rule);box(276,y+12,145*n/r.expenses,5,'#ce5862');
        text(decimal(n),553,y+18,11,red,true,114,true);y+=31;
      }
      y+=20;
    }
    for(const side of ['Customer','Supplier']){
      const list=r.accounts.filter(a=>a.side===side);
      const head=()=>{heading(side==='Customer'?'Customer dues':'Supplier dues');
        table(['Bill','Opening','New credit','Paid','Credits¹','Closing'],true)};
      if(y+102>785)page('Accounts and expenses');
      head();
      const fields=['opening','added','paid','credit','closing'];
      for(const a of list){
        if(y+79>780){page('Balances · continued');head()}
        text(a.name,39,y+15,11,navy,true,514);y+=21;
        table([a.ref,...fields.map(k=>decimal(a[k]))],false,false,true);
      }
      if(y+26>786){page('Balances · continued');head()}
      table(['Total',...fields.map(k=>decimal(sum(list,a=>a[k])))],false,true);y+=19;
    }
    if(y+42>794)page('Account notes');
    text('¹ Credits reduce outstanding balances when goods are returned.',32,y,10,muted);
    text('Opening + new credit − payments − credits = closing balance. Fully paid cash purchases appear in the activity log.',32,y+16,10,muted);
    if(r.days.length)page('Activity by date');
    for(const day of r.days){
      const dayHeader=continued=>{
        box(32,y,531,30,navy);
        text(date(day.d)+(continued?'  /  continued':''),42,y+20,13,white,true,190);
        text('Sales  '+decimal(day.sales)+'     Expenses  '+decimal(day.expenses)+'     Profit  '+decimal(day.profit),553,y+20,11,white,true,327,true);
        y+=30;box(32,y,531,21,pale);
        text('TYPE  /  TIME',42,y+14,9,muted,true);
        text('DETAILS',152,y+14,9,muted,true);
        text('AMOUNT  /  METHOD',553,y+14,9,muted,true,111,true);y+=21;
      };
      let first=true;
      for(const x of day.entries){
        const lines=x.lines.flatMap((v,i)=>wrap(v,278,11,i===0).map((str,j)=>({str,bold:i===0&&j===0})));
        let continued=false;
        while(lines.length){
          const needed=20+15*Math.max(2,Math.min(5,lines.length));
          if(y+needed+(first?51:0)>795){page('Activity by date');if(!first)dayHeader(true)}
          if(first){dayHeader(false);first=false}
          const take=lines.splice(0,Math.floor((794-y-18)/15));
          const h=18+15*Math.max(2,take.length);
          const color=({Sales:blue,Returns:red,Expenses:red,Suppliers:purple,Dues:x.n<0?purple:green,Drawer:muted})[x.kind];
          box(32,y+9,3,h-18,color);
          text(x.type,42,y+19,11,color,true,103);
          text(continued?'Continued':x.t||'',42,y+34,10,muted);
          take.forEach((v,i)=>text(v.str,152,y+19+i*15,11,v.bold?ink:muted,v.bold,278));
          if(!continued){
            text(x.n===null?'—':decimal(x.n),553,y+19,12,color,true,111,true);
            text(x.method||'',553,y+34,10,muted,false,110,true);
          }
          y+=h;box(32,y-1,531,0.7,rule);continued=true;
        }
      }
      y+=16;
    }
  }
  pages.forEach((sheet,i)=>{
    ops=sheet;box(32,805,531,1,rule);
    text('DESIGN PREVIEW    /    '+(brief?'SUMMARY':'PRIVATE SHOP RECORD'),32,825,9,muted,true);
    text('Page '+(i+1)+' of '+pages.length,563,825,10,muted,true,120,true);
  });
  return pages;
}


// Standard PDF fonts keep English statements searchable and small.
// For names outside WinAnsi, render with the device fonts instead.

function reportLogo() {
  const img = $('header img');

  if (!img?.naturalWidth) return null;

  try {
    const c = document.createElement('canvas');
    c.width = c.height = 160;

    const ctx = c.getContext('2d');

    // Draw a perfect circular clipping area
    ctx.save();
    ctx.beginPath();
    ctx.arc(80, 80, 80, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // White circular background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 160, 160);

    // Keep the complete logo inside the circle
    const f = Math.min(
      152 / img.naturalWidth,
      152 / img.naturalHeight
    );

    const w = f * img.naturalWidth;
    const h = f * img.naturalHeight;

    ctx.drawImage(
      img,
      (160 - w) / 2,
      (160 - h) / 2,
      w,
      h
    );

    ctx.restore();

    c.toDataURL('image/jpeg', 0.95);
    return c;

  } catch {
    return null;
  }
}

function renderSheet(sheet,logo,scale){
  const canvas=document.createElement('canvas');
  canvas.width=595*scale;canvas.height=842*scale;
  const c=canvas.getContext('2d');c.scale(scale,scale);
  for(const op of sheet){
    c.fillStyle=op.color;
    if(op.str===undefined)c.fillRect(op.x,op.y,op.w,op.h);
    else{
      c.save();c.translate(op.x,op.y);c.scale(op.scale,1);
      c.font=(op.bold?'bold ':'')+op.size+'px Arial';c.fillText(op.str,0,0);c.restore();
    }
  }
  if(logo)c.drawImage(logo,31,17,43,43);
  return {canvas,w:595,h:842};
}
function statementPDF(name,pages,logo){
  const specials={'–':150,'—':151,'−':45,'’':146,'‘':145,'“':147,'”':148,'…':133,'•':149};
  const code=c=>specials[c]??c.charCodeAt(0);
  if(pages.some(page=>page.some(o=>o.str&&[...o.str].some(c=>code(c)>255))))
    return pdfPages(name,pages.length,i=>renderSheet(pages[i],logo,2));
  const hex=s=>[...s].map(c=>code(c).toString(16).padStart(2,'0')).join('');
  const rgb=c=>c.slice(1).match(/../g).map(x=>(parseInt(x,16)/255).toFixed(3)).join(' ');
  const parts=[],offset=[0];
  let size=0;
  function put(v){
    const bytes=typeof v==='string'?new TextEncoder().encode(v):v;
    parts.push(bytes);size+=bytes.length;
  }
  function object(id,body,data){
    offset[id]=size;put(id+' 0 obj\n'+body);
    if(data){put('\nstream\n');put(data);put('\nendstream')}
    put('\nendobj\n');
  }
  put('%PDF-1.4\n');
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  object(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(5+i*2)+' 0 R').join(' ')+'] >>');
  ['Helvetica','Helvetica-Bold'].forEach((font,i)=>object(i+3,'<< /Type /Font /Subtype /Type1 /BaseFont /'+font+' /Encoding /WinAnsiEncoding >>'));
  const logoId=5+2*pages.length;
  pages.forEach((ops,i)=>{
    const id=5+i*2;
    let stream=ops.map(o=>{
      const color=rgb(o.color)+' rg ';
      if(o.str===undefined)return color+[o.x,842-o.y-o.h,o.w,o.h].map(n=>n.toFixed(3)).join(' ')+' re f';
      return color+'BT /'+(o.bold?'B':'R')+' '+o.size+' Tf '+(100*o.scale).toFixed(3)+' Tz '+
        o.x.toFixed(3)+' '+(842-o.y).toFixed(3)+' Td <'+hex(o.str)+'> Tj ET';
    }).join('\n');
    if(logo)stream+='\nq 43 0 0 43 31 782 cm /Logo Do Q';
    const assets=logo?' /XObject << /Logo '+logoId+' 0 R >>':'';
    object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 3 0 R /B 4 0 R >>'+assets+' >> /Contents '+(id+1)+' 0 R >>');
    object(id+1,'<< /Length '+stream.length+' >>',stream);
  });
  if(logo){
    const bytes=Uint8Array.from(atob(logo.toDataURL('image/jpeg',0.95).split(',')[1]),c=>c.charCodeAt(0));
    object(logoId,'<< /Type /XObject /Subtype /Image /Width 160 /Height 160 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>',bytes);
  }
  const start=size;
  put('xref\n0 '+offset.length+'\n0000000000 65535 f \n');
  offset.slice(1).forEach(n=>put(String(n).padStart(10,'0')+' 00000 n \n'));
  put('trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF');
  return new File(parts,name+'.pdf',{type:'application/pdf'});
}
let statementChoice,statementSheets,statementMark;
function statementPreview({start,end,scope='Full records'}){
  const r=buildReport(start,end),brief=scope==='Family summary';
  statementChoice={start,end,scope};
  statementSheets=statementLayout(r,brief);
  statementMark=reportLogo();
  reportFile=statementPDF((brief?'Summary-':'Statement-')+start+'-'+end,statementSheets,statementMark);
  modal(scope,'<div class="stack">'+
    '<b>'+r.period+'</b><small>'+(brief?'Totals only. No customer names, suppliers, notes or device identifiers.':
      'Private records include names, payment details, notes and device identifiers. Check the recipient before sharing.')+'</small>'+
    '<div class="statementActions">'+btn('Download PDF','downloadFile(reportFile)','primary')+
    btn('WhatsApp','sharePDF(reportFile)','wa')+btn('Print','printPDF(reportFile)','outline')+'</div>'+
    '<small>Select WhatsApp and a recipient. If sharing is unavailable, attach the downloaded PDF manually.</small>'+
    '<div class="line">'+btn('Previous','showSheet(sheetIndex-1)','outline')+'<b id="pageCount"></b>'+
    btn('Next','showSheet(sheetIndex+1)','outline')+'</div><img id="sheet" alt="Statement page preview">'+
    btn('Change dates or report type','statement(statementChoice)','outline')+'</div>');
  showSheet(0);
}
let sheetIndex=0;
function showSheet(i){
  if(i<0||i>=statementSheets.length)return;
  sheetIndex=i;
  const label=$('#pageCount');
  label.textContent=(i+1)+' / '+statementSheets.length;
  label.previousElementSibling.disabled=i===0;
  label.nextElementSibling.disabled=i===statementSheets.length-1;
  $('#sheet').src=renderSheet(statementSheets[i],statementMark,2).canvas.toDataURL();
}


function downloadFile(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function sharePDF(file) {
  const data = { files: [file] };
  if (navigator.share && navigator.canShare?.(data)) {
    try {
      return await navigator.share(data);
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  downloadFile(file);
  if(file===slipFile && $('#docHint'))$('#docHint').textContent='File sharing is unavailable here. Attach the downloaded PDF in WhatsApp.';
  toast('Attach the downloaded PDF in WhatsApp.');
}

// Offline PDF writer. Raster pages preserve names in any script supported by the device.
function pdfPages(name,pages,getPage){
  const parts = [],
    offset = [0];
  let bytes = 0;
  function put(data) {
    const b = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    parts.push(b);
    bytes += b.length;
  }
  function object(id, body) {
    offset[id] = bytes;
    put(id + ' 0 obj\n' + body + '\nendobj\n');
  }
  put('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(
    2,
    '<< /Type /Pages /Count ' +
      pages +
      ' /Kids [' +
      Array.from({ length: pages }, (_, i) => 3 + i * 3 + ' 0 R').join(' ') +
      '] >>',
  );
  for (let i = 0; i < pages; i++) {
    const {canvas,w,h}=getPage(i);
    const image = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.94).split(',')[1]), (c) =>
      c.charCodeAt(0),
    );
    const id = 3 + i * 3,
      draw = 'q ' + w + ' 0 0 ' + h + ' 0 0 cm /Im Do Q';
    object(
      id,
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
        w +
        ' ' +
        h +
        '] /Resources << /XObject << /Im ' +
        (id + 2) +
        ' 0 R >> >> /Contents ' +
        (id + 1) +
        ' 0 R >>',
    );
    object(id + 1, '<< /Length ' + draw.length + ' >>\nstream\n' + draw + '\nendstream');
    offset[id + 2] = bytes;
    put(
      id +
        2 +
        ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' +
        canvas.width +
        ' /Height ' +
        canvas.height +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        image.length +
        ' >>\nstream\n',
    );
    put(image);
    put('\nendstream\nendobj\n');
  }
  const start = bytes;
  put('xref\n0 ' + offset.length + '\n0000000000 65535 f \n');
  offset.slice(1).forEach((n) => put(String(n).padStart(10, '0') + ' 00000 n \n'));
  put('trailer\n<< /Size ' + offset.length + ' /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF');
  return new File(parts, name + '.pdf', { type: 'application/pdf' });
}
// Qatar calendar months. Acknowledging a reminder never edits accounting records.
const monthStart = d => d.slice(0,7)+'-01';
const previousMonth = d => monthStart(shift(monthStart(d),-1));
const nextMonth = d => monthStart(shift(monthStart(d),32));
const monthName = d => date(d,{month:'long',year:'numeric'});
const longDay = d => date(d,{day:'2-digit',month:'long',year:'numeric'});
const allStart = '0001-01-01';
let observedDay=today(), monthImage;
const prompted=new Set();

// Allocate the unpaid balance by invoice date, even when payment arrives later.
function duesSplit(first,last){
  const dates=new Map(db.sales.map(s=>['#'+s.id,s.d]));
  let currentDue=0,olderDue=0;
  for(const a of accountsAt(allStart,last)){
    if(a.side!=='Customer'||a.closing<=0||!dates.has(a.ref))continue;
    if(dates.get(a.ref)<first)olderDue+=a.closing;
    else currentDue+=a.closing;
  }
  return {currentDue,olderDue,outstanding:currentDue+olderDue};
}
function duePair(m){
  return '<span class="duePair"><span>This month<b>'+money(m.currentDue)+'</b></span>'+
    '<span>Previous months<b>'+money(m.olderDue)+'</b></span></span>';
}
function monthlyFigures(first){
  const last=first===monthStart(today())?today():shift(nextMonth(first),-1);
  const monthly=stats(first,last);
  const discounts=sum(db.sales.filter(s=>s.d>=first&&s.d<=last),s=>s.discount||0);
  return {first,last,...monthly,discounts,...duesSplit(first,last),overall:stats(allStart,last).profit};
}
function initialiseReminders(){
  if(db.firstReportMonth)return;
  const current=monthStart(today()),previous=previousMonth(current);
  const hasPrevious=[db.sales,db.expenses,db.refunds,db.payments,db.buys]
    .some(rows=>rows.some(x=>x.d>=previous&&x.d<current));
  db.firstReportMonth=today()===current||hasPrevious?previous:current;
  db.finishedReports={};
  persist();
}
function pendingMonths(){
  const result=[];
  for(let m=db.firstReportMonth;m&&m<monthStart(today());m=nextMonth(m)){
    if(!db.finishedReports?.[m])result.unshift(m);
  }
  return result;
}
function remindIfReady(){
  if(locked||dlg.open||document.hidden||page!=='home'||cart.length||trade)return;
  const m=pendingMonths().find(d=>!prompted.has(d));
  if(!m)return;
  prompted.add(m);
  openMonth(m);
}
function checkCalendar(){
  if(document.hidden||dlg.open)return;
  if(observedDay!==today()){
    observedDay=today();
    if(rangeName!=='Choose dates')selectRange(rangeName);
    else render();
  }
  remindIfReady();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkCalendar()});
window.addEventListener('pageshow',checkCalendar);
setInterval(checkCalendar,30000);
function finishMonth(m){
  if(m>=monthStart(today()))return;
  db.finishedReports[m]=today();
  save('Monthly reminder completed. Your records are unchanged.',false);
}
function reminderMenu(){
  return pendingMonths().map(m=>menu('bell',monthName(m)+' is ready','Review and share the monthly image',
    "openMonth('"+m+"')")).join('');
}
function monthArchive(){
  const current=monthStart(today());
  modal('Monthly summaries','<div class="stack">'+
    field('Choose a month','month',current.slice(0,7),'month','max="'+current.slice(0,7)+'" id="monthPicker"')+
    btn('View summary',"run(()=>{const m=$('#monthPicker').value+'-01';need(m.length===10&&m<=monthStart(today()),'Choose a current or past month.');openMonth(m)})",'primary')+
    '<small>Past summaries use records through the last day of that month. Later corrections appear when you reopen the summary.</small>'+
    reminderMenu()+Object.keys(db.finishedReports||{}).sort().reverse().map(m=>menu('check',monthName(m),'Reminder completed',
      "openMonth('"+m+"')")).join('')+'</div>');
}
function periodDetails(a,b){
  period='Custom';from=a;to=b;navTo('reports');
}
// The dashboard and shared image use the same six cells in reading order.
function monthCells(m){
  return [
    [['Net sales',m.sales]],
    [['Cost of goods sold',m.cost,'#17ad76']],
    [['Gross profit',m.gross,'#148be6']],
    [['Expenses',m.expenses,'#ec9917']],
    [['Monthly dues',m.currentDue],['Overall dues',m.outstanding]],
    [['Monthly net profit',m.profit]]
  ];
}
function monthlyCard(){
  const m=monthlyFigures(monthStart(today()));
  const link="openMonth('"+m.first+"')";
  return '<section class="card counter monthly"><div class="monthHead"><h2>Started '+longDay(m.first)+'</h2>'+
    btn(icon('share')+' Share',link,'monthShare')+'</div><div class="sixCells">'+
    monthCells(m).map(rows=>{
      const dues=rows.length===2;
      const body=rows.map(([title,value,dot])=>
        '<span><span class="metricLabel">'+(dot?'<i style="background:'+dot+'"></i>':'')+title+'</span>'+
        '<strong>'+money(value)+'</strong></span>').join('');
      return btn(body,dues?"openHistory('Outstanding')":link,dues?'metric duesMetric':'metric');
    }).join('')+'</div></section>';
}

// A shareable portrait image with no names, phone numbers or device identifiers.
function monthPicture(m){
  const c=document.createElement('canvas');c.width=1080;c.height=1104;
  const g=c.getContext('2d');g.scale(2,2);
  const navy='#132b49',muted='#4c6075',green='#00694e',red='#a12d37',blue='#105da2';
  function box(x,y,w,h,color,r=0){
    g.fillStyle=color;g.beginPath();
    if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);
    g.fill();
  }
  function label(str,x,y,size,color=navy,bold=false,width=466){
    g.fillStyle=color;g.font=(bold?'700 ':'400 ')+size+'px Arial';g.fillText(str,x,y,width);
  }
  box(0,0,540,552,'#ffffff');box(0,0,540,159,navy);box(0,156,540,4,'#1abcac');
  box(27,24,42,42,'white',8);
  const mark=reportLogo();
  if(mark)g.drawImage(mark,28,25,40,40);else label(shopMark(),34,52,19,navy,true,29);
  label(db.shop,82,52,23,'white',true,425);
  label(monthName(m.first),27,103,31,'white',true);
  label(date(m.first)+' – '+date(m.last)+'   /   Qatar   /   QAR',27,134,15,'#d1e8ff');
  monthCells(m).forEach((rows,i)=>{
    const x=i%2?277:27,y=183+116*Math.floor(i/2);
    box(x,y,236,104,'#cdd3dc',15);
    box(x+1,y+1,234,102,i?'#f6f6f8':'#e1f1ff',14);
    if(rows.length===2){
      rows.forEach(([title,value],j)=>{
        label(title,x+15,y+34+j*44,14,muted,false,99);
        g.textAlign='right';
        label(decimal(value),x+220,y+34+j*44,17,navy,true,106);
        g.textAlign='left';
      });
      box(x+15,y+52,206,1,'#cdd3dc');
    }else{
      const [title,value,dot]=rows[0];
      if(dot)box(x+16,y+29,9,9,dot,5);
      label(title,x+(dot?33:15),y+40,18,muted,false,186);
      label(decimal(value),x+15,y+77,28,navy,true,206);
    }
  });
  return c;
}
function openMonth(first){
  const m=monthlyFigures(first),pending=pendingMonths().includes(first);
  prompted.add(first);
  const url=monthPicture(m).toDataURL('image/png');
  const bytes=Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0));
  monthImage=new File([bytes],'Monthly-'+first.slice(0,7)+'.png',{type:'image/png'});
  modal(pending?'Your monthly summary is ready':monthName(first),
    '<div class="stack">'+(pending?'<small>The new month has started. Share this image, then mark the reminder done.</small>':'')+
    '<img class="monthPicture" alt="Monthly summary for '+monthName(first)+'" src="'+url+'">'+
    grid(btn('WhatsApp','shareMonth()','wa'),btn('Save image','downloadFile(monthImage)','outline'))+
    '<small id="monthHint">Choose WhatsApp and the recipient in the share menu. Nothing is sent automatically.</small>'+
    (pending?btn('Mark done',"finishMonth('"+first+"')",'primary')+btn('Remind me later','closeBox()','outline'):'')+
    btn('Detailed statement',"statement({start:'"+first+"',end:'"+m.last+"'})",'link')+'</div>');
}
async function shareMonth(){
  const data={files:[monthImage]};
  try{
    if(navigator.share&&navigator.canShare?.(data)){await navigator.share(data);return}
  }catch(e){if(e.name==='AbortError')return}
  downloadFile(monthImage);
  if($('#monthHint'))$('#monthHint').textContent='Attach the downloaded PNG in WhatsApp and choose the recipient.';
}


// Outstanding customer invoices, independent of the dashboard date filter.
function outstandingGroups(){
  const groups=new Map();
  const open=accountsAt(allStart,today()).filter(a=>a.side==='Customer'&&a.closing>0);
  const invoices=new Map(db.sales.map(s=>['#'+s.id,s]));
  for(const a of open){
    const s=invoices.get(a.ref);
    if(!s)continue;
    const name=buyer(s).trim(),tel=(s.tel||'').trim();
    let digits=tel.replace(/\D/g,'').replace(/^00/,'');
    if(digits.length===8)digits='974'+digits;
    // Do not merge people by name alone when the phone number is missing.
    const key=digits?name.toLowerCase().replace(/\s+/g,' ')+'|'+digits:a.ref;
    const g=groups.get(key)||{name,tel,bills:[],total:0,balance:0};
    g.bills.push({s,balance:a.closing});
    g.total+=s.total;
    g.balance+=a.closing;
    groups.set(key,g);
  }
  return [...groups.values()].sort((a,b)=>b.balance-a.balance);
}
function outstandingRows(){
  const groups=outstandingGroups(),amount=sum(groups,g=>g.balance);
  const words=query.toLowerCase().trim().split(/\s+/);
  const matches=groups.filter(g=>{
    const text=[g.name,g.tel,g.tel.replace(/\D/g,''),...g.bills.flatMap(({s})=>['#'+s.id,
      ...s.lines.flatMap(x=>[x.name,x.imei,x.imei2,x.serial,x.code])])].join(' ').toLowerCase();
    return words.every(w=>text.includes(w));
  });
  return '<section class="dueBanner"><small>Customers owe · All months</small><strong>'+money(amount)+
    '</strong>'+duePair(duesSplit(monthStart(today()),today()))+'<small>'+sum(groups,g=>g.bills.length)+' unpaid invoices · '+date(today())+'</small></section>'+
    (groups.length?btn(icon('exportFile')+' Share or print full list','duesDocument()','primary full space'):'')+
    matches.map(g=>'<section class="card space debtCard"><div class="line"><b>'+esc(g.name)+'</b><b>'+money(g.balance)+'</b></div>'+
      '<small>'+esc(g.tel||'No contact recorded')+'</small>'+
      g.bills.map(({s,balance})=>btn('<span>#'+s.id+' · '+date(s.d)+'<small>Invoice '+money(s.total)+'</small></span>'+
        '<b>'+money(balance)+' ›</b>','receipt('+s.id+')','debtBill')).join('')+'</section>').join('')+
    (matches.length?'':empty(groups.length?'No matching customers.':'No unpaid customer invoices.'));
}
function duesLayout(groups){
  const navy='#142c49',muted='#435873',amber='#824900',pale='#edf3fa',white='#ffffff';
  const pages=[];
  let ops,y;
  const box=(x,y,w,h,color)=>ops.push({x,y,w,h,color});
  const measure=document.createElement('canvas').getContext('2d');
  function text(value,x,y,size,color=navy,bold=false,max=520,right=false){
    const str=String(value);measure.font=(bold?'bold ':'')+size+'px Arial';
    const width=measure.measureText(str).width,scale=Math.min(1,max/Math.max(1,width));
    ops.push({str,x:right?x-width*scale:x,y,size,color,bold,scale});
  }
  const count=sum(groups,g=>g.bills.length),total=sum(groups,g=>g.total),dueTotal=sum(groups,g=>g.balance);
  function newPage(){
    ops=[];pages.push(ops);
    box(0,0,595,842,white);box(0,0,595,78,navy);box(0,76,595,3,'#1cb6a3');
    box(31,17,43,43,white);text(shopMark(),39,44,18,navy,true,27);
    text(db.shop,87,34,18,white,true,290);
    text('Outstanding customer dues',87,55,12,'#c9e5ff');
    text(date(today()),563,34,12,white,true,165,true);
    text('ALL MONTHS   /   QAR',563,54,10,white,true,165,true);
    y=102;
    if(pages.length===1){
      [['Open invoice value',total],['Paid or credited',total-dueTotal],['Remaining dues',dueTotal]].forEach(([k,n],i)=>{
        const x=32+180*i;
        box(x,y,171,63,i===2?'#fff1d6':pale);
        text(k,x+11,y+20,11,muted,true,149);
        text(decimal(n),x+11,y+47,19,i===2?amber:navy,true,149);
      });
      y+=85;
      const split=duesSplit(monthStart(today()),today());
      text('Due by invoice date   /   This month   '+money(split.currentDue)+'     ·     Previous months   '+money(split.olderDue),32,y,12,amber,true,530);
      y+=22;
      text(count+' open invoices. Credits include returns and trade-ins. Fully settled invoices are excluded.',32,y,10,muted);
      y+=20;
    }
    box(32,y,531,28,navy);
    text('Invoice and date',42,y+18,11,white,true);
    ['Invoice total','Paid / credited','Remaining'].forEach((v,i)=>text(v,316+118*i,y+18,11,white,true,105,true));
    y+=28;
  }
  newPage();
  for(const g of groups){
    let first=true;
    for(const {s,balance} of g.bills){
      const next=y+(first?82:30)>782;
      if(next)newPage();
      if(first||next){
        box(32,y,531,47,pale);
        text(g.name+(first?'':' (continued)'),42,y+18,13,navy,true,340);
        text(g.tel||'No contact recorded',42,y+35,11,muted,false,340);
        text('Due '+decimal(g.balance),552,y+26,12,amber,true,160,true);
        y+=47;first=false;
      }
      text('#'+s.id+'   ·   '+date(s.d),42,y+19,11,navy,false,158);
      [s.total,s.total-balance,balance].forEach((n,i)=>text(decimal(n),316+118*i,y+19,11,i===2?amber:navy,i===2,108,true));
      y+=29;box(32,y-1,531,0.7,'#ced8e3');
    }
    y+=7;
  }
  pages.forEach((p,i)=>{
    ops=p;box(32,805,531,1,'#ced8e3');
    text('PRIVATE CUSTOMER RECORD    /    DESIGN PREVIEW',32,825,9,muted,true);
    text('Page '+(i+1)+' of '+pages.length,563,825,10,muted,true,120,true);
  });
  return pages;
}
function duesDocument(){
  const groups=outstandingGroups();
  if(!groups.length)return toast('No outstanding customer dues.');
  statementSheets=duesLayout(groups);
  statementMark=reportLogo();
  reportFile=statementPDF('Customer-dues-'+today(),statementSheets,statementMark);
  modal('Remaining dues','<div class="stack"><small>This private list includes all outstanding customers and their contacts, even when search is active. Share only with authorised recipients.</small>'+
    '<div class="statementActions">'+btn('Download PDF','downloadFile(reportFile)','primary')+
    btn('WhatsApp','sharePDF(reportFile)','wa')+btn('Print','printPDF(reportFile)','outline')+'</div>'+
    '<small>Choose WhatsApp and the recipient. If sharing is unavailable, attach the downloaded PDF manually.</small>'+
    '<div class="line">'+btn('Previous','showSheet(sheetIndex-1)','outline')+'<b id="pageCount"></b>'+
    btn('Next','showSheet(sheetIndex+1)','outline')+'</div><img id="sheet" alt="Outstanding customer balances"></div>');
  showSheet(0);
}


initialiseReminders();
dlg.addEventListener('close',()=>{if(!dlg.open)checkCalendar()});
if (!db.brandUpdated) {
  if (['TEST MOBILES 17', 'MobileDesk'].includes(db.shop)) db.shop = 'Bangash Mobile';
  db.brandUpdated = true;
}
persist();
reconnect();
render();
