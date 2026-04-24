const STORAGE_KEYS = {
  user: 'medicare_user',
  users: 'medicare_users',
  bookings: 'medicare_bookings',
  orders: 'medicare_orders',
  prescriptions: 'medicare_prescriptions'
};

const initialDoctors = [
  {
    id: 1,
    name: 'Dr. Priya Sharma',
    specialty: 'Cardiology',
    rating: 4.9,
    fee: 120,
    available: 'Mon · Wed · Fri',
    description: 'Heart specialist with 12 years of experience in cardiac care.'
  },
  {
    id: 2,
    name: 'Dr. Rohan Mehta',
    specialty: 'Dermatology',
    rating: 4.8,
    fee: 90,
    available: 'Tue · Thu',
    description: 'Skin expert for acne, eczema, and cosmetic skin treatments.'
  },
  {
    id: 3,
    name: 'Dr. Maya Bhat',
    specialty: 'Pediatrics',
    rating: 4.7,
    fee: 100,
    available: 'Mon · Tue · Sat',
    description: 'Child wellness specialist with a gentle family-first approach.'
  },
  {
    id: 4,
    name: 'Dr. Sameer Gupta',
    specialty: 'Physiotherapy',
    rating: 4.9,
    fee: 85,
    available: 'Wed · Fri · Sat',
    description: 'Recovery specialist for injuries, mobility, and rehabilitation plans.'
  }
];

const initialMedicines = [
  {
    id: 101,
    name: 'Paracetamol 500mg',
    category: 'Pain Relief',
    price: 8.5,
    stock: 120,
    description: 'Fast-acting pain relief for headaches and fever.'
  },
  {
    id: 102,
    name: 'Vitamin D3 1000 IU',
    category: 'Vitamins',
    price: 12.0,
    stock: 75,
    description: 'Supports healthy bones and immune function.'
  },
  {
    id: 103,
    name: 'Cetirizine 10mg',
    category: 'Allergy',
    price: 10.5,
    stock: 90,
    description: 'Daily allergy relief for seasonal symptoms.'
  },
  {
    id: 104,
    name: 'Probiotic Digest',
    category: 'Digestive',
    price: 15.25,
    stock: 60,
    description: 'Supports gut balance and healthy digestion.'
  }
];

const state = {
  user: null,
  users: [],
  doctors: [...initialDoctors],
  medicines: [...initialMedicines],
  bookings: [],
  orders: [],
  prescriptions: []
};

const elements = {
  authBtn: document.getElementById('auth-btn'),
  authModal: document.getElementById('auth-modal'),
  closeAuthModal: document.getElementById('close-auth-modal'),
  authTabs: document.querySelectorAll('.auth-tabs .tab-btn'),
  loginForm: document.getElementById('login-form'),
  registerForm: document.getElementById('register-form'),
  doctorSearch: document.getElementById('doctor-search'),
  doctorFilter: document.getElementById('doctor-filter'),
  doctorList: document.getElementById('doctor-list'),
  medicineSearch: document.getElementById('medicine-search'),
  medicineFilter: document.getElementById('medicine-filter'),
  medicineList: document.getElementById('medicine-list'),
  bookingList: document.getElementById('booking-list'),
  orderList: document.getElementById('order-list'),
  profileName: document.getElementById('profile-name'),
  profileEmail: document.getElementById('profile-email'),
  profilePhone: document.getElementById('profile-phone'),
  profileAddress: document.getElementById('profile-address'),
  profilePrescriptions: document.getElementById('profile-prescriptions'),
  editProfileBtn: document.getElementById('edit-profile-btn'),
  authModalEl: document.getElementById('auth-modal'),
  appointmentModal: document.getElementById('appointment-modal'),
  closeAppointmentModal: document.getElementById('close-appointment-modal'),
  appointmentForm: document.getElementById('appointment-form'),
  appointmentDoctor: document.getElementById('appointment-doctor'),
  appointmentDate: document.getElementById('appointment-date'),
  appointmentSlot: document.getElementById('appointment-slot'),
  appointmentNotes: document.getElementById('appointment-notes'),
  startBookingBtn: document.getElementById('start-booking'),
  openPrescriptionModalBtn: document.getElementById('open-prescription-modal'),
  prescriptionModal: document.getElementById('prescription-modal'),
  closePrescriptionModal: document.getElementById('close-prescription-modal'),
  prescriptionForm: document.getElementById('prescription-form'),
  prescriptionFile: document.getElementById('prescription-file'),
  prescriptionNote: document.getElementById('prescription-note'),
  toast: document.getElementById('toast')
};

