// ===== MOBILE NAV =====
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
const mobileOverlay = document.getElementById('mobileOverlay');
const mobileClose = document.getElementById('mobileClose');

function openMobileNav() {
  mobileNav.classList.add('active');
  mobileOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeMobileNav() {
  mobileNav.classList.remove('active');
  mobileOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

if (hamburger) hamburger.addEventListener('click', openMobileNav);
if (mobileClose) mobileClose.addEventListener('click', closeMobileNav);
if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobileNav);

// ===== FAQ ACCORDION =====
document.querySelectorAll('.faq-question').forEach(q => {
  q.addEventListener('click', () => {
    const item = q.parentElement;
    const isActive = item.classList.contains('active');
    
    // Close all
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
    
    // Toggle current
    if (!isActive) item.classList.add('active');
  });
});

// ===== TEXT US WIDGET =====
const textUsBtn = document.getElementById('textUsBtn');
const textUsModal = document.getElementById('textUsModal');
const textUsClose = document.getElementById('textUsClose');

if (textUsBtn) {
  textUsBtn.addEventListener('click', () => {
    textUsModal.classList.toggle('active');
  });
}

if (textUsClose) {
  textUsClose.addEventListener('click', () => {
    textUsModal.classList.remove('active');
  });
}

// ===== COOKIE BANNER =====
const cookieBanner = document.getElementById('cookieBanner');
const cookieAccept = document.getElementById('cookieAccept');

if (cookieBanner && !localStorage.getItem('cookieAccepted')) {
  setTimeout(() => {
    cookieBanner.classList.add('show');
  }, 1500);
}

if (cookieAccept) {
  cookieAccept.addEventListener('click', () => {
    cookieBanner.classList.remove('show');
    localStorage.setItem('cookieAccepted', 'true');
  });
}

// ===== SCROLL ANIMATIONS =====
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate-in');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.service-card, .financing-card, .step-item, .stat-card, .faq-item, .contact-item, .payment-item, .feature-item').forEach(el => {
  el.style.opacity = '0';
  observer.observe(el);
});

// ===== LOCATIONS DROPDOWN =====
const locationsBtn = document.querySelector('.locations-btn');
if (locationsBtn) {
  locationsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    locationsBtn.classList.toggle('active');
  });
  
  document.addEventListener('click', () => {
    locationsBtn.classList.remove('active');
  });
}

// ===== FORM HANDLING =====
document.querySelectorAll('form').forEach(form => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Check if this is the appointment form
    const isAppointment = window.location.pathname.includes('appointment');
    
    if (isAppointment) {
      // Gather form data for WhatsApp message
      let message = "New Appointment Request:\n\n";
      
      const inputs = form.querySelectorAll('input, select, textarea');
      inputs.forEach(input => {
        if (input.name || input.id) {
          const label = input.name || input.id;
          // Format label (e.g., 'name' -> 'Name')
          const labelFormatted = label.charAt(0).toUpperCase() + label.slice(1);
          const value = input.value || 'Not provided';
          message += `*${labelFormatted}*: ${value}\n`;
        }
      });
      
      // Save it to the database silently
      try {
        await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            patient_name: form.querySelector('#name')?.value || '',
            phone: form.querySelector('#phone')?.value || '',
            reason: form.querySelector('#reason')?.value || '',
            provider: form.querySelector('#provider')?.value || '',
            email: form.querySelector('#email')?.value || ''
          })
        });
      } catch (err) {
        console.error('Error saving booking to database', err);
      }
      
      // Redirect to WhatsApp
      const whatsappNumber = "14253126497"; // Emergency Dental Care USA
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
      
    } else {
      // Logic for contact and text us forms
      alert('Thank you! Your request has been submitted. We will contact you shortly.');
    }
    
    form.reset();
  });
});

// ===== ACTIVE NAV HIGHLIGHT =====
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.mobile-nav a, .nav-link').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage) {
    link.classList.add('active');
  }
});

// ===== LOAD PUBLIC SETTINGS (FOR FEATURE GRID AND TOGGLES) =====
async function loadPublicSettings() {
  try {
    const res = await fetch('/api/settings/public');
    if (!res.ok) return;
    const settings = await res.json();
    
    // Feature Grid
    const featureGridSection = document.getElementById('featureGridSection');
    if (featureGridSection) {
      if (settings.show_feature_grid === '0') {
        featureGridSection.style.display = 'none';
      } else {
        // Apply styling
        if (settings.feature_grid_bg_color) featureGridSection.style.backgroundColor = settings.feature_grid_bg_color;
        if (settings.feature_grid_text_color) featureGridSection.style.color = settings.feature_grid_text_color;
        
        // Image
        const fgImage = document.getElementById('fg-image');
        if (fgImage && settings.feature_grid_image) fgImage.src = settings.feature_grid_image;
        
        // Features
        for (let i = 1; i <= 4; i++) {
          const titleEl = document.getElementById(`fg-title-${i}`);
          const iconEl = document.getElementById(`fg-icon-${i}`);
          
          if (titleEl && settings[`feature_${i}_title`]) {
            titleEl.innerHTML = settings[`feature_${i}_title`].replace(/\n/g, '<br>');
          }
          if (iconEl && settings[`feature_${i}_icon`]) {
            // Check if it's an SVG path
            if (settings[`feature_${i}_icon`].startsWith('M') || settings[`feature_${i}_icon`].startsWith('m')) {
               iconEl.innerHTML = `<path d="${settings[`feature_${i}_icon`]}"></path>`;
            } else {
               // Fallback: Just insert it a span or emoji if they put text
               iconEl.outerHTML = `<div style="font-size: 2rem;">${settings[`feature_${i}_icon`]}</div>`;
            }
          }
        }
      }
    }
  } catch (err) {
    console.error('Error loading public settings:', err);
  }
}

// Call on load
document.addEventListener('DOMContentLoaded', loadPublicSettings);
