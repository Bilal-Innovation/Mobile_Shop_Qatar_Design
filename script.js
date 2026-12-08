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
logo = '<img src="./images/logo.jpeg" class="shop-logo" alt="Bangash Mobile">',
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
        tel: '',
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
    payments: [],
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
          expenses: [],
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

function navTo(p) {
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
      (brandImage() || logo) +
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
      expenses,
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
}

// Dashboard and sales totals

function stats(a, b) {
  let range = (x) => x.d >= a && x.d <= b,
    s = db.sales.filter(range),
    r = db.refunds.filter(range),
    e = db.expenses.filter(range),
    sales = sum(s, (x) => x.total) - sum(r, (x) => x.amount),
    cost = sum(s, (x) => sum(x.lines, (l) => l.cost * l.q)) - sum(r, (x) => x.cost),
    expenses = sum(e, (x) => x.amount);
  return {
    sales,
    cost,
    expenses,
    profit: sales - cost - expenses,
    count: s.length,
  };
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
          metric('Stock cost · QAR', fmt(sum(db.products, (p) => p.q * p.cost))),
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
    pid: p.id,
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

function receipt(id) {
  let s = sale(id);
  modal(
    'Invoice #' + id,
    '<section class="receipt">' +
      brandImage() +
      '<h2>' +
      esc(db.shop) +
      '</h2><small>Sample receipt #' +
      id +
      ' · ' +
      date(s.d) +
      ' · ' +
      s.t +
      '</small><p>' +
      esc(s.name || 'Walk-in') +
      ' ' +
      esc(s.tel) +
      '</p>' +
      s.lines
        .map(
          (x, i) =>
            '<div class="rule">' +
            line(esc(x.name) + ' × ' + x.q, money(x.net)) +
            '<small>' +
            esc([x.imei, x.imei2, x.serial].filter(Boolean).join(' · ')) +
            '</small><small>Warranty · ' +
            policy(s.d, x.w) +
            '<br>Return · ' +
            policy(s.d, x.r) +
            '</small>' +
            (x.returned ? tag(x.returned + ' returned', 'amber') : '') +
            (x.returned < x.q && x.r && today() < shift(s.d, x.r)
              ? btn('Return item', 'refund(' + id + ',' + i + ')', 'link noPrint')
              : '') +
            '</div>',
        )
        .join('') +
      '<div class="rule">' +
      line('Discount included', money(s.discount)) +
      line('Original sale', money(s.total)) +
      (s.trade ? line('Trade-in · ' + esc(s.incoming?.name), money(s.trade)) : '') +
      line('Paid at sale · ' + s.method, money(s.paid)) +
      db.payments
        .filter((x) => x.sid === id)
        .map((x) => line('Payment · ' + date(x.d), money(x.amount)))
        .join('') +
      db.refunds
        .filter((x) => x.sid === id)
        .map(
          (x) =>
            line('Return · ' + esc(x.name), money(x.amount)) +
            '<small>Due reduced ' +
            money(x.credit) +
            ' · Refunded ' +
            money(x.amount - x.credit) +
            ' via ' +
            x.method +
            '</small>',
        )
        .join('') +
      line('Outstanding', money(due(s))) +
      '</div></section><div class="stack noPrint space">' +
      (due(s) ? btn('Receive payment', 'payment(' + id + ',false)', 'primary') : '') +
      slipActions(s),
  );
  prepareSlip(id);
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
    ['Customers', 'Suppliers', 'Payments']
      .map((x) => btn(x, "group='" + x + "';render()", group === x ? 'active' : ''))
      .join('') +
    '</div>' +
    card(
      group === 'Payments'
        ? db.payments
            .map((x) =>
              line(
                esc(x.name) + ' · ' + date(x.d) + ' · ' + x.method,
                (x.sid ? '+' : '−') + money(x.amount),
              ),
            )
            .join('') || empty('No later payments yet')
        : head(c ? 'Customer invoices' : 'Supplier purchases') +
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
      esc(b.label) +
      line('Purchase', money(b.amount)) +
      line('Initially paid', money(b.paid)) +
      db.payments
        .filter((x) => x.bid === i)
        .map((x) => line(date(x.d), money(x.amount)))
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
        sel('Method', 'method', methods),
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
  db.payments.unshift({
    d: today(),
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
      menu('receipt', 'Sales & returns', 'Receipts, warranties and refunds', "navTo('history')") +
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
          expenses: [],
          refunds: [],
          buys: [],
        }
      : seed();
    persist();
    location.reload();
  }
}

// Expenses and cash drawer

function expenses() {
  return (
    '<div class="stack">' +
    sub('Expenses') +
    btn(icon('plus') + ' Add expense', 'expense()', 'primary') +
    card(
      db.expenses
        .map((x) =>
          line(esc(x.name) + '<small>' + date(x.d) + ' · ' + x.method + '</small>', money(x.amount)),
        )
        .join('<hr class="expense-divider">'),
    ) +
    '</div>'
  );
}

function expense() {
  modal(
    'Add expense',
    form(
      'expenseSave',
      field('Description', 'name', '', 'text', 'required placeholder="Rent, delivery, utilities…"') +
        amt('Amount · QAR', 'amount') +
        sel('Paid by', 'method', methods) +
        field('Date', 'd', today(), 'date', 'required max="' + today() + '"'),
      'Record expense',
    ),
  );
}

function expenseSave(f) {
  need(cents(f.amount) > 0 && f.name.trim(), 'Enter description and amount');
  db.expenses.unshift({
    ...f,
    amount: cents(f.amount),
  });
  save('Expense recorded');
}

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

function reportModal() {
  modal(
    'Share report',
    '<section class="receipt">' +
      reportBody() +
      '</section><div class="stack noPrint space">' +
      btn('Share text · choose WhatsApp', 'shareText()', 'primary') +
      btn('Print / Save PDF', 'window.print()', 'outline') +
      '<small>Review the figures and choose a recipient. Nothing is sent automatically.</small></div>',
  );
}
async function shareText() {
  let copy = dlg.querySelector('.receipt').cloneNode(true);
  copy.querySelectorAll('button').forEach((x) => x.remove());
  copy.querySelectorAll('.line').forEach((x) => x.firstChild.after('  '));
  copy.classList.add('share-copy');
  dlg.append(copy);
  let text = copy.innerText;
  copy.remove();
  try {
    if (navigator.share)
      return await navigator.share({
        text,
      });
    await navigator.clipboard.writeText(text);
    toast('Copied. Paste into WhatsApp.');
  } catch (e) {
    if (e.name !== 'AbortError')
      modal('Copy into WhatsApp', '<textarea rows="12" readonly>' + esc(text) + '</textarea>');
  }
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
  ['undo', 'Return', "navTo('history')", '#ff847b', '#ff2719'],
  ['swap', 'Trade-in', "navTo('sell');tradeIn()", '#a3a3ac', '#6e6e78'],
];
const alerts = () => db.products.filter(low);

function topBar() {
  let count = alerts().length;
  return (
    '<div class="shop">' +
    brandImage() +
    esc(db.shop) +
    '</div><div class="tools">' +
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
    'Stock alerts',
    alerts()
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
    card(
      head('Purchase history', btn('Supplier dues', "group='Suppliers';navTo('people')", 'link')) +
        db.buys
          .map((x, i) =>
            item(
              tile('box'),
              esc(x.label),
              esc(x.name) + ' · ' + date(x.d),
              money(x.amount) + '<small>' + money(owed(x)) + ' due</small>',
              'supplier(' + i + ')',
            ),
          )
          .reverse()
          .join(''),
    ) +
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
  'Counter now',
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
      btn('Payment history', "group='Payments';navTo('people')", 'outline') +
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
  let dot = (c) => '<i class="dot" style="background:' + c + '"></i>';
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
    btn(bills + ' ›', history, 'bills') +
    '</div>' +
    weekChart() +
    '<div class="trio">' +
    btn('<small>Net profit ›</small><b>' + fmt(z.profit) + '</b>', report) +
    btn('<small>Expenses ›</small><b>' + fmt(z.expenses) + '</b>', "navTo('expenses')") +
    btn('<small>Phones in stock ›</small><b>' + phones + '</b>', "navTo('box');setFilter('Phones')") +
    '</div></section>';
  const matches = (cash) => (x) => (x.method === 'Cash') === cash;
  const paid = (cash) =>
    sum(s.filter(matches(cash)), (x) => x.paid) +
    sum(
      db.payments.filter((x) => x.sid && inRange(x) && matches(cash)(x)),
      (x) => x.amount,
    ) -
    sum(r.filter(matches(cash)), (x) => x.amount - x.credit);
  let counter =
    '<section class="card counter">' +
    head(
      'Counter now',
      '<small>' +
        (rangeName === 'Choose dates' ? date(start) + ' – ' + date(end) : rangeName) +
        '</small>',
    ) +
    '<div class="grid">' +
    cell('Net sales', money(z.sales), bills, history, 'highlight') +
    cell(dot('#22c468') + 'Cash', money(paid(true)), '', cash) +
    cell(dot('#128cee') + 'Card / transfer', money(paid(false)), '', cash) +
    cell(dot('#eea318') + 'On credit', money(sum(s, due)), '', "group='Customers';navTo('people')") +
    cell('Expenses', fmt(z.expenses), '', "navTo('expenses')") +
    cell('Returns', fmt(sum(r, (x) => x.amount)), '', history) +
    '</div>' +
    '<div class="drawer"><div><small>Cash in drawer<br>should be</small><b>' +
    money(cashNow) +
    '</b></div><div><small>Bank now</small><b>' +
    money(bankNow) +
    '</b></div>' +
    btn('Close day', "navTo('cash')", 'primary') +
    '</div>' +
    '</section>';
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
    cell('Returns', r.length, r.length ? rangeName : 'none', history) +
    cell('Discounts given', fmt(sum(s, (x) => x.discount)), rangeName, history) +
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
  let count = alerts().length;
  return (
    '<div class="dash">' +
    rangeControls() +
    '<div class="customize">' +
    btn(icon('gear') + ' Customize', 'customize()') +
    '</div><div class="home-grid"><div class="column">' +
    hero +
    show(0, counter) +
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
const brandImage = () => (db.image ? '<img class="brandImg" alt="" src="' + esc(db.image) + '">' : '');
function shopMenu() {
  modal(
    'Menu',
    menu(
      'receipt',
      'Transaction history',
      'Sales, returns and statements',
      "journalTab='All';navTo('history')",
    ) +
      menu('heart', 'Favorites', 'Pinned actions and products', "navTo('favorites')") +
      menu('more', 'More', 'Reports, expenses and shop tools', "navTo('more')") +
      menu('refresh','Update app','Version '+appVersion,'updatePanel()')+
      menu('box', 'Shop settings', 'Name, logo and PIN', 'settings()') +
      menu('lock', 'Session', 'Lock or manage the demo', 'profile()'),
  );
}
let journalTab = 'All';
function historyPage() {
  return (
    '<div class="stack"><div class="journalTools">' +
    btn('‹', "navTo('home')", 'outline', 'Back home') +
    '<input type="search" aria-label="Search transactions" placeholder="Item, IMEI, customer or bill" oninput="query=this.value;results()">' +
    btn(icon('exportFile'), 'statement()', 'outline', 'Download statement') +
    '</div><h1>Transaction history</h1><div class="chips">' +
    ['All', 'Sales', 'Returns']
      .map((v) => btn(v, "journalTab='" + v + "';render()", journalTab === v ? 'active' : ''))
      .join('') +
    '</div><small>Open a sale to view its receipt or return an item.</small><div id="results"></div></div>'
  );
}
function journal() {
  const rows = db.sales.map((s) => ({ s, d: s.d, t: s.t, n: s.total, items: s.lines }));
  db.refunds.forEach((r, i) => {
    const s = sale(r.sid);
    if (s) rows.unshift({ s, r, i, d: r.d, t: r.t || '', n: -r.amount, items: [s.lines[r.i]] });
  });
  return rows.sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t));
}
const buyer = (s) => s.name || 'Walk-in';
function historyRows() {
  let last = '',
    out = '';
  for (const { s, r, i, d, t, n, items } of journal()) {
    if (journalTab !== 'All' && journalTab !== (r ? 'Returns' : 'Sales')) continue;
    const terms = [
      '#' + s.id,
      s.name,
      s.tel,
      ...items.flatMap((x) =>
        [x, product(x.id) || {}].flatMap((p) => [
          p.name,
          p.imei,
          p.imei2,
          p.serial,
          p.code,
          p.cat,
          p.brand,
          p.modelNo,
          p.sku,
          p.storage,
          p.shade,
        ]),
      ),
    ]
      .join(' ')
      .toLowerCase();
    if (
      !query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((q) => terms.includes(q))
    )
      continue;
    if (last !== d) {
      out +=
        (last ? '</section>' : '') +
        '<h3 class="dayLabel">' +
        date(d, { day: '2-digit', month: 'long', year: 'numeric' }) +
        '</h3><section class="card ledger">';
      last = d;
    }
    const status = r
      ? 'Returned'
      : s.lines.every((x) => x.returned === x.q)
        ? 'Fully returned'
        : due(s)
          ? 'Due ' + fmt(due(s))
          : s.lines.some((x) => x.returned)
            ? 'Part returned'
            : 'Paid';
    out += btn(
      '<span class="flight">' +
        icon('flight') +
        '</span><span><b>' +
        (r ? 'Return' : 'Sold') +
        ' · ' +
        esc(items[0].name) +
        (items.length > 1 ? ' +' + (items.length - 1) : '') +
        '</b><small>' +
        esc(buyer(s)) +
        '</small><small>' +
        t +
        ' · #' +
        s.id +
        '</small></span><span class="value">' +
        (r ? '−' : '+') +
        money(Math.abs(n)) +
        '<small>' +
        status +
        '</small></span>',
      r ? 'returnInfo(' + i + ')' : 'receipt(' + s.id + ')',
      'movement ' + (r ? 'out' : ''),
    );
  }
  return out ? out + '</section>' : empty('No matching transactions.');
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
function statement() {
  modal(
    'E-Statement',
    form(
      'statementPreview',
      '<p>Include all sales and returns between these dates.</p>' +
        grid(
          field('Start date', 'start', day(-6), 'date', 'required'),
          field('End date', 'end', today(), 'date', 'required'),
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
    [journal().at(-1)?.d || d, d],
  ][i];
  dlg.querySelector('[name=start]').value = a;
  dlg.querySelector('[name=end]').value = b;
  el.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('chosen', b === el));
  el.form.oninput = () => el.classList.remove('chosen');
}
let reportFile;
function statementPreview({ start, end }) {
  need(start <= end, 'Choose an end date on or after the start date.');
  const rows = journal().filter((x) => x.d >= start && x.d <= end);
  need(rows.length, 'No transactions in this period. Try another date range.');
  const totals = [
    ['Sales', sum(rows, (x) => (x.r ? 0 : x.n))],
    ['Returns', sum(rows, (x) => (x.r ? -x.n : 0))],
    ['Net sales', sum(rows, (x) => x.n)],
  ];
  const period = date(start) + ' – ' + date(end);
  const lines = [
    period + '  /  Qatar',
    ...totals.map(([k, v]) => k + '    ' + money(v)),
    '',
    'Transactions · ' + rows.length,
  ];
  for (const { s, r, n, d, t, items } of rows) {
    lines.push(
      d + ' ' + t + '   #' + s.id + '   ' + (r ? 'RETURN' : 'SALE') + '   ' + money(n),
      buyer(s) +
        ' · ' +
        items.map((x) => x.name + ' × ' + (r ? r.q : x.q) + (x.imei ? ' · ' + x.imei : '')).join(', '),
      r
        ? 'Refund ' +
            money(r.amount - r.credit) +
            ' via ' +
            r.method +
            ' · Due reduced ' +
            money(r.credit)
        : s.method,
      '',
    );
  }
  reportFile = makePDF('Statement-' + start + '-' + end, 'Transaction statement', lines, false);
  modal(
    'Statement ready',
    '<div class="stack"><b>' +
      period +
      '</b><small>' +
      rows.length +
      ' transactions · Includes credit sales</small>' +
      totals.map(([k, v]) => line(k, money(v))).join('') +
      btn('Download PDF', 'downloadPDF(reportFile)', 'primary') +
      btn('Share PDF on WhatsApp', 'sharePDF(reportFile)', 'wa') +
      '<small>Choose WhatsApp and the recipient in your phone’s share menu. If file sharing is unavailable, attach the downloaded PDF manually.</small>' +
      btn('Change dates', 'statement()', 'outline') +
      '</div>',
  );
}
function slipActions(s) {
  return (
    btn('Save receipt PDF', 'downloadPDF(slipFile)', 'primary') +
    btn('Send on WhatsApp', 'askNumber(' + s.id + ')', 'wa') +
    btn(icon('print') + ' Print receipt', 'window.print()', 'outline') +
    '<small>Choose an available printer in the system print dialog.</small></div>'
  );
}
let slipText, slipFile;
function prepareSlip(id) {
  const copy = dlg.querySelector('.receipt').cloneNode(true);
  copy.querySelectorAll('button').forEach((b) => b.remove());
  copy.querySelectorAll('.line b').forEach((b) => b.prepend(' — '));
  copy.classList.add('copySlip');
  dlg.append(copy);
  slipText = copy.innerText.trim().replace(/ *— +QAR/g, ' — QAR');
  copy.remove();
  slipFile = makePDF('Receipt-' + id, 'Receipt #' + id, slipText.split('\n').slice(1), true);
}
function askNumber(id) {
  modal(
    'Send receipt',
    form(
      'openChat',
      field(
        'WhatsApp number',
        'number',
        sale(id).tel || '',
        'tel',
        'required placeholder="+974 1234 5678"',
      ) +
        '<small>Eight local digits use Qatar +974. Include the country code for other numbers. Review the receipt text in WhatsApp and tap Send.</small>',
      'Open WhatsApp',
    ) +
      btn('Share PDF instead', 'sharePDF(slipFile)', 'outline full space') +
      '<small>For a PDF, select the recipient in the share menu.</small>',
    'receipt(' + id + ')',
  );
}
function openChat({ number }) {
  let n = number.replace(/[\s().-]/g, '').replace(/^(\+|00)/, '');
  if (/^\d{8}$/.test(n)) n = '974' + n;
  need(/^[1-9]\d{7,14}$/.test(n), 'Enter a valid WhatsApp number with country code.');
  window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(slipText), '_blank', 'noopener');
}
function downloadPDF(file) {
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
  downloadPDF(file);
  toast('Attach the downloaded PDF in WhatsApp.');
}

// Offline PDF writer. Raster pages preserve names in any script supported by the device.
function makePDF(name, title, lines, slip) {
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  const w = slip ? 226 : 595,
    h = slip ? 425 : 842,
    p = slip ? 13 : 38,
    size = slip ? 10 : 12,
    step = size + 7;
  canvas.width = w * 3;
  canvas.height = h * 3;
  ctx.scale(3, 3);
  ctx.font = size + 'px Arial';
  const count = Math.floor((h - 2 * p - 80) / step);
  const wrapped = [];
  for (const line of lines) {
    if (!slip && /^\d{4}-\d{2}-\d{2} /.test(line) && count - (wrapped.length % count) < 4) {
      while (wrapped.length % count) wrapped.push('');
    }
    let row = '';
    for (const token of line.split(/(\s+)/)) {
      if (ctx.measureText(row + token).width > w - 2 * p && row) {
        wrapped.push(row);
        row = '';
      }
      for (const ch of token) {
        if (ctx.measureText(row + ch).width > w - 2 * p) {
          wrapped.push(row);
          row = '';
        }
        row += ch;
      }
    }
    wrapped.push(row.trim());
  }
  const pages = Math.max(1, Math.ceil(wrapped.length / count));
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
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    const logo = $('header img'),
      hasLogo = logo?.naturalWidth;
    if (hasLogo) ctx.drawImage(logo, p, p, 22, 22);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold ' + (size + 5) + 'px Arial';
    ctx.fillText(db.shop, p + (hasLogo ? 28 : 0), p + 17, w - 2 * p - 28);
    ctx.fillStyle = '#065ba7';
    ctx.font = 'bold ' + size + 'px Arial';
    ctx.fillText(title, p, p + 40);
    ctx.fillRect(p, p + 50, w - 2 * p, 1);
    ctx.fillStyle = '#111827';
    ctx.font = size + 'px Arial';
    wrapped
      .slice(i * count, (i + 1) * count)
      .forEach((v, j) => ctx.fillText(v, p, p + 69 + j * step, w - 2 * p));
    ctx.fillStyle = '#48566a';
    ctx.fillText('Demo   ·   ' + (i + 1) + ' / ' + pages, p, h - p);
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
if (!db.brandUpdated) {
  if (['TEST MOBILES 17', 'MobileDesk'].includes(db.shop)) db.shop = 'Bangash Mobile';
  db.brandUpdated = true;
}
persist();
reconnect();
render();
