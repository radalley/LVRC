document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('nav.primary');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); });
    });
  }

  initEventTracker();

  var notify = document.querySelector('.notify-form');
  if (notify) {
    notify.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = notify.querySelector('button');
      var original = btn.textContent;
      btn.textContent = "You're on the list";
      btn.disabled = true;
      setTimeout(function () { btn.textContent = original; btn.disabled = false; notify.reset(); }, 2500);
    });
  }
});

function initEventTracker() {
  var eventList = document.getElementById('eventList');
  if (!eventList) return;

  var events = Array.isArray(window.lvrcEvents) ? window.lvrcEvents.slice() : [];
  var sources = Array.isArray(window.lvrcEventSources) ? window.lvrcEventSources.slice() : [];
  var rules = window.lvrcTrackerRules || null;
  var sourceGrid = document.getElementById('sourceGrid');
  var trackerRules = document.getElementById('trackerRules');
  var searchInput = document.getElementById('eventSearch');
  var filterPills = document.getElementById('eventFilters');
  var emptyMsg = document.getElementById('eventEmpty');
  var activeFilter = 'all';
  var today = startOfDay(new Date());
  var windowEnd = addMonths(today, 6);

  events = events
    .filter(function (event) {
      var date = parseEventDate(event.date);
      return date && date >= today && date <= windowEnd;
    })
    .sort(function (a, b) {
      return parseEventDate(a.date) - parseEventDate(b.date);
    });

  renderTrackerSummary(events, sources, today, windowEnd);
  renderEvents(events, eventList);
  renderRules(rules, trackerRules);
  renderSources(sources, sourceGrid);

  function applyFilters() {
    var query = (searchInput.value || '').trim().toLowerCase();
    var visibleCount = 0;
    var rows = Array.prototype.slice.call(eventList.querySelectorAll('.event-row'));

    rows.forEach(function (row) {
      var matchesFilter = activeFilter === 'all' || row.dataset.type === activeFilter || row.dataset.status === activeFilter;
      var matchesQuery = !query || row.dataset.search.indexOf(query) !== -1;
      var show = matchesFilter && matchesQuery;
      row.classList.toggle('hidden', !show);
      if (show) visibleCount++;
    });

    emptyMsg.classList.toggle('show', visibleCount === 0);
  }

  searchInput.addEventListener('input', applyFilters);
  filterPills.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-filter]');
    if (!btn) return;
    filterPills.querySelectorAll('button').forEach(function (button) { button.classList.remove('active'); });
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    applyFilters();
  });
}

function renderTrackerSummary(events, sources, today, windowEnd) {
  var eventCount = document.getElementById('trackerEventCount');
  var sourceCount = document.getElementById('trackerSourceCount');
  var trackerWindow = document.getElementById('trackerWindow');

  if (eventCount) eventCount.textContent = events.length;
  if (sourceCount) sourceCount.textContent = sources.length;
  if (trackerWindow) trackerWindow.textContent = formatShortDate(today) + ' - ' + formatShortDate(windowEnd);
}

function renderEvents(events, eventList) {
  eventList.innerHTML = '';

  events.forEach(function (event) {
    var date = parseEventDate(event.date);
    var row = document.createElement('article');
    row.className = 'event-row';
    row.dataset.type = event.type;
    row.dataset.status = event.status;
    row.dataset.search = [
      event.title,
      event.type,
      event.status,
      event.location,
      event.neighborhood,
      event.distance,
      event.source,
      (event.tags || []).join(' ')
    ].join(' ').toLowerCase();

    row.innerHTML = [
      '<div class="event-date">' + formatMonthDay(date) + '<span>' + formatWeekday(date) + '</span></div>',
      '<div class="event-info">',
      '<div class="event-badges">',
      '<span class="badge ' + escapeHtml(event.type) + '">' + labelForType(event.type) + '</span>',
      '<span class="badge status-' + escapeHtml(event.status) + '">' + labelForStatus(event.status) + '</span>',
      '</div>',
      '<h3>' + escapeHtml(event.title) + '</h3>',
      '<div class="event-meta">' + renderMeta(event) + '</div>',
      '<p>' + escapeHtml(event.note || '') + '</p>',
      '</div>',
      '<a href="' + escapeHtml(event.url || '#') + '" target="_blank" rel="noopener" class="btn btn-outline event-link">Details</a>'
    ].join('');

    eventList.appendChild(row);
  });
}

