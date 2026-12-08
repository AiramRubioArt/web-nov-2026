const filters = document.querySelector('.work-jump');
const categoryLinks = [...filters.querySelectorAll('a[href^="#"]')];
const selected = new Set();
const pending = document.querySelector('.unclassified');

const categories = categoryLinks.map((link) => {
  const section = document.getElementById(link.hash.slice(1));
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = link.textContent;
  button.setAttribute('aria-controls', section.id);
  button.setAttribute('aria-pressed', 'false');
  link.replaceWith(button);
  return { button, section };
});

const results = categories.map(({ section }) => section);
if (pending) results.push(pending);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let filterAnimations = [];

for (const { button, section } of categories) {
  button.addEventListener('click', () => {
    if (!selected.delete(section.id)) selected.add(section.id);

    for (const category of categories) {
      const active = selected.has(category.section.id);
      category.button.setAttribute('aria-pressed', String(active));
      category.section.hidden = selected.size > 0 && !active;
    }
    if (pending) pending.hidden = selected.size > 0;
    filterAnimations.forEach((animation) => animation.cancel());
    filterAnimations = [];
    if (!reducedMotion.matches) {
      filterAnimations = results.filter((result) => !result.hidden).map((result) =>
        result.animate(
          [{ opacity: 0.4, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 520, easing: 'ease-in-out' },
        ),
      );
    }
  });
}
