const yokaiData = [
  {
    id: 'kappa',
    name: '캇파',
    desc: '머리 위 접시에 물을 담고 있는 물가의 요괴로, 스모를 좋아한다고 전해진다.',
    image: 'images/캇파.png'
  },
  {
    id: 'tengu',
    name: '텐구',
    desc: '긴 코와 날개를 가진 산의 요괴로, 수행자를 가르치거나 혼내는 존재로 그려진다.',
    image: 'images/텐구.png'
  },
  {
    id: 'kyubi',
    name: '구미호',
    desc: '꼬리가 여러 개 달린 여우로, 오래 살수록 꼬리가 늘어나며 사람을 홀린다고 한다.',
    image: 'images/구미호.png'
  },
  {
    id: 'yuki-onna',
    name: '유키온나',
    desc: '눈 내리는 밤에 나타나는 아름다운 여인으로, 길 잃은 사람에게 숨결을 내뿜는다고 전해진다.',
    image: 'images/유키온나.png'
  },
  {
    id: 'zashiki-warashi',
    name: '자시키와라시',
    desc: '집안에 머무는 어린아이 모습의 가택신으로, 머무는 집에 복을 가져온다고 여겨진다.',
    image: 'images/자시키와라시.png'
  },
  {
    id: 'rokurokubi',
    name: '로쿠로쿠비',
    desc: '낮에는 평범한 여인이지만 밤이면 목이 길게 늘어나는 요괴다.',
    image: 'images/로쿠로쿠비.png'
  },
  {
    id: 'tsukumogami',
    name: '쓰쿠모가미',
    desc: '백 년 된 물건에 깃든 혼령으로, 오래 쓰인 물건이 요괴로 변한 것이다.',
    image: 'images/쓰쿠모가미.png'
  },
  {
    id: 'oni',
    name: '오니',
    desc: '뿔과 송곳니를 가진 거인형 요괴로, 악귀를 상징하면서도 힘이 센 존재로 그려진다.',
    image: 'images/오니.png'
  },
  {
    id: 'yamauba',
    name: '야마우바',
    desc: '산속에 사는 늙은 여인의 요괴로, 길 가는 사람을 잡아먹는다는 이야기가 있다.',
    image: 'images/야마우바.png'
  },
  {
    id: 'nue',
    name: '누에',
    desc: '원숭이 얼굴, 너구리 몸통, 뱀 꼬리를 가진 괴물로, 밤에 나타나 사람을 불안하게 한다.',
    image: 'images/누에.png'
  },
  {
    id: 'nurerei-onna',
    name: '누레온나',
    desc: '머리카락이 길게 늘어져 있는 여인 요괴로, 젖은 머리로 사람을 놀라게 한다고 전해진다.',
    image: 'images/누레온나.png'
  },
  {
    id: 'tanuki',
    name: '타누키',
    desc: '너구리가 둔갑해 사람을 속이는 요괴로, 장난스럽고 익살스러운 이야기가 많다.',
    image: 'images/타누키.png'
  }
];

const difficultyConfig = {
  easy: { label: '쉬움 · 2 × 4 / 4쌍', pairs: 4, columns: 4, rows: 2 },
  normal: { label: '중간 · 3 × 4 / 6쌍', pairs: 6, columns: 4, rows: 3 },
  hard: { label: '어려움 · 4 × 4 / 8쌍', pairs: 8, columns: 4, rows: 4 }
};

// 도감 화면(gallery)이 추가되었습니다.
const screens = { 
  start: document.querySelector('#start-screen'), 
  difficulty: document.querySelector('#difficulty-screen'), 
  game: document.querySelector('#game-screen'),
  gallery: document.querySelector('#gallery-screen') 
};

