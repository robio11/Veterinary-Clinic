/**
 * Paws & Care Veterinary Hospital - Core Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initClinicStatus();
  initMobileMenu();
  initSymptomTriage();
  initServiceFilters();
  initBookingWizard();
  initDoctorModals();
  initFAQAccordion();
  initContactForms();
  initScrollEffects();
});

/* ----------------------------------------------------
   1. Live Clinic Operating Status
---------------------------------------------------- */
function initClinicStatus() {
  const statusBadge = document.getElementById('clinicStatusBadge');
  if (!statusBadge) return;

  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const hour = now.getHours();

  let isOpen = false;
  let text = '';

  if (day === 0) { // Sunday 9 AM - 5 PM
    isOpen = hour >= 9 && hour < 17;
    text = isOpen ? 'Open Today: 9 AM - 5 PM' : 'Closed • 24/7 Emergency Line Active';
  } else { // Mon - Sat 8 AM - 8 PM
    isOpen = hour >= 8 && hour < 20;
    text = isOpen ? 'Open Today: 8 AM - 8 PM' : 'Closed • 24/7 Emergency Line Active';
  }

  statusBadge.innerHTML = `
    <span class="relative flex h-2.5 w-2.5 mr-2">
      <span class="animate-ping absolute inline-flex h-full w-full rounded-full ${isOpen ? 'bg-emerald-400' : 'bg-amber-400'} opacity-75"></span>
      <span class="relative inline-flex rounded-full h-2.5 w-2.5 ${isOpen ? 'bg-emerald-500' : 'bg-amber-500'}"></span>
    </span>
    <span class="text-xs font-semibold uppercase tracking-wider ${isOpen ? 'text-emerald-800' : 'text-amber-800'}">
      ${text}
    </span>
  `;
}

/* ----------------------------------------------------
   2. Mobile Menu Navigation
---------------------------------------------------- */
function initMobileMenu() {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const closeBtn = document.getElementById('closeMobileMenuBtn');
  const drawer = document.getElementById('mobileMenuDrawer');
  const navLinks = document.querySelectorAll('.mobile-nav-link');

  if (!menuBtn || !drawer) return;

  function toggleMenu(open) {
    const content = drawer.querySelector('.drawer-content');
    if (open) {
      drawer.classList.remove('hidden');
      setTimeout(() => {
        drawer.classList.remove('opacity-0', 'pointer-events-none');
        if (content) content.classList.remove('translate-x-full');
      }, 10);
      document.body.style.overflow = 'hidden';
    } else {
      drawer.classList.add('opacity-0', 'pointer-events-none');
      if (content) content.classList.add('translate-x-full');
      setTimeout(() => {
        drawer.classList.add('hidden');
        document.body.style.overflow = '';
      }, 300);
    }
  }

  menuBtn.addEventListener('click', () => toggleMenu(true));
  if (closeBtn) closeBtn.addEventListener('click', () => toggleMenu(false));

  // Backdrop click closes drawer
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) toggleMenu(false);
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Booking button inside drawer closes drawer & opens modal
  const mobileBookingBtn = drawer.querySelector('.open-booking-btn');
  if (mobileBookingBtn) {
    mobileBookingBtn.addEventListener('click', () => {
      toggleMenu(false);
      openBookingModal();
    });
  }
}

