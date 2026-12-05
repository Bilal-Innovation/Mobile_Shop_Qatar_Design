    'use strict';

    const $ = s => document.querySelector(s),
      dlg = $('dialog'),
      esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[c]),
      uid = () => Math.random().toString(36).slice(2),
      sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
      fmt = n => Number(n / 100).toLocaleString('en-US', {
        minimumFractionDigits: n % 100 ? 2 : 0,
        maximumFractionDigits: 2
      }),
      money = n => 'QAR ' + fmt(n),
      cents = x => Math.round(Number(x || 0) * 100),
      today = () => new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Qatar'
      }).format(new Date()),
      shift = (d, n) => new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10),
      day = n => shift(today(), n),
      date = (d, opt = {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }) => new Date(d + 'T12:00Z').toLocaleDateString('en-GB', {
        ...opt,
        timeZone: 'UTC'
      }),
      time = () => new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Qatar',
        hour: '2-digit',
        minute: '2-digit'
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
      logo: 'M3 18V6l6 8 6-8v12M20 6v12'
    };
    const icon = k => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (
      k === 'more' ? 4 : 2) +
      '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      paths[k] +
      '"/></svg>',
      logo = '<span class="logo">' + icon('logo') + '</span>',
      tile = (k, t = '') => '<span class="tile ' + t + '">' + icon(k) + '</span>',
      btn = (s, a, cl = '', title = '') => '<button type="button" class="' + cl + '" onclick="' + esc(a) +
        '" ' + (
        title ? 'aria-label="' +
        esc(title) +
        '"' : '') +
        '>' +
        s +
        '</button>',
      tag = (s, t = '') => '<span class="tag ' + t + '">' + s + '</span>',
      line = (l, r) => '<div class="line"><span>' + l + '</span><b>' + r + '</b></div>',
      card = x => '<section class="card">' + x + '</section>',
      empty = s => '<div class="empty">' + s + '</div>',
      note = s => '<div class="notice amber">' + s + '</div>',
      metric = (s, n) => card('<small>' + s + '</small><strong class="metric">' + n + '</strong>'),
      item = (i, s, t, r, a) => btn(i + '<span class="grow"><b>' + s + '</b><small>' + t + '</small></span><span class="right">' +
        r +
        '</span>', a, 'item'),
      menu = (k, s, t, a, color = '') => item(tile(k, color), s, t, icon('arrow'), a),
      field = (s, n, v = '', type = 'text', extra = '') => '<label>' + s + '<input name="' + n + '" type="' +
        type +
        '" value="' +
        esc(v) +
        '" ' +
        extra +
        '></label>',
      amt = (s, n, v = '', extra = 'required') => field(s, n, v, 'number', 'min="0" max="99999999" step=".01" inputmode="decimal" ' +
        extra),
      qty = (s, n, v, min = 0, max = 99999) => field(s, n, v, 'number', 'required step="1" min="' + min +
        '" max="' +
        max +
        '" inputmode="numeric"'),
      sel = (s, n, arr, v, extra = '') => '<label>' + s + '<select name="' + n + '" ' + extra + '>' +
        arr.map(x => '<option ' + (
        x === v ? 'selected' : '') +
        '>' +
        esc(x) +
        '</option>').join('') +
        '</select></label>',
      submit = s => '<button class="primary full">' + s + '</button>',
      form = (a, h, s) => '<form class="stack" onsubmit="event.preventDefault();run(()=>' + a + '(Object.fromEntries(new FormData(this))))">' +
        h +
        submit(s) +
        '</form>',
      grid = (a, b) => '<div class="grid">' + a + b + '</div>',
      head = (s, b = '') => '<div class="line"><h2>' + s + '</h2>' + b + '</div>',
      go = b => btn('View all', "navTo('" + b + "')", 'link');

    function art(p) {
      let col = p.color || '#6773a2';
      return '<svg class="art" viewBox="0 0 50 54" aria-hidden="true">' + (p.phone ? '<g transform="rotate(10 26 28)"><rect x="14" y="6" width="24" height="42" rx="5" fill="' +
        col +
        '" stroke="#394053"/><rect x="16" y="8" width="13" height="15" rx="4" fill="#fff4"/><g fill="#182234" stroke="#d0d4de" stroke-width=".6"><circle cx="20" cy="12" r="3"/><circle cx="20" cy="19" r="3"/><circle cx="26" cy="15" r="3"/></g><circle cx="26" cy="30" r="2" fill="#fff6"/></g>' : /bud|audio/i.test(p.name +
        p.cat) ? '<rect x="9" y="22" width="32" height="23" rx="9" fill="white" stroke="#8794af"/><path d="M10 30h30M24 36h2" stroke="#63708a"/><path d="M19 23v-9h-5m17 9v-9h5" stroke="#8292b0" stroke-width="6" stroke-linecap="round"/>' : /charg|adapter/i.test(p.name) ? '<g transform="rotate(25 25 26)"><path d="M20 19V7m10 12V7" stroke="#677285" stroke-width="3"/><rect x="12" y="16" width="26" height="29" rx="5" fill="white" stroke="#8795ae"/><path d="M21 40h8" stroke="#263551" stroke-width="3"/></g>' : '<path d="M9 18l16-8 16 8v19l-16 8-16-8z" fill="#7894dc"/><path d="M9 18l16 8 16-8-16-8z" fill="#c3d4fa"/><path d="M25 26v19l16-8V18z" fill="#4263ae"/><path d="M17 14l16 8v7" stroke="#fff" stroke-width="3" fill="none"/>') +
        '</svg>';
    }

    // Phone identifiers
    function validIMEI(s) {
      return /^\d{15}$/.test(s) && [...s].reduce((a, x, i) => {
        let n = +x * (i % 2 ? 2 : 1);
        return a + n - (n > 9 ? 9 : 0);
      }, 0) % 10 === 0;
    }

    function fake(i) {
      let s = '0000000000' + String(i).padStart(4, '0');
      return s + [...'0123456789'].find(x => validIMEI(s + x));
    }

    // Sample products, invoices and balances
    function seed() {
      let products = [['iPhone 15 Pro', 2450, 2050, 1, '128 GB · Natural titanium', '#b2aca2'], ['Galaxy S24 Ultra', 2850, 2380, 1, '256 GB · Titanium black', '#555d69'], ['iPhone 13', 1150, 900, 1, '128 GB · Blue', '#6689b0'], ['Pixel 8', 1280, 990, 1, '128 GB · Mint', '#92b7ac'], ['USB-C charger · 20 W', 85, 45, 18, 'Chargers'], ['Wireless earbuds', 145, 90, 6, 'Audio'], ['USB-C cable · 1 m', 30, 12, 2, 'Cables'], ['Clear case · iPhone 15', 45, 16, 12, 'Cases'], ['Screen protector', 25, 6, 2, 'Protection'], ['Phone stand', 55, 28, 8, 'Other'], ['iPhone 15 Pro', 2450, 2000, 0, '256 GB · Blue', '#62759c'], ['Galaxy S23', 1500, 1200, 0, '128 GB · Black', '#505664']].map(([name, price, cost, q, cat, color], i) => ({
        id: 'p' + i,
        name,
        price: price * 100,
        cost: cost * 100,
        q,
        cat,
        color,
        phone: !!color,
        kind: color ? i % 2 ? 'Used' : 'New' : 'Goods',
        imei: color ? fake(i + 1) : '',
        imei2: '',
        code: 'MD-' + (101 + i),
        w: color ? 90 : 14,
        r: 7,
        low: color ? 0 : 3
      }));
      let sales = [0, 4, 0, 1, 2, 1, 2, 3, 2, 1, 3, 4, 5, 1, 3, 2, 1, 2, 1, 0, 2, 1, 3, 2, 1, 2, 1].map((v, i) => {
        let p = products[[10, 5, 4, 11][i] ?? 4 + i % 5],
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
          lines: [{
            ...p,
            q,
            net: p.price * q,
            returned: 0
          }]
        };
      });
      return {
        shop: 'BangashMobile',
        pin: '1234',
        products,
        sales,
        expenses: [{
          d: today(),
          name: 'Delivery',
          amount: 4500,
          method: 'Cash'
        }, {
          d: day(-1),
          name: 'Supplies',
          amount: 3500,
          method: 'Cash'
        }],
        buys: [{
          d: day(-2),
          name: 'Doha Mobile Supply',
          tel: '',
          label: 'Opening stock',
          amount: 200000,
          paid: 140000,
          method: 'Bank'
        }],
        payments: [],
        refunds: [],
        cash: {},
        offline: false,
        pending: 0
      };
    }
    const key = 'mobileDesk.preview.1';
    let db = seed(),
      volatile = false;
    try {
      db = JSON.parse(localStorage.getItem(key)) || db;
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
    const product = id => db.products.find(x => x.id === id),
      sale = id => db.sales.find(x => x.id === id),
      total = () => sum(cart, x => x.price * x.q),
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
      stream?.getTracks().forEach(t => t.stop());
      stream = null;
      scanning = false;
    }

    function closeBox() {
      stop();
      document.body.append($('#toast'));
      dlg.close();
    }
    dlg.oncancel = e => {
      e.preventDefault();
      if ($('video')) restore();else closeBox();
    };

    function modal(title, h, back = 'closeBox()') {
      stop();
      document.body.append($('#toast'));
      dlg.innerHTML = '<div class="line noPrint dialog-heading"><h2>' + title + '</h2>' + btn(icon('close'), back, 'compact', 'Close') +
        '</div>' +
        h;
      if (!dlg.open) dlg.showModal();
      dlg.scrollTop = 0;
    }

    function persist() {
      try {
        localStorage.setItem(key, JSON.stringify(db));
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
      if (x === 'del') p.value = p.value.slice(0, -1);else if (p.value.length < 4) p.value += x;
      if (p.value.length === 4) unlock();
    }

    function showStatus() {
      if ($('#status')) $('#status').innerHTML = btn(offline() ? 'Offline · ' + db.pending + ' queued' : 'Demo · Local only', 'syncBox()', offline() ? 'amber' : 'green');
    }

    function render() {
      let h = $('header'),
        m = $('main'),
        n = $('nav');
      h.classList.toggle('hide', locked);
      n.classList.toggle('hide', locked);
      if (locked) {
        m.innerHTML = '<section class="pin card stack">' + logo + '<h1>' + esc(db.shop) + '</h1><p>Enter your shop PIN</p><input id="pin" aria-label="Shop PIN" type="password" inputmode="numeric" maxlength="4" autocomplete="off" onkeydown="if(event.key===\'Enter\')unlock()"><div class="num grid">' +
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'].map(x => btn(x === 'del' ? '⌫' : x === 'ok' ? icon('check') : x, x === 'ok' ? 'unlock()' : "digit('" +
          x +
          "')", x === 'ok' ? 'good' : '', x === 'ok' ? 'Unlock' : x === 'del' ? 'Delete digit' : '')).join('') +
          '</div>' +
          btn('Open demo · PIN ' +
          db.pin, 'locked=false;render()', 'primary') +
          '<small>Interactive design preview · Sample data only<br>This PIN shows the flow and provides no real security.</small></section>';
        return;
      }
      h.innerHTML = '<div class="row brand grow">' + logo + esc(db.shop) + '</div><span id="status"></span>' +
        btn(icon('lock'), 'lock()', 'compact outline', 'Lock shop');
      showStatus();
      n.innerHTML = [['home', 'Home'], ['box', 'Stock'], ['sell', 'Sell'], ['people', 'People'], ['more', 'More']].map(([k, s]) => btn(icon(k) +
        s, (k === 'sell' && cart.length ? '' : '') +
        "navTo('" +
        k +
        "')", (k === 'sell' ? 'sell ' : '') + (
        k === page ? 'sel' : ''))).join('');
      m.innerHTML = {
        home,
        box: catalog,
        sell: catalog,
        people,
        more,
        history: historyPage,
        reports,
        expenses,
        cash
      }[page]() + '<small class="space preview-note">Design preview · Use sample data only · ' + (volatile ? 'Temporary session' : 'Saved on this browser') +
        '</small>';
      if ($('#results')) {
        if (page === 'history') $('input[type=search]').value = query;
        results();
      }
      if (page === 'cash') countCash();
    }

    // Dashboard and sales totals
    function stats(a, b) {
      let range = x => x.d >= a && x.d <= b,
        s = db.sales.filter(range),
        r = db.refunds.filter(range),
        e = db.expenses.filter(range),
        sales = sum(s, x => x.total) - sum(r, x => x.amount),
        cost = sum(s, x => sum(x.lines, l => l.cost * l.q)) - sum(r, x => x.cost),
        expenses = sum(e, x => x.amount);
      return {
        sales,
        cost,
        expenses,
        profit: sales - cost - expenses,
        count: s.length
      };
    }

    function chart() {
      let days = Array.from({
          length: 7
        }, (_, i) => day(i - 6)),
        v = days.map(d => stats(d, d).sales),
        lo = Math.min(0, ...v),
        hi = Math.max(1, ...v),
        points = v.map((n, i) => [5 + i * 48, 72 - 62 * (n - lo) / (hi - lo)]),
        path = 'M' + points.join(' L');
      return '<svg class="chart" viewBox="0 0 298 80" preserveAspectRatio="none" role="img" aria-label="Seven days of net sales"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#a2eaff" stop-opacity=".5"/><stop offset="1" stop-color="#a2eaff" stop-opacity="0"/></linearGradient></defs><path d="' +
        path +
        ' V80H5Z" fill="url(#fade)"/><path d="' +
        path +
        '" stroke="#ccf5ff" stroke-width="2.7" stroke-linejoin="round" fill="none"/>' +
        points.map(([x, y], i) => '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="' + (
        i === 6 ? 4 : 2.4) +
        '" fill="white"><title>' +
        money(v[i]) +
        '</title></circle>').join('') +
        '</svg><div class="days">' +
        days.map(d => '<span>' +
        date(d, {
        weekday: 'short'
      }) + '</span>').join('') + '</div>';
    }
    const due = s => s.total - s.trade - s.paid - sum(db.payments.filter(p => p.sid === s.id), x => x.amount) - sum(db.refunds.filter(r => r.sid === s.id), r => r.credit),
      owed = b => b.amount - b.paid - sum(db.payments.filter(p => p.bid === db.buys.indexOf(b)), x => x.amount),
      low = p => !p.phone && p.q <= p.low;

    function saleRow(s) {
      return item(art(s.lines[0]), esc(s.lines[0].name) + (s.lines.length > 1 ? ' +' + (s.lines.length - 1) : ''), '#' +
        s.id +
        ' · ' + (
        s.d === today() ? s.t : date(s.d)) +
        ' · ' +
        esc(s.name || 'Walk-in'), '<b>' +
        money(s.total) +
        '</b><br>' +
        tag(s.lines.some(l => l.returned) ? 'Return' : due(s) ? 'Due ' +
        fmt(due(s)) : 'Paid', due(s) ? 'amber' : 'green'), 'receipt(' +
        s.id +
        ')');
    }

    function home() {
      let z = stats(today(), today()),
        l = db.products.filter(low).length;
      return '<div class="stack"><div class="line"><div><small>' + date(today(), {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      }) + ' · Doha</small><h1>Shop overview</h1></div>' + btn(icon('report'), "navTo('reports')", 'outline', 'Reports') +
        '</div><div class="split"><div class="stack"><section class="hero card"><div class="line"><b>Today’s sales</b><small>' +
        z.count +
        ' invoices</small></div><div class="big"><span class="unit">QAR</span> ' +
        fmt(z.sales) +
        '</div><small>Net sales · Last 7 days</small>' +
        chart() +
        grid('<div><small>Net profit today</small><b>' +
        money(z.profit) +
        '</b></div>', '<div><small>Expenses today</small><b>' +
        money(z.expenses) +
        '</b></div>') +
        '</section><h2>Quick actions</h2><div class="actions">' +
        btn(tile('sell') +
        'New sale', "navTo('sell')") +
        btn(tile('box', 'green') +
        'Add stock', 'stock()') +
        btn(tile('scan', 'purple') +
        'Scan', "navTo('sell');scan('search')") +
        btn(tile('expense', 'amber') +
        'Expense', 'expense()') +
        '</div>' +
        card(menu('people', 'Customer dues', money(sum(db.sales, due)) +
        ' to collect', "navTo('people')", 'purple') +
        menu('box', 'Low stock', l +
        ' items at or below reorder level', "navTo('box');setFilter('Low stock')", 'amber')) +
        '</div><div class="stack">' +
        card(head('Recent sales', go('history')) +
        db.sales.slice(0, 4).map(saleRow).join('')) +
        card(menu('swap', 'Trade in a phone', 'Apply its value at checkout', "navTo('sell');tradeIn()", 'green') +
        menu('expense', 'Cash drawer', 'Optional opening and closing count', "navTo('cash')")) +
        '</div></div></div>';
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
      return '<div class="stack">' + title(selling ? 'New sale' : 'Inventory', selling ? btn(icon('swap') +
        ' Trade-in', 'tradeIn()', 'outline') : btn(icon('plus') +
        ' Add stock', 'stock()', 'primary')) + (
        selling ? '' : grid(metric('Phones available', sum(db.products.filter(p => p.phone), p => p.q)), metric('Stock cost · QAR', fmt(sum(db.products, p => p.q * p.cost))))) +
        '<div class="row"><input type="search" aria-label="Search inventory" placeholder="Name, IMEI, category or code" value="' +
        esc(query) +
        '" oninput="query=this.value;results()">' +
        btn(icon('scan'), "scan('search')", 'primary', 'Scan code') +
        '</div><div class="chips" id="filters"></div><section class="card" id="results"></section>' + (
        selling ? '<div id="cartbar" class="bar">' +
        cartbar() +
        '</div>' : '') +
        '</div>';
    }

    function cartbar() {
      return btn(icon('sell') + ' Review cart (' + sum(cart, x => x.q) + ') · ' + money(total() - (trade?.cost || 0)), 'checkout()', 'primary full');
    }

    function setFilter(v) {
      filter = v;
      results();
    }

    function results() {
      let selling = page === 'sell';
      if ($('#filters')) {
        $('#filters').innerHTML = ['All', 'Phones', 'Accessories', 'Other goods', ...(selling ? [] : ['Low stock', 'Sold out'])].map(x => btn(x, "setFilter('" +
          x +
          "')", filter === x ? 'active' : '')).join('');
        let a = db.products.filter(p => (!selling || p.q) && {
          'All': true,
          Phones: p.phone,
          Accessories: !p.phone,
          'Other goods': !p.phone && !['Chargers', 'Audio', 'Cables', 'Cases', 'Protection'].includes(p.cat),
          'Low stock': low(p),
          'Sold out': !p.q
        }[filter] && [p.name, p.cat, p.imei, p.imei2, p.code, p.serial, p.kind].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
        $('#results').innerHTML = head(a.length + ' items', '<small>QAR</small>') + a.map(p => item(art(p), esc(p.name), esc(p.cat) +
          ' · ' + (
          p.phone ? p.kind +
          ' · …' +
          p.imei.slice(-5) : p.q +
          ' in stock') + (
          !p.q ? ' · Sold out' : low(p) ? ' · Low stock' : ''), '<b>' +
          fmt(p.price) +
          '</b><br>' + (
          selling ? tag(cart.find(x => x.id === p.id)?.q +
          ' in cart', 'green').replace('undefined in cart', '+ Add') : icon('arrow')), (selling ? 'add' : 'detail') +
          "('" +
          p.id +
          "')")).join('') + (
          a.length ? '' : empty('No matches. Try another name or code.'));
      } else if (page === 'history') $('#results').innerHTML = db.sales.filter(s => [s.id, s.name, s.tel, ...s.lines.flatMap(x => [x.name, x.imei, x.imei2, x.code])].join(' ').toLowerCase().includes(query.toLowerCase())).map(saleRow).join('') || empty('No receipts found.');
    }

    function detail(id) {
      let p = product(id);
      modal(esc(p.name), '<div class="stack">' + art(p) + line('Category / variant', esc(p.cat)) + line('Type', p.kind) +
        line('In stock', p.q) +
        line('Code', esc(p.code || 'None')) + (
        p.phone ? line('IMEI 1', p.imei) +
        line('IMEI 2', p.imei2 || '—') +
        line('Serial', esc(p.serial || '—')) : '') +
        line('Unit cost', money(p.cost)) +
        line('Selling price', money(p.price)) +
        line('Warranty / return', p.w +
        ' / ' +
        p.r +
        ' days') + (
        p.q ? btn('Add to sale', "navTo('sell');add('" +
        id +
        "')", 'primary') : '') + (
        !p.phone ? btn('Restock', "stock('goods','" +
        id +
        "')", 'outline') : '') +
        btn('Edit price and policies', "edit('" +
        id +
        "')", 'outline') +
        '</div>');
    }

    function policies(p) {
      return grid(qty('Warranty days', 'w', p.w), qty('Return days', 'r', p.r));
    }

    function edit(id) {
      let p = product(id);
      modal('Edit item', form('editSave', field('Product name', 'name', p.name, 'text', 'required') +
        amt('Selling price', 'price', p.price / 100) +
        policies(p) + (
        p.phone ? '' : qty('Low stock alert', 'low', p.low)) +
        '<input type="hidden" name="id" value="' +
        id +
        '"><small>Changes apply to future sales.</small>', 'Save changes'));
    }

    function editSave(f) {
      need(f.name.trim(), 'Enter a name');
      Object.assign(product(f.id), {
        name: f.name,
        price: cents(f.price),
        w: +f.w,
        r: +f.r,
        low: +f.low || 0
      });
      save();
    }

    function phoneFields(v) {
      return btn('Fill sample phone details', 'fillSample()', 'link') + field('Brand and model', 'name', v.name || '', 'text', 'required placeholder="e.g. Samsung Galaxy S24"') +
        field('Storage, colour and variant', 'cat', v.cat || '') +
        sel('Condition', 'kind', ['New', 'Used'], v.kind) +
        field('IMEI 1', 'imei', v.imei || '', 'text', 'required inputmode="numeric" maxlength="15"') +
        btn(icon('scan') +
        ' Scan IMEI 1', "scan('imei')", 'outline') +
        field('IMEI 2 · optional', 'imei2', v.imei2 || '', 'text', 'inputmode="numeric" maxlength="15"') +
        btn(icon('scan') +
        ' Scan IMEI 2', "scan('imei2')", 'outline') +
        field('Serial number · optional', 'serial', v.serial || '');
    }

    function fillSample() {
      let f = dlg.querySelector('form');
      for (let [k, v] of Object.entries({
        name: 'Galaxy A55',
        cat: '128 GB · Navy',
        imei: fake(100 + Math.floor(Math.random() * 9000)),
        cost: 650,
        price: 820
      })) f.elements[k].value = v;
    }

    // Register phones and receive accessories
    function stock(type = 'phone', id = '', v = {}) {
      let p = product(id),
        ph = type === 'phone';
      stockDraft = {
        type,
        id
      };
      modal(p ? 'Restock ' + esc(p.name) : 'Add stock', (p ? '' : '<div class="chips">' + btn('Phone', 'stock()', ph ? 'active' : '') +
        btn('Accessories & goods', "stock('goods')", ph ? '' : 'active') +
        '</div><br>') +
        form('stockSave', (p ? '' : (ph ? phoneFields(v) : field('Item name', 'name', v.name, 'text', 'required placeholder="Cable, watch, speaker, gift…"') +
        field('Category · type any', 'cat', v.cat || 'Other', 'text', 'required list="cats"') +
        '<datalist id="cats"><option>Chargers</option><option>Audio</option><option>Cases</option><option>Cables</option><option>Other</option></datalist>' +
        qty('Low stock alert', 'low', v.low ?? 3)) +
        field('Barcode / SKU · optional', 'code', v.code) +
        btn(icon('scan') +
        ' Scan product code', "scan('code')", 'outline')) + (
        ph ? '' : qty('Quantity received', 'q', v.q || 1, 1)) +
        grid(amt('Unit cost · QAR', 'cost', v.cost ?? (p ? p.cost / 100 : '')), amt('Sale price · QAR', 'price', v.price ?? (p ? p.price / 100 : ''))) + (
        p ? '' : policies({
        w: v.w ?? (ph ? 90 : 0),
        r: v.r ?? 7
      })) + field('Supplier or previous owner', 'name2', v.name2) + field('Contact number', 'tel', v.tel, 'tel') +
        amt('Amount paid · blank means paid in full', 'paid', v.paid, '') +
        sel('Paid by', 'method', methods, v.method), 'Save stock'));
    }

    function makePhone(f) {
      let ids = [f.imei, f.imei2].filter(Boolean);
      need(f.name.trim() && ids.length && ids.every(validIMEI), 'Enter a name and valid 15-digit IMEI');
      need(new Set(ids).size === ids.length, 'Both IMEIs must be different');
      need(!db.products.some(p => p.phone && ids.some(i => [p.imei, p.imei2].includes(i))), 'IMEI already registered. Check its history.');
      return {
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
        code: f.code || ''
      };
    }

    function stockSave(f) {
      let {
          type,
          id
        } = stockDraft,
        p = product(id),
        q = +(f.q || 1),
        amount = q * cents(f.cost),
        paid = f.paid === '' ? amount : cents(f.paid);
      need(p || f.name.trim(), 'Enter an item name');
      need(paid <= amount, 'Payment exceeds cost');
      need(paid === amount || f.name2.trim(), 'Enter supplier for outstanding dues');
      if (p) {
        p.cost = Math.round((p.q * p.cost + amount) / (p.q + q));
        p.q += q;
        p.price = cents(f.price);
      } else {
        p = type === 'phone' ? makePhone(f) : {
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
          r: +f.r
        };
        db.products.unshift(p);
      }
      db.buys.push({
        d: today(),
        name: f.name2 || 'Unspecified',
        tel: f.tel,
        label: p.name + ' × ' + q,
        amount,
        paid,
        method: f.method
      });
      query = '';
      filter = 'All';
      save('Stock received');
    }

    function add(id) {
      let p = product(id),
        x = cart.find(x => x.id === id);
      if ((x?.q || 0) >= p.q) return toast('All available units are already in the cart');
      if (x) x.q++;else cart.push({
        id,
        q: 1,
        price: p.price
      });
      delete checkoutDraft.paid;
      results();
      $('#cartbar').innerHTML = cartbar();
      toast(p.name + ' added');
    }

    function tradeIn(v = {}) {
      modal('Trade-in phone', form('tradeSave', note('Register the incoming phone. Its agreed value reduces the amount to collect.') +
        phoneFields({
        kind: 'Used',
        ...v
      }) + grid(amt('Trade value', 'cost', v.cost), amt('Resale price', 'price', v.price)) + policies({
        w: v.w ?? 30,
        r: v.r ?? 7
      }), 'Apply trade-in') + (trade ? btn('Remove trade-in', 'trade=null;closeBox();render()', 'danger full') : ''));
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
      modal('Review sale', '<form class="stack" id="pay" oninput="calc(event.target)" onsubmit="event.preventDefault();run(finalizeSale)">' +
        cart.map((x, i) => {
        let p = product(x.id);
        return '<div>' + head(esc(p.name), btn(icon('close'), 'removeLine(' + i + ')', 'compact danger', 'Remove item')) +
          grid(qty('Pieces', 'q' +
          i, x.q, 1, p.q), amt('Unit price', 'p' +
          i, x.price / 100)) +
          '</div>';
      }).join('') + amt('Total discount · QAR', 'discount', v.discount || 0) + (trade ? line('Trade-in · ' +
        esc(trade.name), '−' +
        money(trade.cost)) : btn(icon('swap') +
        ' Add trade-in', 'tradeIn()', 'outline')) +
        '<div id="balance"></div>' +
        sel('Payment method', 'method', methods, v.method) +
        amt('Received now · blank means full amount', 'paid', v.paid ?? '', '') +
        '<b id="remaining"></b>' +
        field('Customer name · required for dues or exchange', 'name', v.name) +
        field('Phone number', 'tel', v.tel, 'tel') +
        field('Sale date · Qatar', 'd', v.d || today(), 'date', 'required max="' +
        today() +
        '"') +
        '<small>Confirm the amount received yourself. This demo does not process payments.</small>' +
        submit('Complete sale') +
        '</form>');
      calc();
    }

    function calc() {
      let v = checkoutDraft = Object.fromEntries(new FormData($('#pay')));
      cart.forEach((x, i) => {
        x.q = +v['q' + i];
        x.price = cents(v['p' + i]);
      });
      let left = total() - cents(v.discount) - (trade?.cost || 0);
      $('#balance').innerHTML = line('To collect', money(left));
      $('#remaining').textContent = 'Customer due · ' + money(v.paid === '' ? 0 : left - cents(v.paid));
      $('#cartbar').innerHTML = cartbar();
      return left;
    }

    function removeLine(i) {
      cart.splice(i, 1);
      delete checkoutDraft.paid;
      $('#cartbar').innerHTML = cartbar();
      results();
      if (cart.length) checkout();else closeBox();
    }

    function finalizeSale() {
      let left = calc(),
        v = checkoutDraft,
        paid = v.paid === '' ? left : cents(v.paid),
        discount = cents(v.discount),
        gross = total();
      need(left >= 0 && paid <= left, 'Check discount, trade value and payment');
      need(paid === left && !trade || v.name.trim(), 'Enter customer name');
      need(cart.every(x => x.q > 0 && product(x.id).q >= x.q), 'Check available stock');
      if (trade) need(!db.products.some(p => [trade.imei, trade.imei2].filter(Boolean).some(i => [p.imei, p.imei2].includes(i))), 'Trade-in already registered');
      let running = 0,
        lines = cart.map(x => {
          let amount = x.q * x.price,
            net = amount - (gross ? Math.round((running + amount) * discount / gross) - Math.round(running * discount / gross) : 0);
          running += amount;
          return {
            ...product(x.id),
            ...x,
            net,
            returned: 0
          };
        }),
        s = {
          id: db.sales[0].id + 1,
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
          lines
        };
      lines.forEach(x => product(x.id).q -= x.q);
      if (trade) db.products.unshift(trade);
      db.sales.unshift(s);
      cart = [];
      trade = null;
      checkoutDraft = {};
      page = 'home';
      save('Sale recorded');
      receipt(s.id);
    }

    // Receipts, warranty and returns
    function historyPage() {
      return '<div class="stack">' + sub('Sales history') + '<input type="search" placeholder="Invoice, customer, phone or IMEI" aria-label="Search receipts" oninput="query=this.value;results()">' +
        card('<div id="results"></div>') +
        '</div>';
    }

    function policy(d, n) {
      return !n ? 'None' : (today() >= shift(d, n) ? 'Expired' : 'Through') + ' ' + date(shift(d, n - 1));
    }

    function receipt(id) {
      let s = sale(id);
      modal('Invoice #' + id, '<section class="receipt"><h2>' + esc(db.shop) + '</h2><small>Sample receipt #' +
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
        s.lines.map((x, i) => '<div class="rule">' +
        line(esc(x.name) +
        ' × ' +
        x.q, money(x.net)) +
        '<small>' +
        esc([x.imei, x.imei2, x.serial].filter(Boolean).join(' · ')) +
        '</small><small>Warranty · ' +
        policy(s.d, x.w) +
        '<br>Return · ' +
        policy(s.d, x.r) +
        '</small>' + (
        x.returned ? tag(x.returned +
        ' returned', 'amber') : '') + (
        x.returned < x.q && x.r && today() < shift(s.d, x.r) ? btn('Return item', 'refund(' +
        id +
        ',' +
        i +
        ')', 'link noPrint') : '') +
        '</div>').join('') +
        '<div class="rule">' +
        line('Discount included', money(s.discount)) +
        line('Original sale', money(s.total)) + (
        s.trade ? line('Trade-in · ' +
        esc(s.incoming?.name), money(s.trade)) : '') +
        line('Paid at sale · ' +
        s.method, money(s.paid)) +
        db.payments.filter(x => x.sid === id).map(x => line('Payment · ' +
        date(x.d), money(x.amount))).join('') +
        db.refunds.filter(x => x.sid === id).map(x => line('Return · ' +
        esc(x.name), money(x.amount)) +
        '<small>Due reduced ' +
        money(x.credit) +
        ' · Refunded ' +
        money(x.amount - x.credit) +
        ' via ' +
        x.method +
        '</small>').join('') +
        line('Outstanding', money(due(s))) +
        '</div></section><div class="stack noPrint space">' + (
        due(s) ? btn('Receive payment', 'payment(' +
        id +
        ',false)', 'primary') : '') + (
        db.paired ? btn('Simulate Bluetooth print', "toast('Demo only · Receipt sent to simulated printer')", 'outline') : '') +
        btn(icon('print') +
        ' Print / Save PDF', 'window.print()', 'outline') +
        btn(icon('share') +
        ' Share receipt text', 'shareText()', 'outline') +
        '<small>Uses your browser print dialog. Bluetooth integration is planned for Android.</small></div>');
    }

    function refund(id, i) {
      let s = sale(id),
        x = s.lines[i];
      modal('Return ' + esc(x.name), form('returnSave', '<input type="hidden" name="id" value="' + id +
        '"><input type="hidden" name="i" value="' +
        i +
        '">' +
        qty('Quantity', 'q', 1, 1, x.q - x.returned) +
        sel('Stock action', 'action', ['Restock', 'Damaged · keep out of stock']) +
        sel('Refund via', 'method', methods) +
        field('Reason', 'reason', '', 'text', 'required') +
        '<small>Uses the discounted price. Any outstanding balance is reduced first.</small><b id="refundSum"></b>', 'Confirm return'));
      let q = dlg.querySelector('[name=q]');
      q.oninput = () => {
        let n = returnValue(x, +q.value);
        $('#refundSum').textContent = 'Return ' + money(n) + ' · Pay back ' + money(Math.max(0, n - due(s)));
      };
      q.oninput();
    }

    function returnValue(x, q) {
      return Math.round(x.net * (q + x.returned) / x.q) - Math.round(x.net * x.returned / x.q);
    }

    function returnSave(f) {
      let s = sale(+f.id),
        x = s.lines[f.i],
        q = +f.q;
      need(today() < shift(s.d, x.r) && q <= x.q - x.returned, 'Return no longer eligible');
      let amount = returnValue(x, q),
        credit = Math.min(amount, due(s));
      db.refunds.push({
        ...f,
        sid: s.id,
        name: x.name,
        d: today(),
        amount,
        credit,
        cost: f.action === 'Restock' ? x.cost * q : 0
      });
      x.returned += q;
      if (f.action === 'Restock') product(x.id).q += q;
      save('Return recorded');
      receipt(s.id);
    }

    // Customer and supplier balances
    function people() {
      let c = group === 'Customers',
        a = c ? db.sales : db.buys,
        bal = c ? due : owed;
      return '<div class="stack">' + title('People') + grid(metric('To collect · QAR', fmt(sum(db.sales, due))), metric('To pay · QAR', fmt(sum(db.buys, owed)))) +
        '<div class="chips">' +
        ['Customers', 'Suppliers', 'Payments'].map(x => btn(x, "group='" +
        x +
        "';render()", group === x ? 'active' : '')).join('') +
        '</div>' +
        card(group === 'Payments' ? db.payments.map(x => line(esc(x.name) +
        ' · ' +
        date(x.d) +
        ' · ' +
        x.method, (x.sid ? '+' : '−') +
        money(x.amount))).join('') || empty('No later payments yet') : head(c ? 'Customer invoices' : 'Supplier purchases') +
        a.filter(x => !c || x.name).map(x => item(tile(c ? 'people' : 'box'), esc(x.name), esc(x.tel) +
        ' ' + (
        c ? '#' +
        x.id : esc(x.label)) +
        ' · ' +
        date(x.d), tag(bal(x) ? money(bal(x)) +
        ' due' : 'Settled', bal(x) ? 'amber' : 'green'), c ? 'receipt(' +
        x.id +
        ')' : 'supplier(' +
        a.indexOf(x) +
        ')')).join('')) +
        '</div>';
    }

    function supplier(i) {
      let b = db.buys[i];
      modal(esc(b.name), '<div class="stack">' + esc(b.label) + line('Purchase', money(b.amount)) + line('Initially paid', money(b.paid)) +
        db.payments.filter(x => x.bid === i).map(x => line(date(x.d), money(x.amount))).join('') +
        line('Outstanding', money(owed(b))) + (
        owed(b) ? btn('Pay supplier', 'payment(' +
        i +
        ',true)', 'primary') : '') +
        '</div>');
    }

    function payment(i, b) {
      let n = b ? owed(db.buys[i]) : due(sale(i));
      modal(b ? 'Pay supplier' : 'Receive payment', form('paySave', '<input type="hidden" name="id" value="' +
        i +
        '"><input type="hidden" name="kind" value="' + (
        b ? 'bid' : 'sid') +
        '">' +
        line('Outstanding', money(n)) +
        amt('Amount', 'amount', n / 100) +
        sel('Method', 'method', methods), 'Record payment'));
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
        method: f.method
      });
      save('Payment recorded');
    }

    // Settings, printer preview and simulated sync
    function more() {
      return '<div class="stack">' + title('More') + '<div class="split">' + card(menu('receipt', 'Sales & returns', 'Receipts, warranties and refunds', "navTo('history')") +
        menu('report', 'Reports', 'Sales, profit and WhatsApp sharing', "navTo('reports')", 'green') +
        menu('expense', 'Expenses', 'Record shop costs', "navTo('expenses')", 'amber') +
        menu('expense', 'Cash drawer', 'Opening and closing balances', "navTo('cash')", 'purple')) +
        card(menu('print', 'Receipt printer', 'Bluetooth setup preview', 'printer()') +
        menu('swap', 'Offline sales', 'Try the pending queue', 'syncBox()') +
        menu('gear', 'Shop settings', 'Name, demo PIN and reset', 'settings()') +
        menu('lock', 'Lock dashboard', 'Return to PIN screen', 'lock()')) +
        '</div></div>';
    }

    function printer() {
      modal('Receipt printer', '<div class="stack">' + note('Bluetooth preview only. No hardware connection is made.') +
        sel('Receipt width', 'width', ['80 mm', '58 mm'], db.width || '80 mm') +
        btn('Simulate pairing', 'db.width=dlg.querySelector("select").value;db.paired=true;persist();printer()', 'primary') + (
        db.paired ? tag('Demo printer paired · ' +
        db.width, 'green') +
        btn('Preview test receipt', 'testPrint()', 'outline') : '') +
        '<small>Use a compatible Android and Windows thermal printer. Test with the exact model before purchase.</small></div>');
    }

    function testPrint() {
      modal('Test print', '<section class="receipt"><h2>' + esc(db.shop) + '</h2><p>Sample thermal receipt · ' +
        db.width +
        '</p>' +
        line('USB cable × 1', 'QAR 30') +
        line('Total', 'QAR 30') +
        '</section>' +
        btn('Browser print', 'window.print()', 'primary'));
    }

    function syncBox() {
      modal('Offline sales preview', '<div class="stack">' + note('This HTML demo saves locally. The switch simulates losing and restoring internet. There is no cloud database. Keep this tab open when testing offline.') +
        line('Pending changes', db.pending) +
        btn(db.offline ? 'End simulated outage' : 'Simulate outage', 'db.offline=!db.offline;persist();closeBox();reconnect();render()', 'primary') +
        '<small>Try recording a sale during the outage. Restoring connectivity clears the demo queue. The Android version will retain pending transactions until the server confirms them.</small></div>');
    }

    function settings() {
      modal('Shop settings', form('settingsSave', field('Shop name', 'shop', db.shop, 'text', 'required maxlength="32"') +
        field('Demo PIN · visible on welcome screen', 'pin', db.pin, 'text', 'pattern="[0-9]{4}" required inputmode="numeric"') +
        line('Currency', 'QAR') +
        line('Time zone', 'Asia/Qatar') +
        note('Use fictitious details only. This prototype has no secure authentication.'), 'Save settings') +
        btn('Reset all demo data', 'resetDemo()', 'danger full space'));
    }

    function settingsSave(f) {
      need(f.shop.trim(), 'Enter a shop name');
      db.shop = f.shop;
      db.pin = f.pin;
      save('Settings saved', false);
    }

    function resetDemo() {
      if (confirm('Replace all changes in this browser with the original samples?')) {
        db = seed();
        persist();
        location.reload();
      }
    }

    // Expenses and cash drawer
    function expenses() {
      return '<div class="stack">' + sub('Expenses') + btn(icon('plus') + ' Add expense', 'expense()', 'primary') +
        card(db.expenses.map(x => line(esc(x.name) +
        '<small>' +
        date(x.d) +
        ' · ' +
        x.method +
        '</small>', money(x.amount))).join('<hr class="expense-divider">')) +
        '</div>';
    }

    function expense() {
      modal('Add expense', form('expenseSave', field('Description', 'name', '', 'text', 'required placeholder="Rent, delivery, utilities…"') +
        amt('Amount · QAR', 'amount') +
        sel('Paid by', 'method', methods) +
        field('Date', 'd', today(), 'date', 'required max="' +
        today() +
        '"'), 'Record expense'));
    }

    function expenseSave(f) {
      need(cents(f.amount) > 0 && f.name.trim(), 'Enter description and amount');
      db.expenses.unshift({
        ...f,
        amount: cents(f.amount)
      });
      save('Expense recorded');
    }

    function movement() {
      let cash = x => x.d === today() && x.method === 'Cash';
      return sum(db.sales.filter(cash), x => x.paid) - sum(db.expenses.filter(cash), x => x.amount) - sum(db.buys.filter(cash), x => x.paid) +
        sum(db.payments.filter(cash), x => x.sid ? x.amount : -x.amount) - sum(db.refunds.filter(cash), x => x.amount - x.credit);
    }

    function cash() {
      let v = db.cash[today()] || {};
      return '<div class="stack">' + sub('Cash drawer') + card('<div class="stack"><small>Optional · ' +
        date(today()) +
        '</small>' +
        form('cashSave', amt('Opening cash · QAR', 'opening', v.opening ?? 0, 'required oninput="countCash()"') +
        line('Net cash movement today', money(movement())) +
        '<div id="expected"></div>' +
        amt('Cash counted at closing · optional', 'count', v.count ?? '', 'oninput="countCash()"') +
        '<div id="difference"></div>', 'Save drawer count') +
        '</div>') +
        card(head('Saved counts') +
        Object.entries(db.cash).reverse().map(([d, c]) => line(date(d), c.count === '' ? 'Open' : 'Difference ' +
        money(c.diff))).join('')) +
        '</div>';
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
        diff: countCash()
      };
      save('Cash count saved');
    }

    // Reports and sharing
    function setPeriod(p) {
      period = p;
      to = today();
      from = p === 'Today' ? to : p === 'Week' ? day(-6) : p === 'Month' ? to.slice(0, 7) + '-01' : p === 'Year' ? to.slice(0, 4) +
        '-01-01' : from;
      render();
    }

    function reportBody() {
      let z = stats(from, to),
        top = {};
      for (let s of db.sales.filter(x => x.d >= from && x.d <= to)) for (let x of s.lines) top[x.id] = (top[x.id] || 0) +
        x.q;
      return '<h2>' + esc(db.shop) + '</h2><small>Sample business report · Qatar<br>' + date(from) +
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
        line('Stock at cost', money(sum(db.products, x => x.q * x.cost))) +
        '<h3 class="space">Top items · units before returns</h3>' +
        Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => line(esc(product(id).name), n)).join('');
    }

    function reports() {
      return '<div class="stack">' + sub('Reports') + '<div class="chips">' + ['Today', 'Week', 'Month', 'Year', 'Custom'].map(x => btn(x, "setPeriod('" +
        x +
        "')", period === x ? 'active' : '')).join('') +
        '</div><small>' +
        {
        Today: 'Today',
        Week: 'Last 7 days',
        Month: 'Month to date',
        Year: 'Year to date',
        Custom: 'Choose an inclusive date range'
      }[period] + '</small>' + (period === 'Custom' ? grid(field('From', 'from', from, 'date', 'onchange="if(this.value){from=this.value;render()}"'), field('To', 'to', to, 'date', 'onchange="if(this.value){to=this.value;render()}"')) : '') + (
        from > to ? note('Choose an end date on or after the start date.') : card('<div class="receipt">' +
        reportBody() +
        '</div>') +
        btn(icon('share') +
        ' Share report / Save PDF', 'reportModal()', 'primary')) +
        '</div>';
    }

    function reportModal() {
      modal('Share report', '<section class="receipt">' + reportBody() + '</section><div class="stack noPrint space">' +
        btn('Share text · choose WhatsApp', 'shareText()', 'primary') +
        btn('Print / Save PDF', 'window.print()', 'outline') +
        '<small>Review the figures and choose a recipient. Nothing is sent automatically.</small></div>');
    }
    async function shareText() {
      let copy = dlg.querySelector('.receipt').cloneNode(true);
      copy.querySelectorAll('button').forEach(x => x.remove());
      copy.querySelectorAll('.line').forEach(x => x.firstChild.after('  '));
      copy.classList.add('share-copy');
      dlg.append(copy);
      let text = copy.innerText;
      copy.remove();
      try {
        if (navigator.share) return await navigator.share({
          text
        });
        await navigator.clipboard.writeText(text);
        toast('Copied. Paste into WhatsApp.');
      } catch (e) {
        if (e.name !== 'AbortError') modal('Copy into WhatsApp', '<textarea rows="12" readonly>' + esc(text) +
          '</textarea>');
      }
    }
    let scanDest, restore;

    // Camera scanning and manual fallback
    function scan(dest) {
      scanDest = dest;
      let v = dlg.querySelector('form') ? Object.fromEntries(new FormData(dlg.querySelector('form'))) : {},
        tr = dlg.querySelector('h2')?.textContent === 'Trade-in phone';
      restore = () => dest === 'search' ? closeBox() : tr ? tradeIn(v) : stock(stockDraft.type, stockDraft.id, v);
      modal('Scan barcode or QR', '<div class="stack"><small>Point at one code. Review the detected value before using it. Camera support depends on the browser.</small><video playsinline muted hidden></video>' +
        btn(icon('scan') +
        ' Start camera', 'camera()', 'primary') +
        field('Scanned or typed value', 'raw', '', 'text', 'id="raw"') +
        btn('Use this code', 'run(useCode)', 'outline') +
        btn('Try a sample code', 'sampleCode()', 'link') +
        '<small id="scanmsg">The camera runs only when requested. No images are uploaded.</small></div>', 'restore()');
    }

    function sampleCode() {
      let p = db.products.find(x => x.phone && x.q);
      $('#raw').value = scanDest === 'search' ? p?.imei || 'MD-105' : scanDest === 'code' ? 'SAMPLE-' +
        Date.now().toString().slice(-6) : fake(100 +
        Math.floor(Math.random() * 9000));
    }

    function useCode() {
      let v = $('#raw').value.trim();
      need(v, 'Scan or enter a code');
      if (scanDest.startsWith('imei')) {
        v = v.match(/\d{15}/)?.[0] || v;
        need(validIMEI(v), 'Select the 15-digit IMEI barcode, or enter it manually.');
      }
      restore();
      if (scanDest === 'search') {
        filter = 'All';
        query = v;
        $('input[type=search]').value = v;
        results();
      } else dlg.querySelector('[name=' + scanDest + ']').value = v;
    }
    async function camera() {
      let video = $('video'),
        msg = $('#scanmsg');
      stop();
      try {
        if (!window.BarcodeDetector) throw Error('No browser barcode reader here. Use a sample or type the code.');
        let reader = new BarcodeDetector(),
          s = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: {
                ideal: 'environment'
              }
            }
          });
        if (!video.isConnected) {
          s.getTracks().forEach(t => t.stop());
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
            if (codes.length && video.isConnected) {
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
        stop();
        msg.textContent = e.message + ' You can still type or try a sample.';
      }
    }
    persist();
    reconnect();
    render();
