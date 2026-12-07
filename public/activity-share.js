'use strict';

(() => {
  const invitations = new Map([
    ['chart', ['/observatory/', 'I just made my free 3D birth chart on Inner Orbit. Make yours too!']],
    ['alchemy', ['/alchemy', 'I’m transmuting my darkness into wonder at Inner Orbit. Come see what you’ll become!']],
    ['tarot', ['/tarot', 'I explored the Tarot Chamber on Inner Orbit. Draw a spread of your own.']],
    ['library', ['/library', 'I’m reading in the Celestial Library on Inner Orbit. Come join me!']],
    ['numerology', ['/#numerology', 'I explored the patterns in my numbers on Inner Orbit. Come discover yours!']],
    ['journey', ['/#journey', 'I lit a new star on my Inner Orbit journey. Come take your first step!']],
    ['cycles', ['/#cycles', 'I explored the moving sky in Inner Orbit’s Celestial Clock. Come see what’s in motion!']],
    ['starforge', ['/#starforge', 'I made my own celestial form in Inner Orbit’s Starforge. Come shape yours!']],
    ['resonance', ['/#resonance', 'I explored what resonates with me on Inner Orbit. Come find what moves you!']],
    ['connections', ['/#connections', 'I explored the Constellation Bridge on Inner Orbit. Come see how our skies connect!']],
    ['blueprint', ['/#blueprint', 'I reflected on my Blueprint on Inner Orbit. Come explore one of your own patterns!']],
    ['sanctum', ['/#sanctum', 'I spent time exploring the Sanctum on Inner Orbit. Come see which tradition draws you in!']],
    ['centers', ['/#centers', 'I explored the Seven Centers on Inner Orbit. Come find a reflection for your day!']],
    ['unity', ['/#unity', 'I compared two traditions in Threads of Unity on Inner Orbit. Come explore a different perspective!']],
  ]);
  const chartImage = '/assets/inner-orbit-chart-invitation.png';
  const seen = new Set();
  let panel;

  function createPanel() {
    const dialog = document.createElement('dialog');
    dialog.className = 'orbit-share-dialog';
    dialog.setAttribute('aria-labelledby', 'orbit-share-title');
    dialog.innerHTML = `
      <h2 id="orbit-share-title">Invite someone into Inner Orbit</h2>
      <figure class="orbit-share-card" data-chart-card hidden>
        <img width="960" height="600" alt="Illustrated Inner Orbit invitation: I just made my free 3D birth chart">
        <figcaption><a href="${chartImage}" download="inner-orbit-birth-chart-invitation.png">Save image</a></figcaption>
      </figure>
      <label for="orbit-share-caption">Your caption</label>
      <textarea id="orbit-share-caption" rows="3" maxlength="500"></textarea>
      <label for="orbit-share-link">Activity link</label>
      <input id="orbit-share-link" type="url" readonly>
      <div class="orbit-share-actions">
        <button type="button" data-share-toggle aria-expanded="false" aria-controls="orbit-share-targets">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 15V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2"/>
          </svg>
          Share
        </button>
        <button type="button" data-share-copy>Copy caption and link</button>
        <form method="dialog"><button autofocus>Keep exploring</button></form>
      </div>
      <section id="orbit-share-targets" aria-labelledby="orbit-share-targets-title" hidden>
        <h3 id="orbit-share-targets-title">Share to</h3>
        <p data-share-local hidden>This preview link only works on this computer.</p>
        <div class="orbit-share-options">
          <a data-share-facebook target="_blank" rel="noopener noreferrer">Facebook <small>Share link</small></a>
          <button type="button" data-share-paste="Instagram">Instagram <small>Copy to paste</small></button>
          <button type="button" data-share-paste="Snapchat">Snapchat <small>Copy to paste</small></button>
          <a data-share-sms>Text message <small>SMS</small></a>
          <a data-share-email>Email</a>
          <button type="button" data-share-native>More apps <small>Device share menu</small></button>
        </div>
      </section>
      <p class="orbit-share-status" role="status"></p>`;
    const caption = dialog.querySelector('textarea');
    const link = dialog.querySelector('input');
    const status = dialog.querySelector('[role=status]');
    const toggle = dialog.querySelector('[data-share-toggle]');
    const targets = dialog.querySelector('#orbit-share-targets');
    const nativeShare = dialog.querySelector('[data-share-native]');
    const card = dialog.querySelector('[data-chart-card]');
    const image = card.querySelector('img');
    let chartFile;
    let pendingCard;
    function setChartCard(show) {
      card.hidden = !show;
      if (!show) return;
      image.src = chartImage;
      if (!pendingCard && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
        // Prepare the generic file before a share gesture to keep native activation.
        pendingCard = fetch(chartImage).then(response => {
          if (!response.ok) throw new Error('Image unavailable');
          return response.blob();
        }).then(blob => {
          chartFile = new File([blob], 'inner-orbit-birth-chart-invitation.png', { type: 'image/png' });
        }).catch(() => { pendingCard = null; });
      }
    }
    const facebook = dialog.querySelector('[data-share-facebook]');
    const sms = dialog.querySelector('[data-share-sms]');
    const email = dialog.querySelector('[data-share-email]');
    const isLocal = /^(localhost|127(?:\.\d{1,3}){3}|\[::1\])$/.test(location.hostname);
    const message = (separator = '\n') => [caption.value.trim(), link.value].filter(Boolean).join(separator);

    function setExpanded(expanded) {
      targets.hidden = !expanded;
      toggle.setAttribute('aria-expanded', String(expanded));
      if (expanded) targets.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }

    function updateLinks() {
      const shareUrl = new URL('https://www.facebook.com/sharer/sharer.php');
      shareUrl.searchParams.set('u', link.value);
      facebook.href = shareUrl.href;
      sms.href = `sms:?body=${encodeURIComponent(message())}`;
      const emailBody = message('\r\n').replace(/\r?\n/g, '\r\n');
      email.href = `mailto:?subject=Join%20me%20on%20Inner%20Orbit&body=${encodeURIComponent(emailBody)}`;
    }

    async function copyInvitation(app) {
      try {
        await navigator.clipboard.writeText(message());
        status.textContent = app
          ? `Copied. Open ${app} and paste the invitation into a message.`
          : 'Caption and link copied.';
      } catch {
        link.select();
        status.textContent = 'Clipboard access is unavailable. Copy the selected link and caption manually.';
      }
    }

    dialog.querySelector('[data-share-local]').hidden = !isLocal;
    toggle.addEventListener('click', () => setExpanded(targets.hidden));
    caption.addEventListener('input', updateLinks);
    dialog.querySelector('[data-share-copy]').addEventListener('click', () => copyInvitation());
    dialog.querySelectorAll('[data-share-paste]').forEach(button => {
      button.addEventListener('click', () => copyInvitation(button.dataset.sharePaste));
    });
    facebook.addEventListener('click', event => {
      if (!isLocal) return;
      event.preventDefault();
      status.textContent = 'Facebook needs a public link. Share from the published site.';
    });
    nativeShare.hidden = typeof navigator.share !== 'function';
    nativeShare.addEventListener('click', async () => {
      try {
        const payload = { text: caption.value.trim(), url: link.value };
        if (!card.hidden && chartFile && navigator.canShare?.({ files: [chartFile] })) {
          payload.files = [chartFile];
        }
        await navigator.share(payload);
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = 'The device share menu is unavailable. Choose a destination here or copy the invitation.';
      }
    });
    document.body.append(dialog);
    return { dialog, caption, link, status, updateLinks, setExpanded, setChartCard };
  }

  window.addEventListener('inner-orbit-activity', ({ detail }) => {
    const { activity, bookId, bookTitle } = detail ?? {};
    if (!invitations.has(activity) || !document.body || document.querySelector('dialog[open]')) return;
    const [path, defaultCaption] = invitations.get(activity);
    // The milestone invites someone to the public chart tool, never a saved
    // chart. Do not copy the current location's query string or fragment.
    const base = activity === 'chart' && location.hostname === 'inner-orbit-source-review.eternity-ai-8474.chatgpt.site'
      ? 'https://inner-orbit-source-review.eternity-ai-8474.chatgpt.site' : location.origin;
    const url = new URL(path, base);
    const hasBook = activity === 'library' && typeof bookId === 'string' && /^[a-z0-9-]{1,100}$/i.test(bookId);
    const key = hasBook ? `library:${bookId}` : activity;
    const storageKey = `inner-orbit-share-prompt-v1:${key}`;
    if (seen.has(key)) return;
    try { if (localStorage.getItem(storageKey)) return; } catch {}

    panel ??= createPanel();
    if (hasBook) url.searchParams.set('book', bookId);
    panel.caption.value = hasBook && typeof bookTitle === 'string'
      ? `I’m reading ${bookTitle.slice(0, 160)}. Come join me in the Celestial Library on Inner Orbit!`
      : defaultCaption;
    panel.link.value = url.href;
    panel.status.textContent = '';
    panel.setChartCard(activity === 'chart');
    panel.updateLinks();
    panel.setExpanded(false);
    panel.dialog.showModal();
    seen.add(key);
    try { localStorage.setItem(storageKey, '1'); } catch {}
  });
})();
