// Trailer modal
const playBtn = document.getElementById('playTrailer');
const modal = document.getElementById('trailerModal');
const closeBtn = document.getElementById('closeModal');

// helper to close modal and cleanup injected media
function closeLightbox(){
  if(!modal) return;
  modal.setAttribute('aria-hidden','true');
  const frame = modal.querySelector('.video-frame');
  if(frame){ 
    // pause and remove video to ensure playback stops
    const video = frame.querySelector('video');
    if(video) {
      video.pause();
      video.currentTime = 0;
    }
    // remove iframe src to ensure playback stops (for other media types)
    const iframe = frame.querySelector('iframe');
    if(iframe) iframe.src = '';
    frame.innerHTML = '(Trailer iframe or video would go here)'; 
  }
  // restore scroll
  document.documentElement.style.scrollBehavior = 'auto';
  if(typeof savedScrollY === 'number') window.scrollTo(0, savedScrollY);
  document.documentElement.style.scrollBehavior = '';
  document.body.style.overflow = '';
  // restore focus to opener if present
  if(opener && opener.focus) opener.focus();
}

if(playBtn && modal){
  playBtn.addEventListener('click', ()=>{
    // remember opener and lock scroll
    opener = playBtn;
    savedScrollY = window.scrollY || window.pageYOffset;
    document.body.style.overflow = 'hidden';
    // inject trailer video for autoplay using local video file
    const frame = modal.querySelector('.video-frame');
    if(frame){
      frame.innerHTML = `<div class="modal-media-wrap"><video controls autoplay><source src="assets/P.I.GEON_trailer_v2.mp4" type="video/mp4">Your browser does not support the video tag.</video></div>`;
    }
    modal.setAttribute('aria-hidden','false');
    // focus management
    closeBtn && closeBtn.focus();
  });
}
if(closeBtn && modal){
  closeBtn.addEventListener('click', ()=>{
    closeLightbox();
  });
  // Clicking the overlay (outside modal-content) closes the lightbox
  modal.addEventListener('click', (e)=>{
    if(e.target === modal){
      closeLightbox();
    }
  });
  // prevent clicks inside the modal-content from bubbling to the overlay
  const modalContent = modal.querySelector('.modal-content');
  if(modalContent){
    modalContent.addEventListener('click', (e)=>{ e.stopPropagation(); });
  }
}

// Smooth scroll for header links
document.querySelectorAll('#primaryNav a').forEach(a=>{
  a.addEventListener('click', (e)=>{
    e.preventDefault();
    const href = a.getAttribute('href');
    const el = document.querySelector(href);
    if(el){
      el.scrollIntoView({behavior:'smooth', block:'start'});
    }
    // close mobile nav if open
    const nav = document.getElementById('primaryNav');
    if(nav && nav.classList.contains('open')){nav.classList.remove('open');document.getElementById('navToggle').setAttribute('aria-expanded','false')}
  })
});

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const primaryNav = document.getElementById('primaryNav');
if(navToggle && primaryNav){
  navToggle.addEventListener('click', ()=>{
    const open = primaryNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    // reflect visibility for assistive tech
    primaryNav.setAttribute('aria-hidden', open ? 'false' : 'true');
  });
  // close with escape key
  document.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape' && primaryNav.classList.contains('open')){
      primaryNav.classList.remove('open');navToggle.setAttribute('aria-expanded','false');
    }
  });
  // close when clicking outside
  document.addEventListener('click', (e)=>{
    if(primaryNav.classList.contains('open')){
      const target = e.target;
      if(!primaryNav.contains(target) && !navToggle.contains(target)){
        primaryNav.classList.remove('open');navToggle.setAttribute('aria-expanded','false');
        primaryNav.setAttribute('aria-hidden','true');
      }
    }
  });
}

// Build gallery items array from DOM
const galleryThumbs = Array.from(document.querySelectorAll('.gallery-grid .thumb'));
const galleryItems = galleryThumbs.map(t => ({
  type: t.getAttribute('data-type'),
  src: t.getAttribute('data-src'),
  caption: t.getAttribute('data-caption') || '',
  el: t
}));

// Lightbox state
let currentIndex = -1;

function showItem(index){
  if(index < 0 || index >= galleryItems.length) return;
  currentIndex = index;
  const item = galleryItems[index];
  const frame = modal.querySelector('.video-frame');
  const captionEl = modal.querySelector('.lightbox-caption');
  if(!frame) return;
  // lock scroll and remember opener
  opener = item.el;
  savedScrollY = window.scrollY || window.pageYOffset;
  document.body.style.overflow = 'hidden';
  // inject media
  if(item.type === 'video'){
    // Check if it's a local video file (mp4, webm, etc.) or external embed
    if(item.src.includes('.mp4') || item.src.includes('.webm') || item.src.includes('.ogg')){
      // Local video file - use HTML5 video element
      frame.innerHTML = `<div class="modal-media-wrap"><video controls autoplay><source src="${item.src}" type="video/mp4">Your browser does not support the video tag.</video></div>`;
    } else {
      // External embed (YouTube, etc.) - use iframe
      frame.innerHTML = `<div class="modal-media-wrap"><iframe src="${item.src}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
    }
  } else {
    frame.innerHTML = `<div class="modal-media-wrap"><img src="${item.src}" alt="${item.caption || 'Gallery image'}" /></div>`;
  }
  // update caption
  if(captionEl) captionEl.textContent = item.caption || '';
  modal.setAttribute('aria-hidden','false');
  closeBtn && closeBtn.focus();
}

// Lightweight focus trap: keep focus within modal while open
function trapFocusInModal(e){
  if(modal.getAttribute('aria-hidden') === 'false'){
    const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if(focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if(e.key === 'Tab'){
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  }
}

document.addEventListener('keydown', trapFocusInModal);

function showNext(){ showItem((currentIndex + 1) % galleryItems.length); }
function showPrev(){ showItem((currentIndex - 1 + galleryItems.length) % galleryItems.length); }

// wire thumbs
galleryThumbs.forEach((t, i)=>{
  t.addEventListener('click', ()=> showItem(i));
  t.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showItem(i); } });
});

// prev/next via keyboard when modal open
document.addEventListener('keydown', (e)=>{
  if(modal.getAttribute('aria-hidden') === 'false'){
    if(e.key === 'ArrowRight') showNext();
    if(e.key === 'ArrowLeft') showPrev();
  }
});

// add prev/next buttons inside modal if missing (create once)
if(modal){
  let ctrls = modal.querySelector('.lightbox-controls');
  if(!ctrls){
    ctrls = document.createElement('div'); ctrls.className = 'lightbox-controls';
    const prev = document.createElement('button'); prev.className = 'lightbox-btn'; prev.textContent = '← Prev'; prev.addEventListener('click', showPrev);
    const caption = document.createElement('div'); caption.className = 'lightbox-caption'; caption.setAttribute('aria-live','polite');
    const next = document.createElement('button'); next.className = 'lightbox-btn'; next.textContent = 'Next →'; next.addEventListener('click', showNext);
    ctrls.appendChild(prev); ctrls.appendChild(caption); ctrls.appendChild(next);
    modal.querySelector('.modal-content').appendChild(ctrls);
  }
}

// keyboard activation for thumbnails (Enter / Space)
document.querySelectorAll('.thumb').forEach(t=>{
  t.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); t.click(); }
  });
});

// ensure modal closes on Escape and cleans up content
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false'){
    closeLightbox();
  }
});

// track opener and scroll position
let opener = null;
let savedScrollY = null;
