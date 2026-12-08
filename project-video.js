for (const preview of document.querySelectorAll('.video-preview')) {
  preview.addEventListener('click', () => {
    if (window.location.protocol === 'file:' && preview.dataset.videoId) {
      window.alert('Open the portfolio over HTTP or HTTPS to play this YouTube video here.');
      return;
    }

    const player = document.createElement('iframe');
    player.id = preview.id;
    player.title = preview.getAttribute('aria-label');
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.src = preview.dataset.embedSrc ||
      `https://www.youtube-nocookie.com/embed/${preview.dataset.videoId}?autoplay=1`;
    preview.replaceWith(player);
    player.focus({ preventScroll: true });
  });
}
