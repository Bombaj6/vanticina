// Vantacin+ Interactive Logic & Order Management

// 1. Countdown Timer (15:00 Urgency)
function startCountdown() {
  const timerEl = document.getElementById('countdown-timer');
  if (!timerEl) return;

  let totalSeconds = 14 * 60 + 59;
  setInterval(() => {
    if (totalSeconds <= 0) {
      totalSeconds = 15 * 60; // reset
    }
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    totalSeconds--;
  }, 1000);
}

// 2. Package Selector & Form Auto-scroll
function selectPackageForForm(packageKey, name, price) {
  const radio = document.querySelector(`input[name="order_package"][value="${packageKey}"]`);
  if (radio) {
    radio.checked = true;
    updateRadioCardSelection(packageKey);
  }
  const formSection = document.getElementById('order-form-section');
  if (formSection) {
    formSection.scrollIntoView({ behavior: 'smooth' });
  }
}

function updateRadioCardSelection(packageKey) {
  ['1bottle', '2bottles', '3bottles'].forEach((key) => {
    const card = document.getElementById(`card-${key}`);
    const input = card ? card.querySelector('input') : null;
    if (card && input) {
      if (input.checked) {
        card.classList.add('selected');
      } else {
        card.classList.remove('selected');
      }
    }
  });
}

// 3. Direct Order Form Submission Handler
async function handleDirectOrderSubmit(e) {
  e.preventDefault();
  
  const submitBtn = document.getElementById('btn-submit-order');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing Order... ⏳';
  }

  const name = document.getElementById('order-name').value.trim();
  const phone = document.getElementById('order-phone').value.trim();
  const altPhone = document.getElementById('order-alt-phone').value.trim();
  const address = document.getElementById('order-address').value.trim();
  const city = document.getElementById('order-city').value.trim();
  const state = document.getElementById('order-state').value;
  const availabilityEl = document.getElementById('order-availability');
  const availability = availabilityEl ? availabilityEl.value : 'Available within 24-72 hours';
  
  const selectedRadio = document.querySelector('input[name="order_package"]:checked');
  const plan = selectedRadio ? selectedRadio.value : '2bottles';

  const amounts = {
    '1bottle': 20000,
    '2bottles': 34000,
    '3bottles': 40000
  };

  const amount = amounts[plan] || 34000;

  const orderPayload = {
    name: name,
    phone: phone,
    alt_phone: altPhone,
    address: address,
    city: city,
    state: state,
    availability: availability,
    plan: plan,
    amount: amount
  };

  let orderRef = '';

  // Submit to backend API (/api/submit-order) with fallback timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const response = await fetch('/api/submit-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const result = await response.json();
      if (result.orderRef) orderRef = result.orderRef;
    }
  } catch (err) {
    console.warn('Order background sync logged or timed out:', err);
  }

  // Determine package number (1, 2, or 3)
  const pkgMap = { '1bottle': '1', '2bottles': '2', '3bottles': '3' };
  const pkg = pkgMap[plan] || '2';
  const uniqueOrder = orderRef || ('VAN-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900));

  // Store order details in sessionStorage so /thank-you can display details without putting PII in the URL
  try {
    sessionStorage.setItem('vantacin_last_order', JSON.stringify({
      name: name,
      phone: phone,
      alt_phone: altPhone,
      address: address,
      city: city,
      state: state,
      pkg: pkg,
      order: uniqueOrder,
      plan: plan,
      amount: amount
    }));
  } catch (err) {
    console.warn('sessionStorage save error:', err);
  }

  // Redirect to /thank-you with only pkg and order (NO personal or health information in URL)
  window.location.href = `thank-you?pkg=${encodeURIComponent(pkg)}&order=${encodeURIComponent(uniqueOrder)}`;
}

// 4. Testimonial Lightbox
function openLightbox(src) {
  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-img');
  if (modal && img) {
    img.src = src;
    modal.classList.add('active');
  }
}

function closeLightbox() {
  const modal = document.getElementById('lightbox-modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

// 5. Sticky Floating Bar on Scroll
window.addEventListener('scroll', () => {
  const floatingBar = document.getElementById('floating-bar');
  if (!floatingBar) return;
  
  if (window.scrollY > 600) {
    floatingBar.classList.add('visible');
  } else {
    floatingBar.classList.remove('visible');
  }
});

// Close modals on ESC key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeLightbox();
    closeLegalModal();
  }
});

