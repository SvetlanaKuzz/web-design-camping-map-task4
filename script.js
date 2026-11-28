const ICONS = {
      tent: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20L12 4l9 16H3z"/><path d="M12 4v16"/></svg>`,
      house: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V10z"/></svg>`,
      pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`
    };

    const PLACES = [
      { id: 'vuoksa', name: 'Vuoksa Camp', type: 'tent', typeLabel: 'Палатка', address: 'Ленинградская обл., Приозерский р-н, Севастьяново', description: 'Кемпинг на берегу Вуоксы. Есть места под палатки и простые домики.', capacity: 4, pricePerNight: 6900, lat: 60.78, lng: 30.12, busy: false, photos: ['images/vuoksa-1.jpg', 'images/vuoksa-2.jpg', 'images/vuoksa-3.jpg'] },
      { id: 'mystic', name: 'Mystic Hills', type: 'house', typeLabel: 'Домик', address: 'Ленинградская обл., Приозерский р-н, Красноозёрное', description: 'Уединённые домики на берегу озера. Лес, тишина, рыбалка.', capacity: 2, pricePerNight: 12000, lat: 60.72, lng: 30.18, busy: false, photos: ['images/mystic-1.jpg', 'images/mystic-2.jpg', 'images/mystic-3.jpg'] },
      { id: 'karelia', name: 'Карелия Парк', type: 'tent', typeLabel: 'Палатка', address: 'Республика Карелия, пос. Ляскеля (рядом с границей ЛО)', description: 'Кемпинг на берегу Ладожского озера. Палаточные места, душевые, электричество.', capacity: 4, pricePerNight: 3500, lat: 60.86, lng: 30.05, busy: false, photos: ['images/karelia-1.jpg', 'images/karelia-2.jpg', 'images/karelia-3.jpg'] },
      { id: 'wind', name: 'Wind Hunters Station', type: 'tent', typeLabel: 'Палатка', address: 'Ленинградская обл., г. Сосновый Бор, берег Финского залива', description: 'Сёрф-станция и эко-кемпинг. Палаточные площадки, прокат, вид на море.', capacity: 3, pricePerNight: 3000, lat: 59.88, lng: 29.10, busy: false, photos: ['images/wind-1.jpg', 'images/wind-2.jpg', 'images/wind-3.jpg'] },
      { id: 'ladoga', name: 'Парк Ладога', type: 'house', typeLabel: 'Домик', address: 'Ленинградская обл., Всеволожский р-н, берег Ладожского озера', description: 'Кемпинг с домиками на дереве и сафари-тентами. Можно ставить палатку.', capacity: 5, pricePerNight: 5500, lat: 60.15, lng: 31.10, busy: false, photos: ['images/ladoga-1.jpg', 'images/ladoga-2.jpg', 'images/ladoga-3.jpg'] },
      { id: 'berezka', name: 'Кемпинг «Берёзка»', type: 'house', typeLabel: 'Домик', address: 'Ленинградская обл., Приозерский р-н, оз. Отрадное', description: 'Классический кемпинг с домиками, баней и лодочной станцией.', capacity: 6, pricePerNight: 4500, lat: 60.65, lng: 30.30, busy: true, photos: ['images/berezka-1.jpg', 'images/berezka-2.jpg', 'images/berezka-3.jpg'] },
      { id: 'amigo', name: 'AmigoLand', type: 'tent', typeLabel: 'Палатка', address: 'Ленинградская обл., Выборгский р-н, пос. Поляны', description: 'Семейный кемпинг с палаточными местами и минимальной инфраструктурой.', capacity: 4, pricePerNight: 2500, lat: 60.55, lng: 29.50, busy: false, photos: ['images/amigo-1.jpg', 'images/amigo-2.jpg', 'images/amigo-3.jpg'] }
    ];

    // ============ Состояние ============
    const STORAGE_KEY = 'spb-camping-demo-v10';
    const state = {
      places: PLACES.map(p => ({ ...p })),
      selectedId: null,
      bookings: [],
      filters: { guests: 1, maxPrice: 15000, type: 'all' }
    };

    const els = {
      list: document.getElementById('places-list'),
      listEmpty: document.getElementById('list-empty'),
      details: document.getElementById('place-details'),
      bookingsList: document.getElementById('bookings-list'),
      bookingsEmpty: document.getElementById('bookings-empty'),
      filterGuests: document.getElementById('filter-guests'),
      filterPrice: document.getElementById('filter-price'),
      filterType: document.getElementById('filter-type'),
      resetFilters: document.getElementById('reset-filters'),
      filterStatus: document.getElementById('filter-status'),
      toast: document.getElementById('toast')
    };

    let toastTimer = null;
    function showToast(message, isError) {
      els.toast.textContent = message;
      els.toast.classList.toggle('is-error', !!isError);
      els.toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { els.toast.hidden = true; }, 3500);
    }

    // ============ Leaflet ============
    const map = L.map('map', { zoomControl: true, attributionControl: false }).setView([60.4, 30.0], 8);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
	  maxZoom: 19,
	  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
	  referrerPolicy: 'strict-origin-when-cross-origin'  
	}).addTo(map);

    const markerMap = new Map();

    function createMarkerIcon(place) {
      let cls = 'camp-marker';
      if (place.busy) cls += ' is-busy';
      if (state.selectedId === place.id) cls += ' is-selected';
      return L.divIcon({
        className: '',
        html: `<div class="${cls}">${ICONS[place.type] || ICONS.pin}</div>`,
        iconSize: [40, 40], iconAnchor: [20, 20], popupAnchor: [0, -22]
      });
    }

    function renderMarkers(visible) {
      markerMap.forEach(m => map.removeLayer(m));
      markerMap.clear();
      visible.forEach(place => {
        const marker = L.marker([place.lat, place.lng], {
          icon: createMarkerIcon(place),
          title: `${place.name} (${place.typeLabel})`
        }).addTo(map);
        marker.bindPopup(`
          <strong>${place.name}</strong>
          <div class="popup-addr">${place.typeLabel} · ${place.address}</div>
          <div class="popup-price">${place.pricePerNight} ₽ / ночь</div>
          <div style="margin-top:8px;">
            <button type="button" class="btn btn-primary" style="padding:6px 12px;font-size:.82rem;"
              onclick="window.__selectFromPopup('${place.id}')">
              ${place.busy ? 'Занято' : 'Выбрать'}
            </button>
          </div>
        `);
        markerMap.set(place.id, marker);
      });
    }

    window.__selectFromPopup = function(id) {
      selectPlace(id);
      map.closePopup();
    };


    function renderList(visible) {
      els.list.innerHTML = '';
      els.listEmpty.hidden = visible.length > 0;
      visible.forEach(p => {
        const li = document.createElement('li');
        li.className = 'place-item';
        if (p.busy) li.classList.add('is-busy');
        if (state.selectedId === p.id) li.classList.add('is-selected');
        li.innerHTML = `
          <div class="place-info">
            <div class="place-icon">${ICONS[p.type] || ICONS.pin}</div>
            <div style="min-width:0;">
              <div class="place-name">${p.name}</div>
              <div class="place-meta">${p.typeLabel} · до ${p.capacity} гост.</div>
              <div class="place-addr">${p.address}</div>
            </div>
          </div>
          <div class="place-actions">
            <div class="place-price">${p.pricePerNight} ₽</div>
            <button type="button" class="place-select-btn" ${p.busy ? 'disabled' : ''}>
              ${p.busy ? 'Занято' : (state.selectedId === p.id ? 'Выбрано' : 'Выбрать')}
            </button>
          </div>
        `;
        li.querySelector('.place-select-btn').addEventListener('click', () => selectPlace(p.id));
        els.list.appendChild(li);
      });
    }

    let currentPhotoIndex = 0;

    function renderDetails() {
      const place = state.places.find(p => p.id === state.selectedId);
      if (!place) {
        els.details.innerHTML = `
          <div class="details-empty">
            ${ICONS.pin}
            <p>Выберите кемпинг на карте или в списке — здесь появятся детали и форма бронирования.</p>
          </div>
        `;
        return;
      }

      currentPhotoIndex = 0;
      
      let photosHtml = '';
      if (place.photos && place.photos.length > 0) {
        photosHtml = `
          <div>
            <div class="photo-slider" id="photo-slider">
              <img src="${place.photos[0]}" class="photo-main" id="main-photo" alt="${place.name}" onclick="window.open(this.src)">
              <button type="button" class="slider-btn prev" onclick="window.__changePhoto(-1)">
                <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
              <button type="button" class="slider-btn next" onclick="window.__changePhoto(1)">
                <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
              </button>
            </div>
            <div class="photo-thumbs" id="photo-thumbs">
              ${place.photos.map((src, i) => `
                <img src="${src}" class="photo-thumb ${i === 0 ? 'active' : ''}" onclick="window.__setPhoto(${i})" alt="${place.name} ${i+1}">
              `).join('')}
            </div>
          </div>
        `;
      }

      if (place.busy) {
        els.details.innerHTML = `
          <div class="details-grid">
            <div>${photosHtml}</div>
            <div>
              <h3>${place.name}</h3>
              <span class="type-badge">${place.typeLabel}</span>
              <p class="addr">📍 <span>${place.address}</span></p>
              <p class="desc">${place.description}</p>
              <p class="form-error">Это место уже занято. Выберите другое.</p>
            </div>
          </div>
        `;
        return;
      }

      els.details.innerHTML = `
        <div class="details-grid">
          <div>
            ${photosHtml}
          </div>
          <div>
            <h3>${place.name}</h3>
            <span class="type-badge">${place.typeLabel}</span>
            <p class="addr">📍 <span>${place.address}</span></p>
            <div class="price">${place.pricePerNight} ₽ <span>/ ночь</span></div>
            <p class="desc">${place.description}</p>
            <div class="cap">Вместимость: до ${place.capacity} гостей</div>
            <form id="booking-form" novalidate>
              <div class="field">
                <label for="input-guests">Гостей</label>
                <input type="number" id="input-guests" min="1" max="${place.capacity}" value="1">
                <span class="field-error" id="error-guests"></span>
              </div>
              <div class="field">
                <label for="input-nights">Ночей (1–30)</label>
                <input type="number" id="input-nights" min="1" max="30" value="1">
                <span class="field-error" id="error-nights"></span>
              </div>
              <p class="total" id="total"><span>Итого</span> ${place.pricePerNight} ₽</p>
              <span class="form-error" id="error-form"></span>
              <button type="submit" class="btn btn-primary" id="confirm-btn">Подтвердить бронь</button>
            </form>
          </div>
        </div>
      `;

      window.__changePhoto = function(dir) {
        if (!place.photos) return;
        currentPhotoIndex = (currentPhotoIndex + dir + place.photos.length) % place.photos.length;
        window.__updatePhotoUI(place.photos[currentPhotoIndex], currentPhotoIndex);
      };

      window.__setPhoto = function(index) {
        if (!place.photos) return;
        currentPhotoIndex = index;
        window.__updatePhotoUI(place.photos[index], index);
      };

      window.__updatePhotoUI = function(src, index) {
        const mainImg = document.getElementById('main-photo');
        if (mainImg) mainImg.src = src;
        
        const thumbs = document.querySelectorAll('.photo-thumb');
        thumbs.forEach((t, i) => t.classList.toggle('active', i === index));
      };

      const form = document.getElementById('booking-form');
      const guestsInput = document.getElementById('input-guests');
      const nightsInput = document.getElementById('input-nights');
      const totalEl = document.getElementById('total');

      function recalc() {
        const nights = Number(nightsInput.value);
        const guests = Number(guestsInput.value);
        let ok = true;
        if (!Number.isInteger(nights) || nights < 1 || nights > 30) {
          document.getElementById('error-nights').textContent = 'Введите целое число от 1 до 30.';
          ok = false;
        } else { document.getElementById('error-nights').textContent = ''; }
        if (!Number.isInteger(guests) || guests < 1 || guests > place.capacity) {
          document.getElementById('error-guests').textContent = `Введите число от 1 до ${place.capacity}.`;
          ok = false;
        } else { document.getElementById('error-guests').textContent = ''; }
        totalEl.innerHTML = ok ? `<span>Итого</span> ${place.pricePerNight * nights} ₽` : '<span>Итого</span> —';
        return ok;
      }
      guestsInput.addEventListener('input', recalc);
      nightsInput.addEventListener('input', recalc);

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!recalc()) {
          document.getElementById('error-form').textContent = 'Исправьте значения перед подтверждением.';
          return;
        }
        document.getElementById('error-form').textContent = '';
        const guests = Number(guestsInput.value);
        const nights = Number(nightsInput.value);
        const booking = {
          id: 'b-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
          placeId: place.id, placeName: place.name,
          guests, nights, total: place.pricePerNight * nights,
          createdAt: new Date().toISOString()
        };
        state.bookings.push(booking);
        place.busy = true;
        state.selectedId = null;
        saveBookings();
        renderAll();
        showToast('Бронь оформлена (учебная).');
      });
    }


    function renderBookings() {
      els.bookingsList.innerHTML = '';
      els.bookingsEmpty.hidden = state.bookings.length > 0;

      state.bookings.forEach(b => {
        const li = document.createElement('li');
        li.className = 'booking-card';
        const date = new Date(b.createdAt).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
        li.innerHTML = `
          <div class="booking-head">
            <strong>${b.placeName}</strong>
            <span class="booking-num">№ ${b.id.slice(-6)}</span>
          </div>
          <div class="booking-meta">
            <span>${b.guests} гост.</span>
            <span>${b.nights} ноч.</span>
            <span><b>${b.total} ₽</b></span>
            <span>${date}</span>
          </div>
          <button type="button" class="btn btn-secondary">Отменить бронь</button>
        `;
        li.querySelector('button').addEventListener('click', () => cancelBooking(b.id));
        els.bookingsList.appendChild(li);
      });
    }

    function cancelBooking(id) {
      const idx = state.bookings.findIndex(b => b.id === id);
      if (idx === -1) return;
      const [removed] = state.bookings.splice(idx, 1);
      const place = state.places.find(p => p.id === removed.placeId);
      if (place) place.busy = false;
      saveBookings();
      renderAll();
      showToast('Бронь отменена, место снова свободно.');
    }


    function selectPlace(id) {
      const place = state.places.find(p => p.id === id);
      if (!place) return;
      if (place.busy) {
        showToast('Это место занято, выберите другое.', true);
        return;
      }
      state.selectedId = (state.selectedId === id) ? null : id;
      renderAll();
      if (state.selectedId && markerMap.has(id)) {
        const marker = markerMap.get(id);
        const latlng = marker.getLatLng();
        map.setView([latlng.lat, latlng.lng], 11, { animate: true });
        marker.openPopup();
      }
    }

    // ============ Рендер ============
    function renderAll() {
      const visible = getVisiblePlaces();
      if (state.selectedId && !visible.some(p => p.id === state.selectedId)) {
        state.selectedId = null;
        els.filterStatus.textContent = 'Выбранное место скрыто фильтрами — выбор сброшен.';
      } else {
        els.filterStatus.textContent = '';
      }
      renderMarkers(visible);
      renderList(visible);
      renderDetails();
      renderBookings();
    }

    function getVisiblePlaces() {
      return state.places.filter(p => {
        if (p.capacity < state.filters.guests) return false;
        if (p.pricePerNight > state.filters.maxPrice) return false;
        if (state.filters.type !== 'all' && p.type !== state.filters.type) return false;
        return true;
      });
    }

    // ============ Фильтры ============
    function applyFilters() {
      const guests = Number(els.filterGuests.value);
      const price = Number(els.filterPrice.value);
      state.filters.guests = Number.isFinite(guests) && guests > 0 ? guests : 1;
      state.filters.maxPrice = Number.isFinite(price) && price >= 0 ? price : 15000;
      state.filters.type = els.filterType.value;
      renderAll();
    }

    function resetFilters() {
      els.filterGuests.value = 1;
      els.filterPrice.value = 15000;
      els.filterType.value = 'all';
      applyFilters();
    }

    els.filterGuests.addEventListener('input', applyFilters);
    els.filterPrice.addEventListener('input', applyFilters);
    els.filterType.addEventListener('change', applyFilters);
    els.resetFilters.addEventListener('click', resetFilters);

    // ============ Хранилище ============
    function loadBookings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const data = JSON.parse(raw);
        if (!data || !Array.isArray(data.bookings)) return [];
        return data.bookings;
      } catch (e) {
        showToast('Не удалось прочитать сохранённые брони.', true);
        return [];
      }
    }
    function saveBookings() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ bookings: state.bookings }));
        return true;
      } catch (e) {
        showToast('Не удалось сохранить. Проверьте настройки браузера.', true);
        return false;
      }
    }

    // ============ Старт ============
    function init() {
      state.bookings = loadBookings();
      const busyIds = new Set(state.bookings.map(b => b.placeId));
      state.places.forEach(p => { if (busyIds.has(p.id)) p.busy = true; });
      renderAll();
    }

    init();