// ─── State ────────────────────────────────────────────────────────────────────
var rows      = JSON.parse(localStorage.getItem('ojt') || '[]');
var editIndex = -1;

// ─── Init ─────────────────────────────────────────────────────────────────────
document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-PH', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

// ─── Mobile Sidebar Toggle ────────────────────────────────────────────────────
var sidebar  = document.getElementById('sidebar');
var overlay  = document.getElementById('sidebarOverlay');
var menuBtn  = document.getElementById('menuBtn');

function openSidebar() {
  sidebar.classList.add('open');
  overlay.classList.add('open');
}
function closeSidebar() {
  sidebar.classList.remove('open');
  overlay.classList.remove('open');
}

menuBtn.addEventListener('click', openSidebar);
overlay.addEventListener('click', closeSidebar);

// ─── Time Utilities ───────────────────────────────────────────────────────────
function toMin(t) {
  var p = t.split(':');
  return +p[0] * 60 + +p[1];
}

function net(i, o) {
  var s = toMin(i), e = toMin(o), m = e - s;
  var os = Math.max(s, 720), oe = Math.min(e, 780);
  if (oe > os) m -= (oe - os);
  return m / 60;
}

// ─── Date Utilities ───────────────────────────────────────────────────────────
function fmtDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {
    month: 'short', day: '2-digit', year: 'numeric'
  });
}

function getDayName(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' });
}

// ─── Render ───────────────────────────────────────────────────────────────────
function render() {
  var total = rows.reduce(function(s, r) { return s + r.net; }, 0);
  var avg   = rows.length ? total / rows.length : 0;
  var rem   = Math.max(486 - total, 0);
  var pct   = Math.min(total / 486 * 100, 100);

  // Sidebar
  document.getElementById('sideTotal').textContent  = total.toFixed(2);
  document.getElementById('pctDisplay').textContent = pct.toFixed(1) + '%';
  document.getElementById('ringFill').style.strokeDashoffset = 238.76 - (238.76 * pct / 100);
  document.getElementById('sRem').textContent  = rem.toFixed(2) + ' hrs';
  document.getElementById('sLeft').textContent = avg > 0 ? (rem / avg).toFixed(1) + ' days' : '—';
  document.getElementById('sDays').textContent = rows.length;
  document.getElementById('sideBadge').innerHTML = total >= 486
    ? '<span style="font-size:10px;background:rgba(37,99,235,0.2);color:#fff;border:1px solid rgba(255,255,255,0.3);padding:3px 10px;border-radius:99px;font-weight:700;">✓ Completed</span>'
    : '<span style="font-size:10px;background:rgba(255,255,255,0.1);color:#bfdbfe;border:1px solid rgba(191,219,254,0.3);padding:3px 10px;border-radius:99px;font-weight:700;">' + pct.toFixed(1) + '% done</span>';

  // KPIs
  document.getElementById('kpiTotal').textContent    = total.toFixed(2);
  document.getElementById('kpiBar').style.width      = pct + '%';
  document.getElementById('kpiAvg').textContent      = avg > 0 ? avg.toFixed(2) : '—';
  document.getElementById('kpiDaysNote').textContent = rows.length + ' day' + (rows.length !== 1 ? 's' : '') + ' on record';
  document.getElementById('kpiRemNote').textContent  = rem.toFixed(2) + ' hrs remaining';
  document.getElementById('total').textContent       = total.toFixed(2) + ' hrs';
  document.getElementById('entryCount').textContent  = rows.length + (rows.length === 1 ? ' record' : ' records');

  document.getElementById('kpiStatus').innerHTML = total >= 486
    ? '<span style="font-size:11px;font-weight:700;color:#166534;background:#dcfce7;border:1px solid #86efac;padding:4px 12px;border-radius:99px;display:inline-flex;align-items:center;gap:6px;"><span style="width:6px;height:6px;background:#16a34a;border-radius:50%;display:inline-block;"></span>Completed</span>'
    : '<span style="font-size:11px;font-weight:700;color:#1e3a5f;background:#dbeafe;border:1px solid #93c5fd;padding:4px 12px;border-radius:99px;display:inline-flex;align-items:center;gap:6px;"><span style="width:6px;height:6px;background:#2563eb;border-radius:50%;display:inline-block;"></span>In Progress</span>';

  // Table
  var tbody  = document.getElementById('tbody');
  var sorted = rows.slice().sort(function(a, b) { return b.date.localeCompare(a.date); });

  var emptyHTML = '<tr><td colspan="8" style="text-align:center;padding:64px 0;">' +
    '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;">' +
    '<svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="#93c5fd" stroke-width="1.2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>' +
    '<p style="color:#1e3a5f;font-size:14px;font-weight:500;">No records found</p>' +
    '<p style="color:#93c5fd;font-size:12px;">Submit your first entry using the form above</p>' +
    '</div></td></tr>';

  if (!rows.length) {
    tbody.innerHTML = emptyHTML;
    document.getElementById('tfoot').classList.add('hidden');
  } else {
    tbody.innerHTML = sorted.map(function(r, idx) {
      var i    = rows.indexOf(r);
      var netH = r.net;
      var typeHtml = netH >= 8
        ? '<span style="font-size:10px;font-weight:700;color:#166534;background:#dcfce7;border:1px solid #86efac;padding:2px 10px;border-radius:99px;white-space:nowrap;">Full Day</span>'
        : netH >= 4
          ? '<span style="font-size:10px;font-weight:700;color:#1e3a5f;background:#dbeafe;border:1px solid #93c5fd;padding:2px 10px;border-radius:99px;white-space:nowrap;">Half Day</span>'
          : '<span style="font-size:10px;font-weight:700;color:#000;background:#f0f5ff;border:1px solid #bfdbfe;padding:2px 10px;border-radius:99px;white-space:nowrap;">Partial</span>';
      return '<tr class="row-hover border-t transition-colors' + (i === editIndex ? ' editing' : '') + '" style="border-top:1px solid #dbeafe;">' +
        '<td style="padding:12px 16px;font-size:11px;font-family:monospace;color:#93c5fd;">' + String(sorted.length - idx).padStart(3, '0') + '</td>' +
        '<td style="padding:12px 16px;font-weight:600;color:#000;white-space:nowrap;">' + fmtDate(r.date) + '</td>' +
        '<td style="padding:12px 16px;font-size:11px;font-weight:600;color:#2563eb;">' + getDayName(r.date) + '</td>' +
        '<td style="padding:12px 16px;font-family:monospace;font-size:12px;color:#000;">' + r.in + '</td>' +
        '<td style="padding:12px 16px;font-family:monospace;font-size:12px;color:#000;">' + r.out + '</td>' +
        '<td style="padding:12px 16px;white-space:nowrap;"><span style="font-weight:700;color:#1e3a5f;">' + r.net.toFixed(2) + '</span><span style="font-size:11px;color:#93c5fd;margin-left:3px;">hrs</span></td>' +
        '<td style="padding:12px 16px;">' + typeHtml + '</td>' +
        '<td style="padding:12px 16px;text-align:right;" class="action-btns">' +
          '<button onclick="edit(' + i + ')" style="font-size:11px;font-weight:600;color:#1e3a5f;border:1px solid #bfdbfe;background:#eff6ff;border-radius:8px;padding:4px 12px;margin-right:6px;cursor:pointer;" class="hover:opacity-80 transition-all">Edit</button>' +
          '<button onclick="del(' + i + ')" style="font-size:11px;font-weight:600;color:#1e3a5f;border:1px solid #bfdbfe;background:#eff6ff;border-radius:8px;padding:4px 12px;cursor:pointer;" class="hover:text-red-600 hover:border-red-300 transition-all">Delete</button>' +
        '</td></tr>';
    }).join('');
    document.getElementById('tfoot').classList.remove('hidden');
  }
}

