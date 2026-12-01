// Smooth in-page navigation
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
    const target=document.querySelector(a.getAttribute('href'));
    if(target){
      e.preventDefault();
      target.scrollIntoView({behavior:'smooth',block:'start'});
    }
  });
});

// Fullscreen portfolio image viewer.
// Opening a design adds a same-URL history entry, so the browser Back button closes the image
// and leaves the visitor at the exact same scroll position.
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const backButton = document.querySelector('.lightbox-back');
const closeButton = document.querySelector('.lightbox-close');
const cards = Array.from(document.querySelectorAll('.lightbox-trigger'));
const galleryPosition = document.querySelector('.collection-viewer-position');
const galleryButtons = Array.from(document.querySelectorAll('[data-lightbox-step]'));
let lightboxOpen = false;
let activeCard = 0;
let returnFocus;

function displayArtwork(index){
  activeCard = index;
  const card = cards[index];
  const artwork = card.querySelector('img');
  lightboxImage.src = card.dataset.src || artwork.src;
  lightboxImage.alt = artwork?.alt || 'Portfolio artwork';
  if(galleryPosition) galleryPosition.textContent = `${index + 1} / ${cards.length}`;
}

function moveArtwork(step){
  const index = (activeCard + step + cards.length) % cards.length;
  displayArtwork(index);
  history.replaceState({portfolioLightbox:true, artwork:index}, '', window.location.href);
}

function openLightbox(index, pushHistory = true){
  returnFocus = cards[index];
  displayArtwork(index);
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden','false');
  document.body.classList.add('lightbox-open');
  lightboxOpen = true;

  // same URL = Back closes the preview without navigating away or changing scroll position
  if(pushHistory) history.pushState({portfolioLightbox:true, artwork:index}, '', window.location.href);
  closeButton.focus({preventScroll:true});
}

function closeLightboxDirect(){
  if(!lightboxOpen) return;
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden','true');
  document.body.classList.remove('lightbox-open');
  lightboxImage.removeAttribute('src');
  lightboxOpen = false;
  returnFocus?.focus({preventScroll:true});
}

cards.forEach((card, index)=>{
  card.addEventListener('click',()=>openLightbox(index));
});

galleryButtons.forEach(button=>{
  button.addEventListener('click',()=>moveArtwork(Number(button.dataset.lightboxStep)));
});

function requestClose(){
  if(!lightboxOpen) return;
  if(history.state && history.state.portfolioLightbox){
    history.back();
  }else{
    closeLightboxDirect();
  }
}

backButton.addEventListener('click', requestClose);
closeButton.addEventListener('click', requestClose);

lightbox.addEventListener('click', e=>{
  if(e.target === lightbox || e.target.classList.contains('lightbox-stage')){
    requestClose();
  }
});

document.addEventListener('keydown', e=>{
  if(!lightboxOpen) return;
  if(e.key === 'Escape') requestClose();
  if(!galleryPosition) return;

  if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){
    e.preventDefault();
    moveArtwork(e.key === 'ArrowRight' ? 1 : -1);
  }
  if(e.key === 'Tab'){
    const first = backButton;
    const last = galleryButtons.at(-1);
    if(e.shiftKey && document.activeElement === first){
      e.preventDefault();
      last.focus();
    }else if(!e.shiftKey && document.activeElement === last){
      e.preventDefault();
      first.focus();
    }
  }
});

window.addEventListener('popstate', e=>{
  if(e.state?.portfolioLightbox && cards[e.state.artwork]){
    openLightbox(e.state.artwork, false);
  }else{
    closeLightboxDirect();
  }
});

if(history.state?.portfolioLightbox && cards[history.state.artwork]){
  openLightbox(history.state.artwork, false);
}