function loadState() {
  const storedUser = localStorage.getItem(STORAGE_KEYS.user);
  const storedUsers = localStorage.getItem(STORAGE_KEYS.users);
  const storedBookings = localStorage.getItem(STORAGE_KEYS.bookings);
  const storedOrders = localStorage.getItem(STORAGE_KEYS.orders);
  const storedPrescriptions = localStorage.getItem(STORAGE_KEYS.prescriptions);

  state.user = storedUser ? JSON.parse(storedUser) : null;
  state.users = storedUsers ? JSON.parse(storedUsers) : [];
  state.bookings = storedBookings ? JSON.parse(storedBookings) : [];
  state.orders = storedOrders ? JSON.parse(storedOrders) : [];
  state.prescriptions = storedPrescriptions ? JSON.parse(storedPrescriptions) : [];
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(state.user));
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(state.users));
  localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(state.bookings));
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(state.orders));
  localStorage.setItem(STORAGE_KEYS.prescriptions, JSON.stringify(state.prescriptions));
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  setTimeout(() => elements.toast.classList.remove('show'), 2600);
}

function openModal(modal) {
  modal.classList.add('active');
}

function closeModal(modal) {
  modal.classList.remove('active');
}

function updateProfilePanel() {
  elements.profileName.textContent = state.user ? state.user.name : 'Guest Patient';
  elements.profileEmail.textContent = state.user ? state.user.email : 'Not signed in';
  elements.profilePhone.textContent = state.user?.phone || '—';
  elements.profileAddress.textContent = state.user?.address || '—';
  elements.profilePrescriptions.textContent = state.prescriptions.filter(p => p.userEmail === state.user?.email).length;
  elements.authBtn.textContent = state.user ? 'Logout' : 'Login';
}

function renderDoctors() {
  const searchValue = elements.doctorSearch.value.toLowerCase();
  const specialty = elements.doctorFilter.value;
  const filtered = state.doctors.filter(doc => {
    const matchesSearch = [doc.name, doc.specialty, doc.description].some(text => text.toLowerCase().includes(searchValue));
    const matchesSpecialty = specialty === 'all' || doc.specialty === specialty;
    return matchesSearch && matchesSpecialty;
  });

  elements.doctorList.innerHTML = filtered.map(doc => `
    <article class="doctor-card">
      <header>
        <div>
          <h3 class="card-title">${doc.name}</h3>
          <span class="badge">${doc.specialty}</span>
        </div>
        <div class="rating"><i class="fa-solid fa-star"></i>${doc.rating.toFixed(1)}</div>
      </header>
      <div class="doctor-meta">
        <span>Fee: $${doc.fee}</span>
        <span>${doc.available}</span>
      </div>
      <p>${doc.description}</p>
      <div class="doctor-actions">
        <button class="btn btn-outline" onclick="viewDoctor(${doc.id})">View Profile</button>
        <button class="btn btn-primary" onclick="selectDoctor(${doc.id})">Book Now</button>
      </div>
    </article>
  `).join('');
}

function renderMedicines() {
  const searchValue = elements.medicineSearch.value.toLowerCase();
  const category = elements.medicineFilter.value;
  const filtered = state.medicines.filter(item => {
    const matchesSearch = [item.name, item.category, item.description].some(text => text.toLowerCase().includes(searchValue));
    const matchesCategory = category === 'all' || item.category === category;
    return matchesSearch && matchesCategory;
  });

  elements.medicineList.innerHTML = filtered.map(medicine => `
    <article class="product-card">
      <header>
        <h3 class="card-title">${medicine.name}</h3>
        <span class="badge">${medicine.category}</span>
      </header>
      <div class="product-meta">
        <span>Price: $${medicine.price.toFixed(2)}</span>
        <span>Stock: ${medicine.stock}</span>
      </div>
      <p>${medicine.description}</p>
      <div class="product-actions">
        <button class="btn btn-outline" onclick="viewMedicine(${medicine.id})">Details</button>
        <button class="btn btn-primary" onclick="addMedicineToCart(${medicine.id})">Add to Cart</button>
      </div>
    </article>
  `).join('');
}

function renderBookings() {
  const bookings = state.bookings.filter(b => state.user && b.userEmail === state.user.email);
  if (!bookings.length) {
    elements.bookingList.innerHTML = '<p class="empty-state">No upcoming appointment bookings yet.</p>';
    return;
  }

  elements.bookingList.innerHTML = bookings.map(booking => `
    <div class="panel-item">
      <strong>${booking.doctorName}</strong>
      <span>${booking.date} · ${booking.slot}</span>
      <span>${booking.status}</span>
      <p>${booking.notes || 'No notes provided.'}</p>
    </div>
  `).join('');
}