function renderSources(sources, sourceGrid) {
  if (!sourceGrid) return;
  sourceGrid.innerHTML = '';

  sources.sort(function (a, b) {
    return (a.priority || 99) - (b.priority || 99) || a.name.localeCompare(b.name);
  }).forEach(function (source) {
    var card = document.createElement('article');
    card.className = 'source-card';
    card.innerHTML = [
      '<div class="event-badges">',
      '<span class="badge ' + escapeHtml(source.type) + '">' + labelForType(source.type) + '</span>',
      '<span class="source-cadence">P' + escapeHtml(source.priority || '-') + '</span>',
      '<span class="source-cadence">' + escapeHtml(source.cadence) + '</span>',
      '</div>',
      '<h3>' + escapeHtml(source.name) + '</h3>',
      '<p class="source-role">' + escapeHtml(source.role || 'Source') + '</p>',
      '<p><strong>Coverage:</strong> ' + escapeHtml(source.coverage || source.note || '') + '</p>',
      '<p><strong>Pull method:</strong> ' + escapeHtml(source.method || 'Manual review') + '</p>',
      '<p><strong>Keep:</strong> ' + escapeHtml(source.include || 'Relevant Chicago-area listings') + '</p>',
      '<p><strong>Skip:</strong> ' + escapeHtml(source.exclude || 'Out-of-scope listings') + '</p>',
      '<a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener" class="btn btn-outline event-link">Check source</a>'
    ].join('');
    sourceGrid.appendChild(card);
  });
}

function renderRules(rules, trackerRules) {
  if (!rules || !trackerRules) return;
  var geo = rules.geography || {};
  trackerRules.innerHTML = [
    '<div>',
    '<h3>Coverage rules</h3>',
    '<p><strong>Center:</strong> ' + escapeHtml(geo.center || 'Lakeview, Chicago') + '</p>',
    '<p><strong>Window:</strong> ' + escapeHtml(rules.window || 'Next six months') + '</p>',
    '</div>',
    '<div>',
    '<h3>Include</h3>',
    '<ul>' + renderList(geo.include || []) + '</ul>',
    '</div>',
    '<div>',
    '<h3>Exclude</h3>',
    '<ul>' + renderList(geo.exclude || []) + '</ul>',
    '</div>',
    '<div>',
    '<h3>Workflow</h3>',
    '<ul>' + renderList(rules.workflow || []) + '</ul>',
    '</div>'
  ].join('');
}

function renderList(items) {
  return items.map(function (item) {
    return '<li>' + escapeHtml(item) + '</li>';
  }).join('');
}

function renderMeta(event) {
  return [event.neighborhood, event.location, event.distance, event.time, event.source]
    .filter(Boolean)
    .map(function (item) { return '<span>' + escapeHtml(item) + '</span>'; })
    .join('');
}

function parseEventDate(value) {
  if (!value) return null;
  var parts = value.split('-').map(Number);
  if (parts.length !== 3) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addMonths(date, months) {
  return new Date(date.getFullYear(), date.getMonth() + months, date.getDate());
}

function formatMonthDay(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
}

function formatWeekday(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function formatShortDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function labelForType(type) {
  return type === 'volunteer' ? 'Volunteer' : 'Race';
}

function labelForStatus(status) {
  if (status === 'verified') return 'Verified';
  if (status === 'needs-review') return 'Needs review';
  return 'Candidate';
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
