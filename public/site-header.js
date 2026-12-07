if (document.body?.classList.contains('io-chart-page') && window.self !== window.top) {
  document.body.classList.add('io-embedded');
}
// The hash-based site, native pages and standalone previews share this navigation.
if (!customElements.get('io-site-header')) {
  customElements.define('io-site-header', class extends HTMLElement {
    connectedCallback() {
      // The parser can connect an element before its navigation links exist.
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.isConnected && this.bindNavigation(), { once: true });
      } else {
        queueMicrotask(() => this.isConnected && this.bindNavigation());
      }
    }
    bindNavigation() {
      this.listeners?.abort();
      this.listeners = new AbortController();
      const options = { signal: this.listeners.signal };
      const menu = this.querySelector('#universe-menu');
      if (!menu) return;
      const routes = {
        '#connections': ['/relationships', '/profile-settings', '/preview/io-commons-forum.html'],
        '#starforge': ['/#threshold', '/preview/io-002-033-collectible-avatar-picker.html'],
        '#journey': ['/#blueprint', '/preview/io-milestone-share-cards.html'],
      };
      const update = () => {
        const page = location.pathname.replace(/\/$/, '') || '/';
        this.querySelector('[data-related-destinations]')?.remove();
        const related = page === '/' && routes[location.hash];
        if (related) {
          const local = document.createElement('nav');
          local.className = 'io-section-nav';
          local.dataset.relatedDestinations = '';
          local.setAttribute('aria-label', 'Related destinations');
          const links = Array.from(menu.querySelectorAll('a'));
          for (const target of related) {
            const source = links.find(link => link.href === new URL(target, location.origin).href);
            if (!source || source.closest('[hidden]')) continue;
            const link = source.cloneNode(true);
            if (source.closest('[data-review-links]')) link.textContent += ' preview';
            local.append(link);
          }
          if (local.childElementCount) this.append(local);
        }
        const hash = location.hash || '#discover';
        const chartJournal = page === '/observatory' && new URLSearchParams(location.search).get('journal') === '1';
        for (const link of this.querySelectorAll('.io-primary a, #universe-menu a')) {
          const target = new URL(link.href);
          const inPrimary = Boolean(link.closest('.io-primary'));
          const targetPath = target.pathname.replace(/\/$/, '') || '/';
          const samePath = page === targetPath || page.startsWith(targetPath + '/');
          const current = target.hash
            ? (page === '/' && hash === target.hash) || (chartJournal && target.hash === '#soul-journal')
            : samePath && (inPrimary && !target.search || location.search === target.search);
          if (current) link.setAttribute('aria-current', 'page');
          else link.removeAttribute('aria-current');
        }
      };
      this.addEventListener('click', event => {
        if (event.target.closest('a')) menu.hidePopover?.();
      }, options);
      window.addEventListener('hashchange', update, options);
      update();
      // Only the combined local server serves the review pages.
      if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
        fetch('/review/', { method: 'HEAD', signal: options.signal }).then(response => {
          if (response.headers.get('X-Inner-Orbit-Review') === 'local') {
            this.querySelector('[data-review-links]').hidden = false;
            update();
          }
        }).catch(() => {});
      }
    }
    disconnectedCallback() { this.listeners?.abort(); }
  });
}