/* ----------------------------------------------------
   3. Symptom Triage Checker Logic
---------------------------------------------------- */
const triageDatabase = {
  dog: {
    lethargy: {
      level: 'Moderate Risk',
      badgeClass: 'badge-urgent',
      title: 'Monitored Care Recommended',
      desc: 'Lethargy lasting over 24 hours can indicate early infection, fever, or metabolic imbalance. Keep your dog hydrated.',
      actionText: 'Schedule Routine / Urgent Exam',
      urgency: 'urgent'
    },
    vomiting: {
      level: 'High Risk',
      badgeClass: 'badge-urgent',
      title: 'Requires Veterinary Evaluation',
      desc: 'Repeated vomiting can lead to rapid dehydration or signal gastrointestinal obstruction. Withhold food for 6 hours.',
      actionText: 'Book Same-Day Priority Exam',
      urgency: 'urgent'
    },
    breathing: {
      level: 'CRITICAL EMERGENCY',
      badgeClass: 'badge-emergency',
      title: 'Immediate Hospitalization Needed',
      desc: 'Loud panting, pale/blue gums, or labored breathing requires immediate oxygen support and emergency triage.',
      actionText: 'Call Emergency Hotline Now (+1 800-555-0199)',
      urgency: 'emergency'
    },
    limping: {
      level: 'Low-Moderate Risk',
      badgeClass: 'badge-normal',
      title: 'Orthopedic / Sprain Assessment',
      desc: 'Restrict exercise immediately. Check paws for cuts or thorns. If non-weight bearing, seek professional vet X-ray.',
      actionText: 'Book Wellness / X-Ray Consultation',
      urgency: 'normal'
    }
  },
  cat: {
    lethargy: {
      level: 'High Risk in Felines',
      badgeClass: 'badge-urgent',
      title: 'Urgent Feline Assessment',
      desc: 'Cats hide illness exceptionally well. Sudden hiding or lethargy often indicates acute fever or kidney strain.',
      actionText: 'Book Feline Priority Exam',
      urgency: 'urgent'
    },
    vomiting: {
      level: 'Moderate-High Risk',
      badgeClass: 'badge-urgent',
      title: 'Gastrointestinal Check Needed',
      desc: 'Frequent dry-heaving or bile vomiting requires exam to rule out hairball blockage or toxic ingestion.',
      actionText: 'Schedule Consultation',
      urgency: 'urgent'
    },
    breathing: {
      level: 'CRITICAL EMERGENCY',
      badgeClass: 'badge-emergency',
      title: 'Open-Mouth Breathing is Emergency',
      desc: 'Cats should NEVER pant or breathe through their mouth. Transport immediately in a safe carrier.',
      actionText: 'Bring to Emergency Hospital',
      urgency: 'emergency'
    },
    limping: {
      level: 'Moderate Risk',
      badgeClass: 'badge-normal',
      title: 'Joint or Claw Exam',
      desc: 'Examine claws for overgrowth or tear. Keep cat indoors in a low-stress room.',
      actionText: 'Schedule Visit',
      urgency: 'normal'
    }
  },
  exotic: {
    lethargy: {
      level: 'CRITICAL EMERGENCY',
      badgeClass: 'badge-emergency',
      title: 'Exotics Deteriorate Quickly',
      desc: 'Birds, rabbits, and small mammals have high metabolic rates. Loss of appetite for 12h is a critical emergency.',
      actionText: 'Emergency Avian/Exotic Care',
      urgency: 'emergency'
    },
    vomiting: {
      level: 'High Risk',
      badgeClass: 'badge-urgent',
      title: 'GI Stasis Triage',
      desc: 'Rabbits cannot vomit; retching in exotic pets requires immediate specialist intervention.',
      actionText: 'Book Specialist Priority',
      urgency: 'urgent'
    },
    breathing: {
      level: 'CRITICAL EMERGENCY',
      badgeClass: 'badge-emergency',
      title: 'Severe Respiratory Distress',
      desc: 'Tail bobbing in birds or squeaking/gasping in rodents requires immediate incubator oxygen.',
      actionText: 'Call Emergency Hotline Immediately',
      urgency: 'emergency'
    },
    limping: {
      level: 'Moderate Risk',
      badgeClass: 'badge-normal',
      title: 'Specialized Bone / Joint Check',
      desc: 'Prevent falls. Handle gently and transport in a darkened, quiet travel box.',
      actionText: 'Book Exotic Exam',
      urgency: 'normal'
    }
  }
};

