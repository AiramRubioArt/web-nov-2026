const typeFilters = document.querySelector('.work-jump');
const roleFilters = document.querySelector('.work-roles');
roleFilters.closest('details').open = window.matchMedia('(min-width: 781px)').matches;
const selected = new Set();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let filterAnimations = [];

function bindFilter(button, key, controls) {
  button.setAttribute('aria-controls', controls);
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    if (!selected.delete(key)) selected.add(key);
    button.setAttribute('aria-pressed', String(selected.has(key)));
    updateResults();
  });
}

const filterByRole = new Map();
for (const button of roleFilters.querySelectorAll('button[data-role-members]')) {
  const roles = button.dataset.roleMembers.split(' ');
  const key = 'role:' + roles[0];
  bindFilter(button, key, 'work');
  for (const role of roles) filterByRole.set(role, key);
}

const categories = [...typeFilters.querySelectorAll('a[href^="#"]')].map((link) => {
  const section = document.getElementById(link.hash.slice(1));
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = link.textContent;
  bindFilter(button, section.id, section.id);
  link.replaceWith(button);
  const cards = [...section.querySelectorAll('.card, .design-project')].map((element) => ({
    element,
    format: element.dataset.workFormat,
    roles: [...element.querySelectorAll('[data-work-role]')].map((label) => label.dataset.workRole),
  }));
  return { section, cards };
});

function updateResults() {
  filterAnimations.forEach((animation) => animation.cancel());
  filterAnimations = [];
  for (const { section, cards } of categories) {
    const showCategory = !selected.size || selected.has(section.id);
    for (const { element, format, roles } of cards) {
      element.hidden = !showCategory && !selected.has(format) && !roles.some((role) => selected.has(filterByRole.get(role)));
    }
    section.hidden = !showCategory && !cards.some(({ element }) => !element.hidden);
    if (!section.hidden && !reducedMotion.matches) {
      filterAnimations.push(section.animate(
        [{ opacity: 0.4, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 520, easing: 'ease-in-out' },
      ));
    }
  }
}
