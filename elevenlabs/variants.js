/* Three variant B prototypes that run on the live elevenlabs.io pages.
   Independent concept. Runs only in your own browser; reload to go back to A.
   Open the page, open DevTools, paste this file, then:
     /text-to-speech            hero()     composer in the hero
     after generating a clip    signup()   sign-up that shows the clip
     /pricing                   pricing()  minutes and licence on each plan
   Selectors match the pages as they were on 26 December 2026. */
(() => {
  const visible = e => e.getBoundingClientRect().width > 0;
  const find = (sel, re) => [...document.querySelectorAll(sel)].find(e => visible(e) && re.test(e.innerText.trim()));
  const make = html => Object.assign(document.createElement('template'), { innerHTML: html }).content.firstElementChild;
  const track = (event, props = {}) => console.info('[experiment]', event, props);
  const until = async (get, ms = 8000) => {
    for (const end = Date.now() + ms; Date.now() < end; await new Promise(r => setTimeout(r, 60))) {
      const v = get();
      if (v) return v;
    }
    throw new Error('Element not found: the page may have changed');
  };

  const samples = {
    'Product ad': 'Fresh coffee, roasted this morning, on your table by Friday. Your first bag is on us.',
    'Audiobook': '[softly] The house had been empty for eleven years. So who had left the kettle on?',
    'Game character': '[laughs] You came all this way for the sword? It was never here, traveller.',
  };
  const css = `
    .vb-box{background:#fff;border-radius:20px;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 12px 32px -12px rgba(0,0,0,.18);padding:16px;max-width:760px;margin-top:28px}
    .vb-box textarea{display:block;width:100%;height:92px;border:0;outline:0;resize:none;background:none;font-family:inherit;font-size:18px;line-height:1.5;color:#000;padding:4px}
    .vb-box:focus-within{box-shadow:0 0 0 2px #000}
    .vb-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
    .vb-row button{height:44px;border-radius:99px;padding:0 14px;font-size:14px;background:#f5f3f1;color:#000;cursor:pointer}
    .vb-row button[aria-pressed=true]{box-shadow:inset 0 0 0 1.5px #000}
    .vb-row .vb-go{background:#000;color:#fff;margin-left:auto;padding:0 20px}
    .vb-note{font-size:13px;color:#777169;margin-top:12px}.vb-note a{color:#000;text-decoration:underline}
    @media(max-width:600px){.vb-row .vb-go{width:100%;margin:4px 0 0}.vb-row button{padding:0 11px;font-size:13px}.vb-box textarea{height:112px}}`;

  function hero() {
    const google = find('main a', /^Log in with Google$/);
    const row = google.parentElement, proof = row.nextElementSibling, cards = proof.nextElementSibling;
    const names = Object.keys(samples);
    document.head.append(make(`<style>${css}</style>`));
    const box = make(`<div class="tw-col-span-full -tw-ml-edge-bleed tw-pl-edge-inset">
      <form class="vb-box"><textarea id="vb-text" aria-label="Text to turn into speech" maxlength="1000"></textarea>
      <div class="vb-row">${names.map((n, i) => `<button type="button" aria-pressed="${!i}">${n}</button>`).join('')}
      <button class="vb-go" type="submit">Generate speech</button></div></form>
      <p class="vb-note">No account needed to listen. Already have one? <a href="${google.getAttribute('href')}">Log in with Google</a></p></div>`);
    const text = box.querySelector('textarea'), chips = [...box.querySelectorAll('[aria-pressed]')];
    text.value = samples[names[0]];
    text.addEventListener('input', () => track('hero_text_edited'), { once: true });
    chips.forEach(chip => chip.onclick = () => {
      chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
      text.value = samples[chip.textContent];
      track('hero_sample_selected', { sample: chip.textContent });
    });
    box.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      track('hero_generate_clicked', { chars: text.value.length, edited: !Object.values(samples).includes(text.value) });
      // Hands the text to the anonymous demo that already exists on the page.
      [...document.querySelectorAll('main button')].find(b => visible(b) &&
        (b.ariaLabel === 'Enter your text' || /Generate speech for narration/.test(b.innerText))).click();
      const field = await until(() => document.querySelector('[role=dialog] textarea'));
      field.focus();
      document.execCommand('selectAll');
      document.execCommand('insertText', false, text.value);
      (await until(() => [find('[role=dialog] button', /^Generate speech$/)].find(b => b && !b.disabled))).click();
    };
    row.after(box);
    row.style.display = proof.style.display = 'none';
    cards.style.marginTop = '32px';
    track('hero_exposed', { variant: 'B' });
  }

  async function signup() {
    const field = document.querySelector('[role=dialog] textarea'), dialog = field.closest('[role=dialog]');
    const length = (dialog.innerText.match(/\/\s*(\d+:\d\d)/) || [])[1];
    const voice = [...dialog.querySelectorAll('button')].find(b => /voice/i.test(b.ariaLabel || '')).innerText.trim().split(/\s/)[0];
    find('[role=dialog] a', /^Sign up( for free)?$/).click();
    const title = await until(() => find('[role=dialog] h2', /^Create an account$/));
    const sub = title.parentElement.querySelector('p');
    title.textContent = 'Keep this voiceover';
    sub.firstChild.textContent = 'Your free account opens with it ready to use. Have one? ';
    const bars = Array.from({ length: 48 }, (_, i) =>
      `<i style="flex:1;border-radius:3px;background:#000;height:${5 + Math.round(21 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6)))}px"></i>`).join('');
    const clip = make(`<div style="margin-top:20px;padding:14px 16px;border-radius:16px;background:#f5f3f1">
      <p style="margin:0 0 10px;font-size:14px;line-height:1.45;color:#000;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden"></p>
      <div style="display:flex;align-items:center;gap:3px;height:28px">${bars}</div>
      <p style="margin:8px 0 0;font-size:13px;color:#777169"></p></div>`);
    clip.firstElementChild.textContent = field.value.replace(/\[[^\]]*\]\s*/g, '');
    clip.lastElementChild.textContent = `${voice}, ${length}`;
    sub.after(clip);
    clip.nextElementSibling.style.marginTop = '20px';
    track('signup_exposed', { variant: 'B', clip: length });
  }

  function pricing() {
    // Minutes come from the "Minutes included" row of the page's own comparison table.
    const plans = {
      'Build for free': ['~10 min of speech a month', 'Personal use only'],
      'Choose Starter': ['~30 min of speech a month', 'Commercial use included'],
      'Choose Creator': ['~2 hours of speech a month', 'Commercial use included'],
      'Choose Pro': ['~10 hours of speech a month', 'Commercial use included'],
    };
    document.querySelectorAll('main a').forEach(a => {
      const plan = plans[a.innerText.trim()], slot = a.parentElement;
      if (!plan || !slot.classList.contains('tw-mb-12')) return;
      const line = make(`<p style="margin:14px 0 0;font-size:16px;line-height:1.4;font-weight:500;color:#000">${plan[0]}
        <span style="display:block;font-size:13px;font-weight:400;color:${/^Personal/.test(plan[1]) ? '#a33a1c' : '#777169'}">${plan[1]}</span></p>`);
      slot.append(line);
      slot.style.marginBottom = '20px';
    });
    track('pricing_exposed', { variant: 'B' });
  }

  Object.assign(window, { hero, signup, pricing });
})();
