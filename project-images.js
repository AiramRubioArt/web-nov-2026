const thumbnails = document.querySelectorAll('.detail .project-cover, .project-stills img, .detail .gallery img');

if (thumbnails.length) {
  const viewer = document.createElement('dialog');
  viewer.className = 'image-viewer';
  viewer.setAttribute('aria-label', 'Photo viewer');
  viewer.innerHTML = `
    <div class="image-viewer-content">
      <button class="image-viewer-close" type="button" aria-label="Close photo" autofocus><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7l10 10M17 7 7 17"/></svg></button>
      <button class="image-viewer-previous" type="button" aria-label="Previous photo"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
      <div class="image-viewer-zoom" role="group" aria-label="Zoom controls">
        <button type="button" class="image-viewer-zoom-in" aria-label="Zoom in"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.25"/><path d="m15 15 4.5 4.5 M7.75 10.5h5.5m-2.75-2.75v5.5"/></svg></button>
        <button type="button" class="image-viewer-zoom-out" aria-label="Zoom out"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.25"/><path d="m15 15 4.5 4.5 M7.75 10.5h5.5"/></svg></button>
        <button type="button" class="image-viewer-zoom-reset" aria-label="Original view"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.25"/><path d="m15 15 4.5 4.5 M8.25 8.25v4.5h4.5v-4.5z"/></svg></button>
      </div>
      <div class="image-viewer-viewport" tabindex="0" role="region" aria-label="Image preview">
        <div class="image-viewer-stage"><img alt="" draggable="false"></div>
      </div>
      <button class="image-viewer-next" type="button" aria-label="Next photo"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
    </div>`;
  document.body.append(viewer);

  const fullImage = viewer.querySelector('img');
  const viewport = viewer.querySelector('.image-viewer-viewport');
  const zoomIn = viewer.querySelector('.image-viewer-zoom-in');
  const zoomOut = viewer.querySelector('.image-viewer-zoom-out');
  const zoomReset = viewer.querySelector('.image-viewer-zoom-reset');
  const zoomLevels = [1, 1.25, 1.5, 2, 2.5, 3];
  let zoomIndex = 0;
  const previous = viewer.querySelector('.image-viewer-previous');
  const next = viewer.querySelector('.image-viewer-next');
  const groups = new Map();
  let activeGroup;
  let activeIndex;
  let opener;

  function setZoom(index) {
    const width = viewport.scrollWidth;
    const height = viewport.scrollHeight;
    const centerX = width ? (viewport.scrollLeft + viewport.clientWidth / 2) / width : 0.5;
    const centerY = height ? (viewport.scrollTop + viewport.clientHeight / 2) / height : 0.5;
    zoomIndex = Math.max(0, Math.min(index, zoomLevels.length - 1));
    viewport.style.setProperty('--viewer-zoom', zoomLevels[zoomIndex]);
    viewport.classList.toggle('is-zoomed', zoomIndex > 0);
    viewport.scrollLeft = zoomIndex ? centerX * viewport.scrollWidth - viewport.clientWidth / 2 : 0;
    viewport.scrollTop = zoomIndex ? centerY * viewport.scrollHeight - viewport.clientHeight / 2 : 0;
    zoomIn.disabled = zoomIndex === zoomLevels.length - 1;
    zoomOut.disabled = zoomReset.disabled = zoomIndex === 0;
  }

  function showPhoto(offset = 0) {
    setZoom(0);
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

  let drag;
  viewport.addEventListener('pointerdown', (event) => {
    if (!zoomIndex || event.pointerType !== 'mouse' || event.button !== 0) return;
    event.preventDefault();
    viewport.focus({ preventScroll: true });
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
    };
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    viewport.scrollLeft = drag.left + drag.x - event.clientX;
    viewport.scrollTop = drag.top + drag.y - event.clientY;
  });
  viewport.addEventListener('lostpointercapture', (event) => {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    viewport.classList.remove('is-dragging');
  });

  zoomIn.addEventListener('click', () => setZoom(zoomIndex + 1));
  zoomOut.addEventListener('click', () => setZoom(zoomIndex - 1));
  zoomReset.addEventListener('click', () => setZoom(0));
  previous.addEventListener('click', () => showPhoto(-1));
  next.addEventListener('click', () => showPhoto(1));
  viewer.querySelector('.image-viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', (event) => {
    if (!zoomIndex && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      showPhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  viewer.addEventListener('close', () => opener.focus({ preventScroll: true }));
}