// 5b. Smart Nigerian City/LGA Suggestions by State
const NIGERIA_CITY_SUGGESTIONS = {
  'Lagos': ['Ikeja', 'Lekki', 'Victoria Island', 'Ikoyi', 'Surulere', 'Yaba', 'Ajah', 'Festac', 'Apapa', 'Ikorodu', 'Agege', 'Alimosho', 'Abule Egba', 'Oshodi', 'Isolo', 'Ogba', 'Maryland', 'Gbagada', 'Badagry', 'Epe'],
  'FCT Abuja': ['Garki', 'Wuse', 'Wuse II', 'Maitama', 'Asokoro', 'Gwarinpa', 'Kubwa', 'Lugbe', 'Utako', 'Jabi', 'Karu', 'Nyanya', 'Bwari', 'Gwagwalada', 'Kuje'],
  'Rivers': ['Port Harcourt', 'Obio-Akpor', 'GRA', 'Rumuokoro', 'Eleme', 'Bonny', 'Oyigbo', 'Choba'],
  'Oyo': ['Ibadan', 'Bodija', 'Ring Road', 'Akobo', 'Dugbe', 'Challenge', 'Ogbomosho', 'Oyo Town'],
  'Ogun': ['Abeokuta', 'Sango Ota', 'Mowe', 'Ibafo', 'Sagamu', 'Ijebu Ode', 'Magboro'],
  'Kwara': ['Ilorin', 'G.R.A. Ilorin', 'Tanke', 'Adewole', 'Offa', 'Omu-Aran'],
  'Kano': ['Kano Municipal', 'Nassarawa', 'Tarauni', 'Fagge', 'Sabon Gari', 'Kumbotso'],
  'Kaduna': ['Kaduna North', 'Kaduna South', 'Barnawa', 'Sabon Tasha', 'Zaria', 'Kafanchan'],
  'Enugu': ['Enugu North', 'Enugu South', 'Independence Layout', 'New Haven', 'Nsukka', 'Abakpa'],
  'Anambra': ['Awka', 'Onitsha', 'Nnewi', 'Ekwulobia'],
  'Delta': ['Warri', 'Asaba', 'Effurun', 'Ughelli', 'Sapele'],
  'Edo': ['Benin City', 'GRA Benin', 'Ugbowo', 'Ekpoma', 'Auchi'],
  'Akwa Ibom': ['Uyo', 'Eket', 'Ikot Ekpene'],
  'Imo': ['Owerri', 'Orlu', 'Okigwe'],
  'Abia': ['Umuahia', 'Aba'],
  'Ondo': ['Akure', 'Ondo Town', 'Owo'],
  'Osun': ['Osogbo', 'Ile-Ife', 'Ilesa', 'Ede'],
  'Ekiti': ['Ado-Ekiti', 'Ikere-Ekiti'],
  'Cross River': ['Calabar', 'Ikom', 'Ogoja'],
  'Plateau': ['Jos', 'Bukuru'],
  'Benue': ['Makurdi', 'Gboko', 'Otukpo'],
  'Niger': ['Minna', 'Suleja', 'Bida'],
  'Kogi': ['Lokoja', 'Okene', 'Kabba']
};

function updateCitySuggestions(state) {
  const datalist = document.getElementById('city-suggestions');
  if (!datalist) return;
  datalist.innerHTML = '';
  const cities = NIGERIA_CITY_SUGGESTIONS[state] || [];
  cities.forEach((city) => {
    const opt = document.createElement('option');
    opt.value = city;
    datalist.appendChild(opt);
  });
}

// 5c. Legal Modals (Privacy Policy & Terms)
function openLegalModal(type) {
  const modal = document.getElementById('legal-modal');
  const title = document.getElementById('legal-modal-title');
  const body = document.getElementById('legal-modal-body');
  if (!modal || !title || !body) return;

  if (type === 'privacy') {
    title.textContent = 'Privacy Policy — VANTACIN+™';
    body.innerHTML = `
      <p><strong>1. Information We Collect:</strong> When you submit an order on vanticina.store, we collect your name, phone/WhatsApp number, and delivery address solely to process and deliver your Cash-on-Delivery or online order.</p>
      <p><strong>2. 100% Discreet Confidentiality:</strong> All customer order details are kept strictly confidential. Parcels are shipped in plain, unmarked packaging with no mention of product contents or health conditions.</p>
      <p><strong>3. Data Protection &amp; Contact:</strong> We never sell or rent your personal information to third parties. For data inquiries or order updates, contact Varna Services Ltd. via WhatsApp at <strong>+2348129354135</strong>.</p>
    `;
  } else {
    title.textContent = 'Terms & Conditions — VANTACIN+™';
    body.innerHTML = `
      <p><strong>1. Cash on Delivery (COD) Orders:</strong> By submitting an order, you confirm that you are available to receive delivery within 24–72 hours and will answer our dispatch confirmation call.</p>
      <p><strong>2. 60-Day Money-Back Guarantee:</strong> VANTACIN+™ is backed by a 60-day satisfaction guarantee. Contact our support desk on WhatsApp (+2348129354135) with your order reference for assistance.</p>
      <p><strong>3. Product Disclaimer:</strong> VANTACIN+ is a NAFDAC-registered herbal dietary supplement (Reg. NO: A7-9975L) distributed by Varna Services Ltd., Ilorin, Kwara State. Individual results may vary.</p>
    `;
  }

  modal.classList.add('active');
}

function closeLegalModal() {
  const modal = document.getElementById('legal-modal');
  if (modal) modal.classList.remove('active');
}

// 6. Meta Pixel Tracking Logic
function setupMetaPixelTracking() {
  // Fire ViewContent on landing page load (without any sensitive or health parameters)
  if (typeof fbq === 'function') {
    fbq('track', 'ViewContent');
  }

  // Fire InitiateCheckout once when the visitor first starts filling in the order form (first focus on any form field)
  // Not on the "order now" buttons that only scroll to the form
  let initiateCheckoutFired = false;
  const orderForm = document.getElementById('direct-order-form');
  if (orderForm) {
    const formFields = orderForm.querySelectorAll('input, select, textarea');
    formFields.forEach((field) => {
      field.addEventListener('focus', () => {
        if (!initiateCheckoutFired) {
          initiateCheckoutFired = true;
          if (typeof fbq === 'function') {
            fbq('track', 'InitiateCheckout');
          }
        }
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  startCountdown();
  setupMetaPixelTracking();
});