function initSymptomTriage() {
  const speciesSelect = document.getElementById('triageSpecies');
  const symptomSelect = document.getElementById('triageSymptom');
  const checkBtn = document.getElementById('runTriageBtn');
  const resultCard = document.getElementById('triageResultCard');

  if (!speciesSelect || !symptomSelect || !checkBtn || !resultCard) return;

  checkBtn.addEventListener('click', () => {
    const species = speciesSelect.value;
    const symptom = symptomSelect.value;

    if (!species || !symptom) {
      showToast('Please select both pet species and symptom', 'warning');
      return;
    }

    const speciesData = triageDatabase[species] || triageDatabase['dog'];
    const result = speciesData[symptom] || {
      level: 'General Care Required',
      badgeClass: 'badge-normal',
      title: 'Veterinary Evaluation Suggested',
      desc: 'Our clinical team recommends a comprehensive physical examination.',
      actionText: 'Book Appointment',
      urgency: 'normal'
    };

    resultCard.innerHTML = `
      <div class="p-6 rounded-2xl border ${result.urgency === 'emergency' ? 'bg-red-50/90 border-red-200' : result.urgency === 'urgent' ? 'bg-amber-50/90 border-amber-200' : 'bg-emerald-50/90 border-emerald-200'} transition-all duration-300">
        <div class="flex items-center justify-between mb-4">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${result.badgeClass}">
            <i class="fa-solid ${result.urgency === 'emergency' ? 'fa-triangle-exclamation mr-1.5' : 'fa-notes-medical mr-1.5'}"></i>
            ${result.level}
          </span>
          <span class="text-xs text-slate-500 font-medium">Triage Guidance</span>
        </div>
        <h4 class="text-xl font-bold text-slate-900 mb-2">${result.title}</h4>
        <p class="text-slate-600 text-sm leading-relaxed mb-6">${result.desc}</p>
        <div class="flex flex-col sm:flex-row items-center gap-3">
          ${result.urgency === 'emergency' 
            ? `<a href="tel:+18005550199" class="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-center shadow-lg shadow-red-200 transition-all flex items-center justify-center gap-2">
                <i class="fa-solid fa-phone-volume animate-pulse"></i> Call Emergency (+1 800-555-0199)
               </a>`
            : ''
          }
          <button onclick="openBookingModalWithData('${species}', '${symptom}')" class="w-full sm:w-auto px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-center shadow-md transition-all flex items-center justify-center gap-2">
            <i class="fa-regular fa-calendar-check"></i> ${result.actionText}
          </button>
        </div>
      </div>
    `;

    resultCard.classList.remove('hidden');
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

/* ----------------------------------------------------
   4. Service Filter Logic
---------------------------------------------------- */
function initServiceFilters() {
  const filterBtns = document.querySelectorAll('.service-filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  if (!filterBtns.length || !serviceCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active', 'bg-brand-600', 'text-white', 'shadow-md');
        b.classList.add('bg-white', 'text-slate-600', 'hover:bg-slate-100');
      });

      btn.classList.remove('bg-white', 'text-slate-600', 'hover:bg-slate-100');
      btn.classList.add('active', 'bg-brand-600', 'text-white', 'shadow-md');

      const category = btn.getAttribute('data-category');

      serviceCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (category === 'all' || cardCat === category) {
          card.classList.remove('hidden');
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => {
            card.classList.add('hidden');
          }, 200);
        }
      });
    });
  });
}

/* ----------------------------------------------------
   5. Interactive Multi-Step Booking Modal
---------------------------------------------------- */
let currentBookingStep = 1;
const bookingData = {
  petName: '',
  species: 'dog',
  breed: '',
  age: '',
  service: 'Wellness Checkup',
  doctor: 'First Available Specialist',
  date: '',
  time: '',
  ownerName: '',
  phone: '',
  email: '',
  notes: ''
};

function initBookingWizard() {
  const modal = document.getElementById('bookingModal');
  const openBtns = document.querySelectorAll('.open-booking-btn');
  const closeBtn = document.getElementById('closeBookingModalBtn');
  const nextBtn = document.getElementById('nextStepBtn');
  const prevBtn = document.getElementById('prevStepBtn');
  const form = document.getElementById('bookingWizardForm');

  if (!modal) return;

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const predefinedService = btn.getAttribute('data-service');
      if (predefinedService) {
        const serviceSelect = document.getElementById('bookingServiceSelect');
        if (serviceSelect) serviceSelect.value = predefinedService;
      }
      openBookingModal();
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeBookingModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeBookingModal();
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (validateStep(currentBookingStep)) {
        if (currentBookingStep < 4) {
          saveStepData(currentBookingStep);
          currentBookingStep++;
          updateStepView();
        } else {
          submitAppointment();
        }
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentBookingStep > 1) {
        currentBookingStep--;
        updateStepView();
      }
    });
  }
}

