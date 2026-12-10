const filterChips = document.querySelectorAll('.filter-chip');
const galleryCards = document.querySelectorAll('.gallery-card');
const modal = document.getElementById('galleryModal');
const modalImage = document.getElementById('modalImage');
const modalClose = document.getElementById('modalClose');
const modalPrevious = document.getElementById('modalPrevious');
const modalNext = document.getElementById('modalNext');
const modalRequestButton = document.getElementById('modalRequestButton');
const faceTreatmentButton = document.querySelector('.face-treatment-button');
const faceTreatmentModal = document.getElementById('faceTreatmentModal');
const faceTreatmentModalClose = document.querySelector('.face-treatment-modal-close');
const serviceDetailModal = document.getElementById('serviceDetailModal');
const serviceDetailModalClose = document.querySelector('.service-detail-modal-close');
const serviceDetailImage = document.getElementById('serviceDetailImage');
const serviceDetailTitle = document.getElementById('serviceDetailTitle');
const serviceDetailDescription = document.getElementById('serviceDetailDescription');
const serviceDetailBooking = document.getElementById('serviceDetailBooking');
let faceTreatmentReturnFocus = null;
let galleryReturnFocus = null;
let galleryActiveCard = null;
let serviceDetailReturnFocus = null;

function restoreModalFocus(modal, returnFocus) {
  if (returnFocus instanceof HTMLElement && returnFocus !== document.body && returnFocus.isConnected) {
    returnFocus.focus();
  }

  if (modal.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

function closeFaceTreatmentModal() {
  if (!faceTreatmentModal) {
    return;
  }

  restoreModalFocus(faceTreatmentModal, faceTreatmentReturnFocus);
  faceTreatmentModal.classList.remove('open');
  faceTreatmentModal.setAttribute('aria-hidden', 'true');
  faceTreatmentReturnFocus = null;
}

if (faceTreatmentButton && faceTreatmentModal) {
  faceTreatmentButton.addEventListener('click', () => {
    faceTreatmentReturnFocus = document.activeElement;
    faceTreatmentModal.classList.add('open');
    faceTreatmentModal.setAttribute('aria-hidden', 'false');
  });
}

if (faceTreatmentModalClose) {
  faceTreatmentModalClose.addEventListener('click', closeFaceTreatmentModal);
}

if (faceTreatmentModal) {
  faceTreatmentModal.addEventListener('click', (event) => {
    if (event.target === faceTreatmentModal) {
      closeFaceTreatmentModal();
    }
  });
}

function closeServiceDetailModal() {
  if (!serviceDetailModal) {
    return;
  }

  restoreModalFocus(serviceDetailModal, serviceDetailReturnFocus);
  serviceDetailModal.classList.remove('open');
  serviceDetailModal.setAttribute('aria-hidden', 'true');
  serviceDetailReturnFocus = null;
}

function openServiceDetailModal(card) {
  const image = card.querySelector('img');
  const title = card.querySelector('h3');
  const description = card.querySelector('p');
  const bookingLink = card.querySelector('a.btn');

  if (!serviceDetailModal || !image || !title || !description) {
    return;
  }

  serviceDetailImage.src = image.src;
  serviceDetailImage.alt = image.alt || title.textContent.trim();
  serviceDetailTitle.textContent = title.textContent.trim();
  serviceDetailDescription.textContent = description.textContent.trim();
  serviceDetailBooking.href = bookingLink?.href || `contact.html?service=${encodeURIComponent(title.textContent.trim())}`;
  serviceDetailBooking.hidden = !bookingLink;
  serviceDetailReturnFocus = document.activeElement;
  serviceDetailModal.classList.add('open');
  serviceDetailModal.setAttribute('aria-hidden', 'false');
}

document.querySelectorAll('.service-card').forEach((card) => {
  if (card.querySelector('.face-treatment-button')) {
    return;
  }

  card.classList.add('service-card--details');
  card.tabIndex = 0;
  card.setAttribute('aria-haspopup', 'dialog');

  card.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) {
      return;
    }
    openServiceDetailModal(card);
  });

  card.addEventListener('keydown', (event) => {
    if (event.target === card && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openServiceDetailModal(card);
    }
  });
});

if (serviceDetailModalClose) {
  serviceDetailModalClose.addEventListener('click', closeServiceDetailModal);
}

if (serviceDetailModal) {
  serviceDetailModal.addEventListener('click', (event) => {
    if (event.target === serviceDetailModal) {
      closeServiceDetailModal();
    }
  });
}

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    filterChips.forEach((item) => item.classList.remove('active'));
    chip.classList.add('active');

    const filter = chip.dataset.filter;
    galleryCards.forEach((card) => {
      const categories = card.dataset.category || '';
      card.style.display = filter === 'all' || categories.includes(filter) ? 'block' : 'none';
    });
  });
});

document.querySelectorAll('.gallery-image-button').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.gallery-card');
    const image = button.querySelector('img');

    if (!card || !image || !modal || !modalImage) {
      return;
    }

    galleryActiveCard = card;
    showGalleryCard(card);
    galleryReturnFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  });
});

function showGalleryCard(card) {
  const image = card.querySelector('.gallery-image-button img');
  const modelNumber = card.querySelector('.model-number')?.textContent.trim() || card.dataset.modelNumber;

  if (!image || !modalImage) {
    return;
  }

  modalImage.src = image.src;
  modalImage.alt = `Pregled modela ${modelNumber}`;
  if (modalRequestButton && modelNumber) {
    const bookingParams = new URLSearchParams({ service: `Model ${modelNumber}`, model: modelNumber });
    modalRequestButton.href = `contact.html?${bookingParams.toString()}`;
    modalRequestButton.textContent = 'Zatraži ovaj dizajn';
  }
}

function showAdjacentGalleryCard(direction) {
  const visibleCards = Array.from(galleryCards).filter((card) => card.style.display !== 'none');
  const currentIndex = visibleCards.indexOf(galleryActiveCard);

  if (currentIndex === -1 || visibleCards.length < 2) {
    return;
  }

  const nextIndex = (currentIndex + direction + visibleCards.length) % visibleCards.length;
  galleryActiveCard = visibleCards[nextIndex];
  showGalleryCard(galleryActiveCard);
}

function closeGalleryModal() {
  if (!modal) {
    return;
  }

  restoreModalFocus(modal, galleryReturnFocus);
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  galleryReturnFocus = null;
  galleryActiveCard = null;
}

modalClose.addEventListener('click', closeGalleryModal);
modalPrevious.addEventListener('click', () => showAdjacentGalleryCard(-1));
modalNext.addEventListener('click', () => showAdjacentGalleryCard(1));
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeGalleryModal();
});
modal.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    showAdjacentGalleryCard(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    showAdjacentGalleryCard(1);
  }
});
