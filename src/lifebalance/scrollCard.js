/** Bring the newest rating card, and the button under it, into view. */
export function scrollLatestCard(selector) {
  window.requestAnimationFrame(() => {
    const cards = document.querySelectorAll(selector);
    const card = cards[cards.length - 1];
    if (!card) return;

    const header = document.querySelector('.life-balance-header');
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    const margin = 16;
    const button = document.querySelector('.page2-complete-btn');
    const cardRect = card.getBoundingClientRect();
    const buttonRect = button ? button.getBoundingClientRect() : null;
    const viewTop = Math.max(headerBottom, 0) + margin;
    const viewBottom = window.innerHeight - margin;
    const blockBottom = buttonRect ? buttonRect.bottom : cardRect.bottom;
    const blockHeight = blockBottom - cardRect.top;
    const available = viewBottom - viewTop;

    let delta = 0;
    if (blockHeight > available) {
      delta = cardRect.top - viewTop;
    } else if (cardRect.top < viewTop) {
      delta = cardRect.top - viewTop;
    } else if (blockBottom > viewBottom) {
      delta = blockBottom - viewBottom;
    }

    if (Math.abs(delta) > 2) {
      window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: 'smooth' });
    }
  });
}
