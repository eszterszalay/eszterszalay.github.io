// Scoped to the Wi-Fi page so existing project galleries keep their behavior.
const root = document.querySelector('[data-wifi-project]');

if (root) {
  const dialog = root.querySelector('dialog');
  const full = dialog.querySelector('.viewport img');
  const title = dialog.querySelector('.dialog-title');
  let lastFocus;
  let links = [];
  let activeLink = 0;

  root.querySelectorAll('.wifi-gallery').forEach((gallery) => {
    const slides = [...gallery.querySelector('.gallery-stage').children];
    const controls = gallery.querySelector('.controls');
    const count = gallery.querySelector('.count');
    let index = 0;

    const alignControls = () => {
      const board = slides[index].querySelector(
        '.comparison-grid, .speed-pair-plots, .chart-scroll, .table-scroll',
      );
      if (!board) return;
      controls.style.top = `${board.offsetTop}px`;
      controls.style.height = `${board.offsetHeight}px`;
    };

    const show = (next) => {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, position) => { slide.hidden = position !== index; });
      if (count) count.textContent = `${index + 1} / ${slides.length}`;
      alignControls();
    };

    gallery.querySelector('[data-prev]')?.addEventListener('click', () => show(index - 1));
    gallery.querySelector('[data-next]')?.addEventListener('click', () => show(index + 1));
    gallery.addEventListener('keydown', (event) => {
      if (event.target.closest('.zoom')) return;
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    });
    show(0);

    if (gallery.matches('.comparison, .paired-speed-gallery, .diagnostics-gallery')) {
      new ResizeObserver(alignControls).observe(gallery);
    }
  });

  const displayImage = (index) => {
    activeLink = (index + links.length) % links.length;
    const link = links[activeLink];
    full.src = link.href;
    full.alt = link.querySelector('img').alt;
    full.classList.remove('magnified');
    title.textContent = full.alt;
  };

  root.querySelectorAll('.zoom').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      lastFocus = link;
      const group = link.closest('.slide') || link.closest('figure');
      links = [...group.querySelectorAll('.zoom')];
      displayImage(links.indexOf(link));
      dialog.showModal();
      document.body.classList.add('wifi-modal-open');
    });
  });

  full.addEventListener('click', () => full.classList.toggle('magnified'));
  dialog.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    displayImage(activeLink + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.querySelector('[data-dialog-prev]').addEventListener('click', () => displayImage(activeLink - 1));
  dialog.querySelector('[data-dialog-next]').addEventListener('click', () => displayImage(activeLink + 1));
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    full.removeAttribute('src');
    full.classList.remove('magnified');
    document.body.classList.remove('wifi-modal-open');
    lastFocus?.focus({ preventScroll: true });
  });
}