function renderOrders() {
  const orders = state.orders.filter(order => state.user && order.userEmail === state.user.email);
  if (!orders.length) {
    elements.orderList.innerHTML = '<p class="empty-state">No medicine orders yet. Add items to cart and checkout.</p>';
    return;
  }
  elements.orderList.innerHTML = orders.map(order => `
    <div class="panel-item">
      <strong>Order #${order.id}</strong>
      <span>${order.date}</span>
      <span>Status: ${order.status}</span>
      <p>Total: $${order.total.toFixed(2)}</p>
    </div>
  `).join('');
}

function viewDoctor(id) {
  const doctor = state.doctors.find(item => item.id === id);
  if (!doctor) return;
  showToast(`Doctor: ${doctor.name} — ${doctor.specialty}. Available ${doctor.available}.`);
}

function selectDoctor(id) {
  if (!state.user) {
    openModal(elements.authModal);
    showToast('Please log in before booking an appointment.');
    return;
  }
  const doctor = state.doctors.find(item => item.id === id);
  if (!doctor) return;
  elements.appointmentDoctor.value = `${doctor.name} (${doctor.specialty})`;
  elements.appointmentForm.dataset.doctorId = id;
  openModal(elements.appointmentModal);
}

function viewMedicine(id) {
  const medicine = state.medicines.find(item => item.id === id);
  if (!medicine) return;
  showToast(`${medicine.name} — $${medicine.price.toFixed(2)}. ${medicine.description}`);
}

function addMedicineToCart(id) {
  if (!state.user) {
    openModal(elements.authModal);
    showToast('Login required to order medicines.');
    return;
  }
  const medicine = state.medicines.find(item => item.id === id);
  if (!medicine) return;
  const orderId = Date.now();
  state.orders.push({
    id: orderId,
    userEmail: state.user.email,
    date: new Date().toLocaleDateString(),
    total: medicine.price,
    items: [{ name: medicine.name, quantity: 1, price: medicine.price }],
    status: 'Processing'
  });
  saveState();
  renderOrders();
  showToast(`${medicine.name} added to orders.`);
}

function submitAppointment(event) {
  event.preventDefault();
  if (!state.user) {
    showToast('Please login to book appointment.');
    return;
  }
  const doctorId = parseInt(elements.appointmentForm.dataset.doctorId, 10);
  const doctor = state.doctors.find(doc => doc.id === doctorId);
  if (!doctor) return;
  const date = elements.appointmentDate.value;
  const slot = elements.appointmentSlot.value;
  const notes = elements.appointmentNotes.value.trim();
  if (!date || !slot) {
    showToast('Select appointment date and slot.');
    return;
  }
  state.bookings.push({
    id: Date.now(),
    userEmail: state.user.email,
    doctorName: doctor.name,
    date,
    slot,
    notes,
    status: 'Confirmed'
  });
  saveState();
  renderBookings();
  closeModal(elements.appointmentModal);
  elements.appointmentForm.reset();
  showToast('Appointment booked successfully!');
}

function submitPrescription(event) {
  event.preventDefault();
  if (!state.user) {
    showToast('Login to upload prescriptions.');
    return;
  }
  const file = elements.prescriptionFile.files[0];
  const note = elements.prescriptionNote.value.trim();
  if (!file) {
    showToast('Select a file to upload.');
    return;
  }
  state.prescriptions.push({
    id: Date.now(),
    userEmail: state.user.email,
    fileName: file.name,
    note,
    date: new Date().toLocaleDateString()
  });
  saveState();
  renderBookings();
  renderOrders();
  updateProfilePanel();
  closeModal(elements.prescriptionModal);
  elements.prescriptionForm.reset();
  showToast('Prescription uploaded.');
}

function toggleAuth() {
  if (state.user) {
    state.user = null;
    saveState();
    updateProfilePanel();
    showToast('Logged out successfully.');
    elements.authBtn.textContent = 'Login';
    return;
  }
  openModal(elements.authModal);
}

