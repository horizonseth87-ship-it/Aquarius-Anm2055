const stats = { STR: 10, DEX: 40, CON: 16, INT: 20, WIS: 30, CHA: 25 };

const modifier = score => {
  const m = Math.floor((score - 10) / 2);
  return m >= 0 ? `+${m}` : `${m}`;
};

const statsEl = document.getElementById('stats');
for (const [name, score] of Object.entries(stats)) {
  statsEl.insertAdjacentHTML('beforeend', `
    <div class="stat">
      <b>${name}</b>
      <span>${score}</span>
      <small>(${modifier(score)})</small>
    </div>`);
}


const pages = document.querySelectorAll('.page');
const indicator = document.getElementById('indicator');
let current = 0;

function show(i) {
  current = (i + pages.length) % pages.length;
  pages.forEach((p, idx) => p.classList.toggle('active', idx === current));
  indicator.textContent = `${current + 1} / ${pages.length}`;
}

document.getElementById('next').addEventListener('click', () => show(current + 1));
document.getElementById('prev').addEventListener('click', () => show(current - 1));
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') show(current + 1);
  if (e.key === 'ArrowLeft') show(current - 1);
});

document.querySelectorAll('.star-row').forEach(row => {
  const count = Number(row.dataset.count) || 8;
  row.innerHTML = '<svg viewBox="0 0 100 100"><use href="#star4"/></svg>'.repeat(count);
});