function openBookingModal() {
  const modal = document.getElementById('bookingModal');
  if (!modal) return;
  currentBookingStep = 1;
  updateStepView();
  
  // Set default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateInput = document.getElementById('bookingDate');
  if (dateInput && !dateInput.value) {
    dateInput.value = tomorrow.toISOString().split('T')[0];
  }

  modal.classList.remove('modal-hidden');
  document.body.style.overflow = 'hidden';
}

function openBookingModalWithData(species, symptom) {
  openBookingModal();
  const speciesSelect = document.getElementById('bookingSpecies');
  if (speciesSelect) speciesSelect.value = species;
  const notesInput = document.getElementById('bookingNotes');
  if (notesInput) notesInput.value = `Triage flag: Symptom noted (${symptom})`;
}

function closeBookingModal() {
  const modal = document.getElementById('bookingModal');
  if (!modal) return;
  modal.classList.add('modal-hidden');
  document.body.style.overflow = '';
}

function validateStep(step) {
  if (step === 1) {
    const petName = document.getElementById('bookingPetName')?.value.trim();
    if (!petName) {
      showToast('Please enter your pet\'s name', 'warning');
      return false;
    }
  } else if (step === 3) {
    const date = document.getElementById('bookingDate')?.value;
    const time = document.getElementById('bookingTime')?.value;
    if (!date || !time) {
      showToast('Please select preferred date and time slot', 'warning');
      return false;
    }
  } else if (step === 4) {
    const ownerName = document.getElementById('bookingOwnerName')?.value.trim();
    const phone = document.getElementById('bookingPhone')?.value.trim();
    if (!ownerName || !phone) {
      showToast('Please enter your name and phone number', 'warning');
      return false;
    }
  }
  return true;
}

function saveStepData(step) {
  if (step === 1) {
    bookingData.petName = document.getElementById('bookingPetName').value;
    bookingData.species = document.getElementById('bookingSpecies').value;
    bookingData.breed = document.getElementById('bookingBreed').value || 'N/A';
    bookingData.age = document.getElementById('bookingAge').value || 'N/A';
  } else if (step === 2) {
    bookingData.service = document.getElementById('bookingServiceSelect').value;
    bookingData.doctor = document.getElementById('bookingDoctorSelect').value;
  } else if (step === 3) {
    bookingData.date = document.getElementById('bookingDate').value;
    bookingData.time = document.getElementById('bookingTime').value;
    bookingData.notes = document.getElementById('bookingNotes').value;
  } else if (step === 4) {
    bookingData.ownerName = document.getElementById('bookingOwnerName').value;
    bookingData.phone = document.getElementById('bookingPhone').value;
    bookingData.email = document.getElementById('bookingEmail').value || 'N/A';
  }
}