function switchAuthTab(event) {
  const target = event.currentTarget.dataset.tab;
  document.querySelectorAll('.auth-tabs .tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === target));
  document.querySelectorAll('.auth-form').forEach(form => form.classList.toggle('active', form.id === `${target}-form`));
}

function loginUser(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const user = state.users.find(user => user.email === email && user.password === password);
  if (!user) {
    showToast('Invalid credentials.');
    return;
  }
  state.user = { name: user.name, email: user.email, phone: user.phone || '', address: user.address || '' };
  saveState();
  updateProfilePanel();
  closeModal(elements.authModal);
  elements.loginForm.reset();
  showToast('Welcome back, ' + state.user.name + '!');
}

function registerUser(event) {
  event.preventDefault();
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim().toLowerCase();
  const password = document.getElementById('register-password').value;
  if (state.users.some(user => user.email === email)) {
    showToast('Email already registered.');
    return;
  }
  const newUser = { name, email, password, phone: '', address: '' };
  state.users.push(newUser);
  state.user = { name, email, phone: '', address: '' };
  saveState();
  updateProfilePanel();
  closeModal(elements.authModal);
  elements.registerForm.reset();
  showToast('Account created successfully.');
}

function openEditProfile() {
  if (!state.user) {
    openModal(elements.authModal);
    return;
  }
  const profileForm = document.createElement('form');
  profileForm.className = 'auth-form active';
  profileForm.innerHTML = `
    <h2>Edit Profile</h2>
    <input type="text" id="profile-edit-name" value="${state.user.name}" required />
    <input type="text" id="profile-edit-phone" value="${state.user.phone || ''}" placeholder="Phone" />
    <input type="text" id="profile-edit-address" value="${state.user.address || ''}" placeholder="Address" />
    <button type="submit" class="btn btn-primary">Save Changes</button>
  `;
  const panel = document.createElement('div');
  panel.className = 'modal active';
  panel.innerHTML = '<div class="modal-panel"></div>';
  panel.querySelector('.modal-panel').appendChild(profileForm);
  const closeBtn = document.createElement('button');
  closeBtn.className = 'modal-close';
  closeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
  closeBtn.addEventListener('click', () => document.body.removeChild(panel));
  panel.querySelector('.modal-panel').prepend(closeBtn);
  profileForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const nameValue = document.getElementById('profile-edit-name').value.trim();
    const phoneValue = document.getElementById('profile-edit-phone').value.trim();
    const addressValue = document.getElementById('profile-edit-address').value.trim();
    state.user.name = nameValue;
    state.user.phone = phoneValue;
    state.user.address = addressValue;
    const storedUserIndex = state.users.findIndex(u => u.email === state.user.email);
    if (storedUserIndex > -1) {
      state.users[storedUserIndex].name = nameValue;
      state.users[storedUserIndex].phone = phoneValue;
      state.users[storedUserIndex].address = addressValue;
    }
    saveState();
    updateProfilePanel();
    document.body.removeChild(panel);
    showToast('Profile updated.');
  });
  document.body.appendChild(panel);
}

function setupEvents() {
  elements.authBtn.addEventListener('click', toggleAuth);
  elements.closeAuthModal.addEventListener('click', () => closeModal(elements.authModal));
  elements.authTabs.forEach(tab => tab.addEventListener('click', switchAuthTab));
  elements.loginForm.addEventListener('submit', loginUser);
  elements.registerForm.addEventListener('submit', registerUser);
  elements.doctorSearch.addEventListener('input', renderDoctors);
  elements.doctorFilter.addEventListener('change', renderDoctors);
  elements.medicineSearch.addEventListener('input', renderMedicines);
  elements.medicineFilter.addEventListener('change', renderMedicines);
  elements.startBookingBtn.addEventListener('click', () => {
    if (!state.user) {
      openModal(elements.authModal);
      showToast('Log in to book your first appointment.');
      return;
    }
    const firstDoctor = state.doctors[0];
    elements.appointmentDoctor.value = `${firstDoctor.name} (${firstDoctor.specialty})`;
    elements.appointmentForm.dataset.doctorId = firstDoctor.id;
    openModal(elements.appointmentModal);
  });
  elements.closeAppointmentModal.addEventListener('click', () => closeModal(elements.appointmentModal));
  elements.appointmentForm.addEventListener('submit', submitAppointment);
  elements.openPrescriptionModalBtn.addEventListener('click', () => {
    if (!state.user) {
      openModal(elements.authModal);
      showToast('Log in to upload prescriptions.');
      return;
    }
    openModal(elements.prescriptionModal);
  });
  elements.closePrescriptionModal.addEventListener('click', () => closeModal(elements.prescriptionModal));
  elements.prescriptionForm.addEventListener('submit', submitPrescription);
  elements.editProfileBtn.addEventListener('click', openEditProfile);
  window.addEventListener('click', event => {
    if (event.target === elements.authModal) closeModal(elements.authModal);
    if (event.target === elements.appointmentModal) closeModal(elements.appointmentModal);
    if (event.target === elements.prescriptionModal) closeModal(elements.prescriptionModal);
  });
}

function init() {
  loadState();
  updateProfilePanel();
  renderDoctors();
  renderMedicines();
  renderBookings();
  renderOrders();
  setupEvents();
}

init();
