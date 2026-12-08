const thumbnails = document.querySelectorAll('.detail .project-cover, .project-stills img, .detail .gallery img');

if (thumbnails.length) {
  const viewer = document.createElement('dialog');
  viewer.className = 'image-viewer';
  viewer.setAttribute('aria-label', 'Photo viewer');
  viewer.innerHTML = `
    <div class="image-viewer-content">
      <button class="image-viewer-close" type="button" aria-label="Close photo" autofocus><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7l10 10M17 7 7 17"/></svg></button>
      <button class="image-viewer-previous" type="button" aria-label="Previous photo"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
      <img alt="">
      <button class="image-viewer-next" type="button" aria-label="Next photo"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
    </div>`;
  document.body.append(viewer);

  const fullImage = viewer.querySelector('img');
  const previous = viewer.querySelector('.image-viewer-previous');
  const next = viewer.querySelector('.image-viewer-next');
  const groups = new Map();
  let activeGroup;
  let activeIndex;
  let opener;

  function showPhoto(offset = 0) {
    activeIndex = (activeIndex + offset + activeGroup.length) % activeGroup.length;
    const { thumbnail, source } = activeGroup[activeIndex];
    fullImage.alt = thumbnail.alt;
    fullImage.src = source;
  }

  for (const thumbnail of thumbnails) {
    const group = thumbnail.closest('.detail, .project-stills');
    if (!groups.has(group)) groups.set(group, []);
    const photos = groups.get(group);
    const link = thumbnail.closest('a[href]');
    const trigger = link || thumbnail;
    const index = photos.length;
    photos.push({ thumbnail, source: link?.href || thumbnail.src });
    trigger.classList.add('image-viewer-trigger');

    if (!link) {
      trigger.tabIndex = 0;
      trigger.setAttribute('role', 'button');
      trigger.setAttribute('aria-label', thumbnail.alt || 'Open photo');
      trigger.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          trigger.click();
        }
      });
    }

    trigger.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      activeGroup = photos;
      activeIndex = index;
      opener = trigger;
      previous.hidden = next.hidden = photos.length < 2;
      showPhoto();
      viewer.showModal();
    });
  }

  previous.addEventListener('click', () => showPhoto(-1));
  next.addEventListener('click', () => showPhoto(1));
  viewer.querySelector('.image-viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  viewer.addEventListener('close', () => opener.focus({ preventScroll: true }));
}