function updateStepView() {
  // Update step indicators
  for (let i = 1; i <= 4; i++) {
    const stepEl = document.getElementById(`stepIndicator${i}`);
    const stepPane = document.getElementById(`stepPane${i}`);
    if (stepEl) {
      if (i < currentBookingStep) {
        stepEl.className = 'w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-sm shadow-sm';
        stepEl.innerHTML = '<i class="fa-solid fa-check text-xs"></i>';
      } else if (i === currentBookingStep) {
        stepEl.className = 'w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow-md ring-4 ring-brand-100';
        stepEl.innerText = i;
      } else {
        stepEl.className = 'w-8 h-8 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-sm';
        stepEl.innerText = i;
      }
    }

    if (stepPane) {
      if (i === currentBookingStep) {
        stepPane.classList.remove('hidden');
      } else {
        stepPane.classList.add('hidden');
      }
    }
  }

  // Update summary in step 4 if active
  if (currentBookingStep === 4) {
    saveStepData(2);
    saveStepData(3);
    const summaryBox = document.getElementById('bookingSummaryBox');
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div class="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
          <div class="flex justify-between"><span class="text-slate-500">Patient:</span> <span class="font-bold text-slate-800">${bookingData.petName} (${bookingData.species})</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Service:</span> <span class="font-bold text-slate-800">${bookingData.service}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Veterinarian:</span> <span class="font-bold text-slate-800">${bookingData.doctor}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Schedule:</span> <span class="font-bold text-brand-700">${bookingData.date} at ${bookingData.time}</span></div>
        </div>
      `;
    }
  }

  // Buttons visibility
  const prevBtn = document.getElementById('prevStepBtn');
  const nextBtn = document.getElementById('nextStepBtn');
  if (prevBtn) prevBtn.classList.toggle('hidden', currentBookingStep === 1);
  if (nextBtn) {
    if (currentBookingStep === 4) {
      nextBtn.innerHTML = 'Confirm Appointment <i class="fa-solid fa-check ml-1.5"></i>';
      nextBtn.className = 'px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-md transition-all';
    } else {
      nextBtn.innerHTML = 'Next Step <i class="fa-solid fa-arrow-right ml-1.5"></i>';
      nextBtn.className = 'px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm shadow-md transition-all';
    }
  }
}

function submitAppointment() {
  saveStepData(4);
  const refCode = 'VET-' + Math.floor(100000 + Math.random() * 900000);
  
  // Save to localStorage
  const existingBookings = JSON.parse(localStorage.getItem('pawsCareBookings') || '[]');
  existingBookings.push({ refCode, ...bookingData, createdAt: new Date().toISOString() });
  localStorage.setItem('pawsCareBookings', JSON.stringify(existingBookings));

  // Show confirmation pane inside modal
  const contentArea = document.getElementById('modalBodyContent');
  if (contentArea) {
    contentArea.innerHTML = `
      <div class="py-8 text-center px-4">
        <div class="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl shadow-inner">
          <i class="fa-solid fa-calendar-check"></i>
        </div>
        <span class="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold mb-2">
          Ref: ${refCode}
        </span>
        <h3 class="text-2xl font-bold text-slate-900 mb-2">Appointment Request Received!</h3>
        <p class="text-slate-600 text-sm max-w-md mx-auto mb-6">
          Thank you, <strong class="text-slate-800">${bookingData.ownerName}</strong>. We have reserved an appointment for <strong class="text-brand-700">${bookingData.petName}</strong> on <strong>${bookingData.date}</strong> at <strong>${bookingData.time}</strong>.
        </p>

        <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-xs max-w-md mx-auto mb-6 space-y-1.5">
          <div class="flex justify-between">
            <span class="text-slate-500">Service:</span>
            <span class="font-semibold text-slate-800">${bookingData.service}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Assigned Vet:</span>
            <span class="font-semibold text-slate-800">${bookingData.doctor}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Contact Phone:</span>
            <span class="font-semibold text-slate-800">${bookingData.phone}</span>
          </div>
        </div>

        <p class="text-xs text-slate-400 mb-6">A confirmation SMS & calendar invite has been dispatched to your phone.</p>

        <button onclick="closeBookingModal(); location.reload();" class="px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm shadow-lg transition-all">
          Done & Return to Homepage
        </button>
      </div>
    `;
  }
}

/* ----------------------------------------------------
   6. Doctor Modal Details
---------------------------------------------------- */
const doctorDetails = {
  1: {
    name: 'Dr. Sarah Jenkins, DVM',
    role: 'Chief Medical Officer & Senior Surgeon',
    exp: '14+ Years Experience',
    bio: 'Dr. Jenkins graduated with honors from Cornell University College of Veterinary Medicine. She specializes in soft-tissue surgery, preventive wellness, and advanced geriatric pet care.',
    img: 'assets/images/doctor1.jpg',
    specialties: ['Soft-Tissue Surgery', 'Geriatric Pet Wellness', 'Cardiology Diagnostics']
  },
  2: {
    name: 'Dr. Marcus Vance, DVM, MS',
    role: 'Feline Specialist & Emergency Director',
    exp: '10+ Years Experience',
    bio: 'Certified Fear Free Practitioner specializing in feline internal medicine, critical trauma triage, and pet nutrition management.',
    img: 'assets/images/doctor2.jpg',
    specialties: ['Feline Internal Medicine', '24/7 Emergency Triage', 'Pet Nutrition']
  },
  3: {
    name: 'Dr. Elena Chen, DVM, DACVS',
    role: 'Veterinary Dental & Orthopedic Specialist',
    exp: '12+ Years Experience',
    bio: 'Board certified in veterinary surgery and oral health. Dr. Chen leads our digital radiography dental suite and minimally invasive arthroscopy.',
    img: 'assets/images/doctor3.jpg',
    specialties: ['Veterinary Dentistry', 'Orthopedic Surgery', 'Laser Therapy']
  }
};

function initDoctorModals() {
  const docBtns = document.querySelectorAll('.view-doctor-btn');
  docBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const docId = btn.getAttribute('data-doctor-id');
      const doc = doctorDetails[docId];
      if (doc) {
        showDoctorPopup(doc);
      }
    });
  });
}

function showDoctorPopup(doc) {
  const modalHtml = `
    <div id="doctorBioModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative animate-float-none">
        <button onclick="document.getElementById('doctorBioModal').remove()" class="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-all">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="flex flex-col sm:flex-row items-center gap-6 mb-6">
          <img src="${doc.img}" alt="${doc.name}" class="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shadow-md border-2 border-brand-100" />
          <div class="text-center sm:text-left">
            <span class="inline-block px-2.5 py-0.5 bg-brand-50 text-brand-700 text-xs font-bold rounded-full mb-1">${doc.exp}</span>
            <h3 class="text-xl font-bold text-slate-900">${doc.name}</h3>
            <p class="text-xs font-medium text-slate-500">${doc.role}</p>
          </div>
        </div>
        <p class="text-slate-600 text-sm leading-relaxed mb-6">${doc.bio}</p>
        <div class="mb-6">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Key Clinical Specialties</h4>
          <div class="flex flex-wrap gap-2">
            ${doc.specialties.map(s => `<span class="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"><i class="fa-solid fa-circle-check text-brand-600 mr-1.5"></i>${s}</span>`).join('')}
          </div>
        </div>
        <button onclick="document.getElementById('doctorBioModal').remove(); openBookingModal();" class="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm shadow-md transition-all">
          Book Consultation with ${doc.name.split(',')[0]}
        </button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

/* ----------------------------------------------------
   7. FAQ Accordion
---------------------------------------------------- */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    const icon = item.querySelector('.faq-icon');

    if (btn && answer) {
      btn.addEventListener('click', () => {
        const isOpen = answer.classList.contains('open');

        // Close all
        document.querySelectorAll('.faq-answer').forEach(a => a.classList.remove('open'));
        document.querySelectorAll('.faq-icon').forEach(i => i.style.transform = 'rotate(0deg)');

        if (!isOpen) {
          answer.classList.add('open');
          if (icon) icon.style.transform = 'rotate(180deg)';
        }
      });
    }
  });
}

