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

// ---- Corrupted text----
const glyphs = '█▓▒░#@$%&?!<>/\\Æ0æÿ';

document.querySelectorAll('.corrupt').forEach(el => {
  const original = el.dataset.text;   // the clean text

  setInterval(() => {
    el.textContent = [...original]
      .map(ch => {
        if (ch === ' ') return ch;
        return Math.random() < 0.10
          ? glyphs[Math.floor(Math.random() * glyphs.length)]
          : ch;
      })
      .join('');
  }, 120);
});

// ---- Redacted text: clicking flashes "ACCESS DENIED" ----
document.querySelectorAll('.redacted').forEach(el => {
  el.addEventListener('click', () => {
    el.classList.add('denied');
    setTimeout(() => el.classList.remove('denied'), 800);
  });
});

const pages = document.querySelectorAll('.page');
const indicators = document.getElementById('indicators');
let current = 0;

function goTo(i) {
  current = Math.max(0, Math.min(i, pages.length - 1));
  pages[current].scrollIntoView({ behavior: 'smooth', block: 'center' });

}

document.getElementById('prev').addEventListener('click', () => goTo(current - 1));
document.getElementById('next').addEventListener('click', () => goTo(current + 1));
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') goTo(current + 1);
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') goTo(current - 1);
});


const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      current = [...pages].indexOf(entry.target);
      indicators.textContent = `${current + 1} / ${pages.length}`;
    }
  });
}, { threshold: 0.6 });

pages.forEach(page => observer.observe(page));

document.querySelectorAll('.star-row').forEach(row => {
  const count = Number(row.dataset.count) || 8;
  row.innerHTML = '<svg viewBox="0 0 100 100"><use href="#star4"/></svg>'.repeat(count);
});

// ================= Commission form =================
const commForm   = document.getElementById('commission-form');
const artSelect  = document.getElementById('artType');
const commError  = document.getElementById('comm-error');
const commResult = document.getElementById('comm-result');

const typeFields = {
  headshot: document.getElementById('fields-headshot'),
  fullbody: document.getElementById('fields-fullbody'),
  sheet:    document.getElementById('fields-sheet'),
};

function showCommError(text) {
  commError.textContent = text;
  commError.style.display = 'block';
}

// --- Show only the fieldset for the chosen art type ---
artSelect.addEventListener('change', () => {
  Object.values(typeFields).forEach(fs => fs.hidden = true);   // hide all
  const chosen = typeFields[artSelect.value];                  // look up the match
  if (chosen) chosen.hidden = false;                           // show it
});

// --- Handle submission ---
commForm.addEventListener('submit', event => {
  event.preventDefault();                  // stop the page reloading
  commError.style.display = 'none';
  commResult.style.display = 'none';

  // Read shared values
  const clientName    = document.getElementById('clientName').value.trim();    
  const clientEmail   = document.getElementById('clientEmail').value.trim();   
  const artType       = artSelect.value;                                     
  const charCount     = parseInt(document.getElementById('charCount').value, 10); 
  const description   = document.getElementById('description').value.trim();  
  const commercialUse = document.getElementById('commercialUse').checked;      
  const rushRequest   = document.getElementById('rushRequest').checked;      

  // Validation: stop at the first problem
  if (clientName === '')              return showCommError('Please enter your name.');
  if (!clientEmail.includes('@'))     return showCommError('Please enter a valid email address.');
  if (artType === '')                 return showCommError('Please choose what type of art you need.');
  if (isNaN(charCount) || charCount < 1) return showCommError('Please enter at least 1 character.');
  if (description.length < 20)        return showCommError('Please describe your character in a bit more detail (20+ characters).');

  // Price: one value (artType)
  let basePrice = 0;
  switch (artType) {
    case 'headshot': basePrice = 2500; break;
    case 'fullbody': basePrice = 5500; break;
    case 'sheet':    basePrice = 9500; break;
    default:         basePrice = 0;
  }

  // Extra detail depends on the type
  let extra = '';
  if (artType === 'headshot') {
    extra = `Expression: ${document.getElementById('expression').value}.`;
  } else if (artType === 'fullbody') {
    const pose = document.getElementById('pose').value.trim() || 'open to suggestions';
    const bg = document.getElementById('wantsBackground').checked;
    extra = `Pose: ${pose}. ${bg ? 'Background included.' : 'No background.'}`;
  } else if (artType === 'sheet') {
    const views = parseInt(document.getElementById('viewCount').value, 10);
    if (isNaN(views) || views < 1) return showCommError('Please enter how many views you want (at least 1).');
    extra = `${views} view(s) requested.`;
  }

  // Total
  let total = basePrice * charCount;
  if (rushRequest)   total *= 1.35;  // 35% extra for rush
  if (commercialUse) total *= 2;      // double for commercial licence :)
  total = Math.round(total);

 
  let message =
    `Thanks, ${clientName}! Your request has been noted.\n` +
    `${charCount} × ${artType} — ${extra}\n` +
    `Estimated price: KES ${total.toLocaleString()}.`;
  if (rushRequest)   message += '\nMarked as RUSH.';
  if (commercialUse) message += '\nCommercial licence included in the estimate.';
  message += `\nI'll reply to ${clientEmail} to confirm details.`;

  commResult.textContent = message;
  commResult.style.display = 'block';
});