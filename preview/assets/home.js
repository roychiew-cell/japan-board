/* Local calendar only. No storage, dependencies or requests. */
(() => {
  'use strict';
  const clock = document.getElementById('home-clock');
  const block = document.getElementById('home-date-block');
  if (!clock || !block) return;
  const parse = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
    const [year, month, day] = value.split('-').map(Number);
    const d = new Date(0);
    d.setUTCFullYear(year, month - 1, day);
    d.setUTCHours(0, 0, 0, 0);
    return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day ? d : null;
  };
  const local = new Date();
  const overrides = new URLSearchParams(location.search).getAll('date');
  const today = (overrides.length === 1 && parse(overrides[0])) ||
    parse(`${String(local.getFullYear()).padStart(4, '0')}-${String(local.getMonth() + 1).padStart(2, '0')}-${String(local.getDate()).padStart(2, '0')}`);
  const iso = today.toISOString().slice(0, 10);
  const gap = Math.round((parse('2026-12-15') - today) / 86400000);
  const before = document.getElementById('home-before');
  const daily = document.getElementById('home-today');
  document.querySelectorAll('[data-due]').forEach(item => {
    const christmas = item.dataset.due === '2026-11-30';
    const name = christmas ? 'Christmas meals' : 'Airport transfers';
    const date = christmas ? '30 Nov' : '9 Dec';
    item.textContent = iso > item.dataset.due
      ? `${name} · no booking recorded. The suggested booking date, ${date}, has passed; check arrangements.`
      : `${name} · not booked. Suggested booking date: ${date}.`;
  });
  const journeys = [...document.querySelectorAll('[data-journey]')];
  journeys.forEach(item => { item.hidden = item.dataset.journey < iso; });
  document.getElementById('home-full-travel').hidden = !journeys.some(item => item.hidden);
  document.querySelectorAll('[data-home-until]').forEach(item => { item.hidden = iso > item.dataset.homeUntil; });
  const optional = document.querySelector('.home-optional');
  optional.hidden = [...optional.querySelectorAll('[data-home-until]')].every(item => item.hidden);
  if (iso < '2026-12-15') {
    clock.textContent = gap === 1 ? 'We leave on Tue 15 Dec, tomorrow.' : `We leave on Tue 15 Dec, in ${gap} days.`;
  } else if (iso <= '2026-12-29') {
    clock.textContent = `Day ${1 - gap} of 15.`;
    const saved = document.querySelector(`template[data-home-day="${iso}"]`);
    if (saved) {
      daily.replaceChildren(saved.content.cloneNode(true));
      before.hidden = true;
      daily.hidden = false;
      const cover = document.querySelector('[data-home-cover]');
      cover.before(daily);
      // Orchestrator after S28: the "saved on" note travels with the Today block.
      const savedNote = document.querySelector('.home-saved');
      if (savedNote && daily.append) daily.append(savedNote);
    }
  } else {
    clock.hidden = true;
    block.hidden = true;
    document.querySelector('.home-intro > p').textContent = 'Our December itinerary.';
    for (const selector of ['.home-travel', '.home-optional', '.home-packing']) document.querySelector(selector).hidden = true;
  }
})();