/* ----------------------------------------------------
   8. Contact Form & Toast Notifications
---------------------------------------------------- */
function initContactForms() {
  const contactForm = document.getElementById('mainContactForm');
  const newsletterForm = document.getElementById('newsletterForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Thank you! Your message has been sent to our veterinary care team.', 'success');
      contactForm.reset();
    });
  }

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Successfully subscribed to Pet Health Tips & Seasonal Care Alerts!', 'success');
      newsletterForm.reset();
    });
  }
}

function showToast(message, type = 'info') {
  const toastContainer = document.getElementById('toastContainer') || createToastContainer();
  
  const toast = document.createElement('div');
  const bgClass = type === 'success' ? 'bg-emerald-800 text-white' : type === 'warning' ? 'bg-amber-800 text-white' : 'bg-slate-900 text-white';
  const icon = type === 'success' ? 'fa-circle-check text-emerald-400' : type === 'warning' ? 'fa-triangle-exclamation text-amber-400' : 'fa-circle-info text-teal-400';

  toast.className = `${bgClass} px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs sm:text-sm font-medium toast-slide-in pointer-events-auto border border-white/10`;
  toast.innerHTML = `
    <i class="fa-solid ${icon} text-lg"></i>
    <span>${message}</span>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toastContainer';
  container.className = 'fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none px-4 sm:px-0';
  document.body.appendChild(container);
  return container;
}

/* ----------------------------------------------------
   9. Sticky Nav Scroll Effect
---------------------------------------------------- */
function initScrollEffects() {
  const header = document.getElementById('mainHeader');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('shadow-md', 'bg-white/95');
      header.classList.remove('bg-white/80');
    } else {
      header.classList.remove('shadow-md', 'bg-white/95');
      header.classList.add('bg-white/80');
    }
  });
}