// ─── Form Actions ─────────────────────────────────────────────────────────────
function save() {
  var d   = document.getElementById('date').value;
  var i   = document.getElementById('in').value;
  var o   = document.getElementById('out').value;
  var err = document.getElementById('err');
  err.textContent = '';
  if (!d || !i || !o) { err.textContent = 'All fields are required.'; return; }
  if (toMin(o) <= toMin(i)) { err.textContent = 'Time Out must be after Time In.'; return; }
  var entry = { date: d, in: i, out: o, net: net(i, o) };
  if (editIndex >= 0) { rows[editIndex] = entry; editIndex = -1; }
  else { rows.push(entry); }
  localStorage.setItem('ojt', JSON.stringify(rows));
  clearForm();
  render();
}

function edit(i) {
  editIndex = i;
  var r = rows[i];
  document.getElementById('date').value = r.date;
  document.getElementById('in').value   = r.in;
  document.getElementById('out').value  = r.out;
  document.getElementById('formTitle').textContent = 'Edit Entry';
  document.getElementById('formBadge').textContent = 'Editing Record';
  document.getElementById('saveBtn').textContent   = 'Save Changes';
  document.getElementById('cancelBtn').classList.remove('hidden');
  document.getElementById('err').textContent = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function cancelEdit() {
  editIndex = -1;
  clearForm();
  render();
}

function clearForm() {
  document.getElementById('date').value = '';
  document.getElementById('in').value   = '';
  document.getElementById('out').value  = '';
  document.getElementById('formTitle').textContent = 'Log New Entry';
  document.getElementById('formBadge').textContent = 'New Record';
  document.getElementById('saveBtn').textContent   = 'Submit Entry';
  document.getElementById('cancelBtn').classList.add('hidden');
  document.getElementById('err').textContent = '';
}

function del(i) {
  if (editIndex === i) cancelEdit();
  rows.splice(i, 1);
  localStorage.setItem('ojt', JSON.stringify(rows));
  render();
}

// ─── Export CSV ───────────────────────────────────────────────────────────────
function exportCSV() {
  var csv = 'No.,Date,Day,Time In,Time Out,Net Hours\n';
  rows.slice().sort(function(a, b) { return a.date.localeCompare(b.date); }).forEach(function(r, i) {
    csv += (i + 1) + ',' + r.date + ',' + getDayName(r.date) + ',' + r.in + ',' + r.out + ',' + r.net.toFixed(2) + '\n';
  });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = 'ojt-hours-andrei-galicia.csv';
  a.click();
}

// ─── Boot ─────────────────────────────────────────────────────────────────────
render();