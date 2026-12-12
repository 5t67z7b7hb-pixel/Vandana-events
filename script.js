const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');
document.documentElement.classList.add('has-menu');

function closeMenu() {
  siteNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}

menuToggle.addEventListener('click', () => {
  const isOpen = siteNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

siteNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});

const showcase = document.querySelector('#showcase-img');
if (showcase) {
  const picker = document.querySelector('.thumbnails');
  const caption = document.querySelector('#showcase-caption');
  const buttons = [...picker.querySelectorAll('button')];
  picker.hidden = false;
  picker.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    showcase.src = button.dataset.image;
    showcase.alt = button.dataset.alt;
    caption.textContent = button.dataset.caption + ' · Décor concept';
    buttons.forEach((choice) => choice.setAttribute('aria-pressed', String(choice === button)));
  });

  const previousPages = new Map([
    ['#celebrations', 'services.html'],
    ['#gallery', 'gallery.html'],
    ['#planning', 'about.html'],
    ['#enquire', 'enquiry.html']
  ]);
  const destination = previousPages.get(location.hash);
  if (destination) location.replace(destination);
}

const viewer = document.querySelector('#image-viewer');
if (viewer) {
  const viewerImage = viewer.querySelector('img');
  const viewerCaption = viewer.querySelector('figcaption');
  const closeViewer = viewer.querySelector('.viewer-close');
  let galleryTrigger;

  document.querySelectorAll('.gallery-image').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
      event.preventDefault();
      galleryTrigger = link;
      viewerImage.src = link.href;
      viewerImage.alt = link.querySelector('img').alt;
      viewerCaption.textContent = link.closest('figure').querySelector('figcaption h2').textContent;
      viewer.showModal();
    });
  });

  closeViewer.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => galleryTrigger?.focus());
}

const eventForm = document.querySelector('#event-form');
if (eventForm) {
  const eventType = eventForm.elements.event;
  const nameField = eventForm.elements.name;
  const brief = document.querySelector('.brief');
  const briefText = document.querySelector('#brief-text');
  const formStatus = document.querySelector('#form-status');

  const shareBrief = document.querySelector("#share-brief");
  const chatUrl = shareBrief.href;
  const occasion = new URLSearchParams(location.search).get('occasion');
  if (occasion && Array.from(eventType.options).some((option) => option.value === occasion)) {
    eventType.value = occasion;
  }

  eventForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(eventForm);
    const name = fields.get('name').trim();
    if (!name) {
      nameField.setCustomValidity('Enter your name.');
      nameField.reportValidity();
      return;
    }

    const details = fields.get('details').trim();
    briefText.value = [
      'Event brief for Vandana Event Management',
      '',
      'Name: ' + name,
      'Occasion: ' + fields.get('event'),
      'Event date: ' + (fields.get('date') || 'To be decided'),
      'Guest count: ' + (fields.get('guests') || 'To be decided'),
      'Event ideas: ' + (details || 'To be discussed')
    ].join('\n');
    shareBrief.href = chatUrl + '?text=' + encodeURIComponent(briefText.value);
    brief.hidden = false;
    formStatus.textContent = 'Your event brief is ready to share, copy or download.';
    briefText.focus();
  });

  function clearBrief(event) {
    if (event.target === briefText) return;
    nameField.setCustomValidity('');
    if (!brief.hidden) {
      shareBrief.href = chatUrl;
      brief.hidden = true;
      briefText.value = '';
      formStatus.textContent = '';
    }
  }
  eventForm.addEventListener('input', clearBrief);
  eventForm.addEventListener('change', clearBrief);

  document.querySelector('#copy-brief').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(briefText.value);
      formStatus.textContent = 'Event brief copied.';
    } catch {
      briefText.focus();
      briefText.select();
      formStatus.textContent = 'The brief is selected. Use your device’s Copy command.';
    }
  });

  document.querySelector('#download-brief').addEventListener('click', () => {
    const file = new Blob([briefText.value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vandana-event-brief.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    formStatus.textContent = 'Event brief downloaded.';
  });

  eventForm.querySelector('button[type=submit]').disabled = false;
}

// Move the color stops through the lettering only while the hero is visible.
const silk = document.querySelector('#silk');
if (silk) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, frame;
  function tint(time) {
    const phase = time / 1700;
    silk.setAttribute('gradientTransform', 'translate(' + Math.sin(phase)*.45 + ' ' + Math.cos(phase)*.55 + ') rotate(' + Math.sin(phase*.6)*34 + ' .5 .5)');
    frame = requestAnimationFrame(tint);
  }
  function updateMotion() {
    cancelAnimationFrame(frame);
    if (visible && !motion.matches) frame = requestAnimationFrame(tint);
    else silk.removeAttribute('gradientTransform');
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateMotion();
  }).observe(silk.closest('svg'));
  motion.addEventListener('change', updateMotion);
}
