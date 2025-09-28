// spa-main.js
// ระบบเปลี่ยนหน้า SPA, logic เฉพาะแต่ละ section, และ event handler

function showSection(section) {
  // ซ่อนทุก section

  document.querySelectorAll('.spa-section').forEach(div => div.classList.remove('active'));
  // แสดง section ที่เลือก
  const el = document.getElementById('spa-' + section);
  if (el) el.classList.add('active');
}

function getHashSection() {
  let hash = location.hash.replace(/^#/, '');
  if (!hash) return 'index';
  if (hash === 'messagelove') return 'calendar'; // fallback
  console.log('[spa] getHashSection ->', { rawHash: location.hash, section: hash });
  return hash;
}

window.addEventListener('hashchange', () => {
  console.log('[spa] hashchange event, location.hash=', location.hash);
  showSection(getHashSection());
  const sec = getHashSection();
  if (sec === 'ques') setupQues();
  if (sec === 'pic') setupPic();
  if (sec === 'journey') setupJourney();
  if (sec === 'calendar') setupCalendar();
  if (sec === 'birthday-lock') setupBirthdayLock();
  // call MessageLove setup only if function exists
  if (sec === 'MessageLove') {
    if (typeof setupMessageLoveSection === 'function') {
      setupMessageLoveSection();
    } else {
      console.log('[spa] setupMessageLoveSection not defined yet, skipping');
    }
  }
});

document.addEventListener('DOMContentLoaded', () => {
  console.log('[spa] DOMContentLoaded, initial hash=', location.hash);
  showSection(getHashSection());
  const sec = getHashSection();
  if (sec === 'ques') setupQues();
  if (sec === 'pic') setupPic();
  if (sec === 'journey') setupJourney();
  if (sec === 'calendar') setupCalendar();
  if (sec === 'birthday-lock') setupBirthdayLock();
  // call MessageLove setup only if function exists
  if (sec === 'MessageLove') {
    if (typeof setupMessageLoveSection === 'function') {
      setupMessageLoveSection();
    } else {
      console.log('[spa] setupMessageLoveSection not defined on DOMContentLoaded');
    }
  }
});

// --- birthday-lock logic ---
function setupBirthdayLock() {
  const input = document.getElementById('lockInput');
  if (!input) return;
  const keys = document.querySelectorAll('.lock-key[data-num]');
  const del = document.getElementById('lockDel');
  let code = '';

  // handler for checking code
  function checkCode() {
    if (code.length === 6) {
      if (code === '021051') {
        // success: cleanup and navigate
        input.removeEventListener('input', checkCode);
        code = '';
        input.value = '';
        // navigate to pic
        location.hash = '#pic';
      } else {
        input.classList.add('wrong');
        setTimeout(()=>{
          input.classList.remove('wrong');
          code = '';
          input.value = '';
        }, 800);
      }
    }
  }

  // attach input listener
  input.removeEventListener('input', checkCode); // safe-remove if previously attached
  input.addEventListener('input', checkCode);

  // update value and dispatch input event so checkCode runs without interval
  keys.forEach(btn => {
    btn.onclick = function() {
      if(code.length < 6) {
        code += btn.dataset.num;
        input.value = '🔒'.repeat(code.length);
        input.dispatchEvent(new Event('input'));
      }
    };
  });

  del.onclick = function() {
    code = code.slice(0,-1);
    input.value = '🔒'.repeat(code.length);
    input.dispatchEvent(new Event('input'));
  };
}

// ques removed: navigation now goes directly from birthday-lock -> pic

// --- pic logic ---
function setupPic() {
  const slides = document.querySelectorAll('.slide');
  const slider = document.getElementById('slider');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  if (!slider || !prevBtn || !nextBtn) return;
  let current = 0;
  function showSlide(idx) {
    slides.forEach((img, i) => {
      img.style.transform = `translateX(${(i-idx)*40}%) rotate(${(i-idx)*-6}deg)`;
      img.style.zIndex = i === idx ? 2 : 1;
      img.style.opacity = Math.abs(i-idx) > 2 ? 0 : 1;
      img.style.cursor = 'pointer';
    });
    console.log('[spa][pic] showSlide ->', idx);
  }
  showSlide(current);
  prevBtn.onclick = () => {
    current = (current-1+slides.length)%slides.length;
    console.log('[spa][pic] prev clicked, new current=', current);
    showSlide(current);
  };
  nextBtn.onclick = () => {
    current = (current+1)%slides.length;
    console.log('[spa][pic] next clicked, new current=', current);
    showSlide(current);
  };
  // Ensure the 'Next' anchor in the pic section reliably navigates to #journey
  const picNextAnchor = document.querySelector('#spa-pic a.next-btn');
  if (picNextAnchor) {
    picNextAnchor.addEventListener('click', function(e) {
      e.preventDefault();
      console.log('[spa][pic] pic Next anchor clicked -> navigating to #journey');
      location.hash = '#journey';
    });
  }
  // modal
  const modal = document.getElementById('modal');
  const modalImg = document.getElementById('modalImg');
  const closeModal = document.getElementById('closeModal');
  slides.forEach((img, i) => {
    img.onclick = () => {
      modal.style.display = 'block';
      modalImg.src = img.src;
      console.log('[spa][pic] open modal for slide index', i, 'src=', img.src);
    };
  });
  if (closeModal) {
    closeModal.onclick = () => {
      modal.style.display = 'none';
      console.log('[spa][pic] modal closed');
    };
  }
  // Only handle modal clicks locally to avoid overwriting other global handlers
  window.addEventListener('click', function localModalHandler(e) {
    if (e.target === modal) {
      modal.style.display = 'none';
      console.log('[spa][pic] modal closed by overlay click');
    }
  });
}

// --- journey logic ---
function setupJourney() {
  // timer
  const startDate = new Date(2008, 9, 2, 0, 0, 0); // 2 ต.ค. 2008
  function updateTimer() {
    const now = new Date();
    let years = now.getFullYear() - startDate.getFullYear();
    let months = now.getMonth() - startDate.getMonth();
    let days = now.getDate() - startDate.getDate();
    let hours = now.getHours() - startDate.getHours();
    let minutes = now.getMinutes() - startDate.getMinutes();
    let seconds = now.getSeconds() - startDate.getSeconds();
    if(seconds < 0) { seconds += 60; minutes--; }
    if(minutes < 0) { minutes += 60; hours--; }
    if(hours < 0) { hours += 24; days--; }
    if(days < 0) {
      months--;
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if(months < 0) { months += 12; years--; }
    document.getElementById('years').textContent = years.toString().padStart(2,'0');
    document.getElementById('months').textContent = months.toString().padStart(2,'0');
    document.getElementById('days').textContent = days.toString().padStart(2,'0');
    document.getElementById('hours').textContent = hours.toString().padStart(2,'0');
    document.getElementById('minutes').textContent = minutes.toString().padStart(2,'0');
    document.getElementById('seconds').textContent = seconds.toString().padStart(2,'0');
  }
  setInterval(updateTimer, 1000);
  updateTimer();
  // คลิกที่รูปไปอีกหน้า
  const journeyImg = document.getElementById('journeyImg');
  if (journeyImg) journeyImg.onclick = function() {
    location.hash = '#calendar';
  };
}

// --- calendar logic ---
function setupCalendar() {
  const imgs = document.querySelectorAll('.calendar-img');
  const modal = document.getElementById('calendarModal');
  const modalImg = document.getElementById('calendarModalImg');
  const modalLabel = document.getElementById('calendarModalLabel');
  const modalClose = document.getElementById('calendarModalClose');
  imgs.forEach(img => {
    img.onclick = () => {
      modal.style.display = 'flex';
      modalImg.src = img.src;
      modalLabel.textContent = img.dataset.month;
    };
  });
  if (modalClose) modalClose.onclick = () => { modal.style.display = 'none'; };
  window.onclick = (e) => { if(e.target === modal) modal.style.display = 'none'; };
  const calendarClose = document.getElementById('calendarClose');
  if(calendarClose) calendarClose.onclick = () => location.hash = '#journey';
}