const cardGrid = document.querySelector('#card-grid');
const modal = document.querySelector('#modal');
const modalTitle = document.querySelector('#modal-title');
const modalMessage = document.querySelector('#modal-message');
const modalResult = document.querySelector('#modal-result');
const modalPrimary = document.querySelector('#modal-primary');
const modalSecondary = document.querySelector('#modal-secondary');
const movesCount = document.querySelector('#moves-count');
const matchesCount = document.querySelector('#matches-count');
const pairsCount = document.querySelector('#pairs-count');
const timeCount = document.querySelector('#time-count');
const progressBar = document.querySelector('#progress-bar');

let currentDifficulty = null;
let cards = [];
let firstCard = null;
let locked = false;
let modalMode = 'game';
let matchedPairs = 0;
let moves = 0;
let elapsedSeconds = 0;
let timerId = null;
let previewTimeoutId = null;
let mismatchTimeoutId = null;
let isPaused = false;

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function showScreen(name) {
  Object.entries(screens).forEach(([key, screen]) => screen.classList.toggle('hidden', key !== name));
}

function formatTime(totalSeconds) {
  return `${String(Math.floor(totalSeconds / 60)).padStart(2, '0')}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

function updateStats() {
  movesCount.textContent = moves;
  matchesCount.textContent = matchedPairs;
  timeCount.textContent = formatTime(elapsedSeconds);
  progressBar.style.width = `${(matchedPairs / difficultyConfig[currentDifficulty].pairs) * 100}%`;
}

function fitCards() {
  const config = difficultyConfig[currentDifficulty];
  if (!config || !cardGrid.clientWidth || !cardGrid.clientHeight) return;

  const styles = getComputedStyle(cardGrid);
  const columnGap = parseFloat(styles.columnGap) || 0;
  const rowGap = parseFloat(styles.rowGap) || 0;
  const widthLimit = (cardGrid.clientWidth - columnGap * (config.columns - 1)) / config.columns;
  const heightLimit = (cardGrid.clientHeight - rowGap * (config.rows - 1)) * 3 / (4 * config.rows);
  const cardSize = Math.max(0, Math.min(widthLimit, heightLimit));

  cardGrid.style.setProperty('--card-size', `${cardSize}px`);
}

const boardResizeObserver = new ResizeObserver(fitCards);
boardResizeObserver.observe(screens.game);
boardResizeObserver.observe(cardGrid);
window.addEventListener('resize', fitCards);

function createCard(yokai, index) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.id = yokai.id;
  card.dataset.index = index;
  card.setAttribute('aria-label', '뒤집힌 카드');
  card.innerHTML = `
    <span class="card-inner">
      <span class="card-face card-back">
        <svg class="compass-mark" viewBox="0 0 100 100" fill="none" aria-hidden="true"><circle cx="50" cy="50" r="34" stroke-width="1" stroke-dasharray="3 3"/><path d="m50 15 6 29 29 6-29 6-6 29-6-29-29-6 29-6 6-29Z" stroke-width="1.5"/><path d="m50 28 4 18 18 4-18 4-4 18-4-18-18-4 18-4 4-18Z" stroke-width="1"/><circle cx="50" cy="50" r="4" fill="currentColor" stroke="none"/></svg>
        <span>記憶のかけら</span>
      </span>
      <span class="card-face card-front"><img src="${yokai.image}" alt="${yokai.name}"></span>
    </span>`;
  card.addEventListener('click', () => handleCardClick(card));
  return card;
}

function stopTimer() {
  clearInterval(timerId);
  clearTimeout(previewTimeoutId);
  clearTimeout(mismatchTimeoutId);
  timerId = null;
  previewTimeoutId = null;
  mismatchTimeoutId = null;
}

function startTimer() {
  if (timerId) return; // 이미 돌고 있으면 중복 실행 방지
  timerId = setInterval(() => {
    if (!isPaused) {
      elapsedSeconds += 1;
      updateStats();
    }
  }, 1000);
}

function createBoard(difficulty) {
  stopTimer(); // 이전 게임의 타이머와 대기 중인 예약을 모두 정리

  currentDifficulty = difficulty;
  const config = difficultyConfig[difficulty];
  const selected = shuffle(yokaiData).slice(0, config.pairs);
  cards = shuffle([...selected, ...selected]);
  firstCard = null;
  locked = true; // 카드를 보여주는 동안 클릭 잠금
  matchedPairs = 0;
  moves = 0;
  elapsedSeconds = 0;
  isPaused = false;
  document.querySelector('#difficulty-label').textContent = config.label;
  pairsCount.textContent = config.pairs;
  cardGrid.className = `card-grid columns-${config.columns} rows-${config.rows}`;
  cardGrid.style.setProperty('--rows', config.rows);

  // 카드를 생성하고 화면에 추가
  const cardElements = cards.map(createCard);
  cardGrid.replaceChildren(...cardElements);

  // 생성된 모든 카드를 앞면으로 뒤집기
  cardElements.forEach(card => card.classList.add('is-face-up'));

  updateStats();
  showScreen('game');
  requestAnimationFrame(fitCards);

  // 3초 동안 카드 공개 → 카드 뒤집어 덮기 → 뒤집힘이 끝난 뒤 타이머 시작
  previewTimeoutId = setTimeout(() => {
    cardElements.forEach(card => card.classList.remove('is-face-up'));
    previewTimeoutId = setTimeout(() => {
      locked = false;
      previewTimeoutId = null;
      startTimer();
    }, 650); // CSS 뒤집기 transition(.65s)과 시간을 맞춤
  }, 3000);
}

function beginGame(difficulty) {
  createBoard(difficulty);
}

function handleCardClick(card) {
  if (isPaused || locked) return;
  if (card.classList.contains('is-matched')) {
    if (card.dataset.detailReady === 'true') {
      card.classList.add('is-detail');
      card.setAttribute('aria-label', `${card.querySelector('img').alt} 설명`);
    }
    return;
  }
  if (card === firstCard) return;
  card.classList.add('is-face-up');
  if (!firstCard) { firstCard = card; return; }

  moves += 1;
  const secondCard = card;
  const isMatch = firstCard.dataset.id === secondCard.dataset.id;
  updateStats();
  
  if (isMatch) {
    firstCard.classList.add('is-matched');
    secondCard.classList.add('is-matched');
    
    // 맞춘 두 카드 모두에 상세 설명 데이터와 요소를 똑같이 넣어줍니다.
    [firstCard, secondCard].forEach(matchedCard => {
      matchedCard.dataset.detailReady = 'true';
      if (!matchedCard.querySelector('.detail-content')) {
        const detail = document.createElement('span');
        detail.className = 'detail-content';
        detail.innerHTML = `<strong>${cards.find(item => item.id === matchedCard.dataset.id).name}</strong><span>${cards.find(item => item.id === matchedCard.dataset.id).desc}</span>`;
        matchedCard.querySelector('.card-front').append(detail);
      }
    });

    matchedPairs += 1;
    firstCard = null;
    updateStats();
    if (matchedPairs === difficultyConfig[currentDifficulty].pairs) setTimeout(showCompleteModal, 650);
  } else {
    locked = true;
    mismatchTimeoutId = setTimeout(() => {
      firstCard.classList.remove('is-face-up');
      secondCard.classList.remove('is-face-up');
      firstCard = null;
      locked = false;
      mismatchTimeoutId = null;
    }, 850);
  }
}

function openPauseModal() {
  modalMode = 'game';
  isPaused = true;
  modalTitle.textContent = '잠시 쉬어가세요';
  modalMessage.textContent = '게임은 그대로 멈춰 있습니다.';
  modalResult.classList.add('hidden');
  modalPrimary.textContent = '이어하기';
  modalSecondary.textContent = '그만하기';
  modal.classList.remove('hidden');
}

function showCompleteModal() {
  stopTimer();
  modalMode = 'game';
  isPaused = true;
  modalTitle.textContent = 'All Clear';
  modalMessage.textContent = '모든 신령의 기억을 찾아냈습니다.';
  modalResult.innerHTML = `<div><strong>${moves}</strong><span>이동</span></div><div><strong>${formatTime(elapsedSeconds)}</strong><span>시간</span></div><div><strong>${matchedPairs}/${difficultyConfig[currentDifficulty].pairs}</strong><span>매칭</span></div>`;
  modalResult.classList.remove('hidden');
  modalPrimary.textContent = '다시하기';
  modalSecondary.textContent = '메인으로';
  modal.classList.remove('hidden');
}

function closeModal() { modal.classList.add('hidden'); isPaused = false; }
function goToDifficulty() { stopTimer(); closeModal(); showScreen('difficulty'); }
function goHome() { stopTimer(); closeModal(); showScreen('start'); }

/* === 이벤트 리스너 === */
document.querySelector('#start-button').addEventListener('click', () => showScreen('difficulty'));
document.querySelector('#difficulty-back').addEventListener('click', () => showScreen('start'));
document.querySelectorAll('[data-difficulty]').forEach(button => button.addEventListener('click', () => beginGame(button.dataset.difficulty)));
document.querySelector('#pause-button').addEventListener('click', openPauseModal);
document.querySelector('#game-back').addEventListener('click', openPauseModal);
document.querySelector('#restart-button').addEventListener('click', () => createBoard(currentDifficulty));

modalPrimary.addEventListener('click', () => {

  // 도감 모달일 때
  if (modalMode === 'gallery') {
    closeModal();
    modalSecondary.classList.remove('hidden');
    return;
  }

  // 게임 완료 모달일 때
  if (!modalResult.classList.contains('hidden')) {
    closeModal();
    beginGame(currentDifficulty);
    return;
  }

  // 일시정지 모달일 때
  closeModal();
});

modalSecondary.addEventListener('click', () => { 
  if (modalResult.classList.contains('hidden')) goToDifficulty(); 
  else goHome(); 
});


/* === 도감(Gallery) 관련 코드 수정 === */

function initGallery() {
  const galleryGrid = document.querySelector('#gallery-grid');
  galleryGrid.innerHTML = ''; 
  
  yokaiData.forEach(yokai => {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.innerHTML = `
      <img src="${yokai.image}" alt="${yokai.name}">
      <h3>${yokai.name}</h3>
    `;
    
    // 카드를 클릭했을 때 그림과 커진 글씨가 모달창에 뜨도록 설정
    item.addEventListener('click', () => {
      modalMode = 'gallery';
      modalSecondary.classList.add('hidden');
      modalTitle.textContent = yokai.name;
      modalMessage.textContent = yokai.desc;
      modalResult.classList.add('hidden');
      modalPrimary.textContent = '확인';
      modalSecondary.classList.add('hidden'); // '그만하기' 버튼 숨기기
      
      // 모달창 제목(h2) 위에 이미지가 없으면 추가하고, 있으면 이미지를 바꿔치기
      let modalImg = modal.querySelector('.modal-gallery-img');
      if (!modalImg) {
        modalImg = document.createElement('img');
        modalImg.className = 'modal-gallery-img';
        modalTitle.before(modalImg); // h2 태그 바로 위에 이미지 삽입
      }
      modalImg.src = yokai.image;
      modalImg.alt = yokai.name;

      modal.classList.remove('hidden');
    });

    galleryGrid.appendChild(item);
  });
}

// 메인 화면에서 '신령·요괴 도감 보러가기' 버튼 클릭 시
document.querySelector('#gallery-button').addEventListener('click', () => {
  initGallery(); 
  showScreen('gallery'); 
});

// 도감 화면에서 '처음으로(뒤로가기)' 버튼 클릭 시
document.querySelector('#gallery-back').addEventListener('click', () => {
  showScreen('start'); 
});
