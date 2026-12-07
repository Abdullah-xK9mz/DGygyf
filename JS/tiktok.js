/* ============================================================
   صفحة TikTok Downloader — JS/tiktok.js
   1) اللصق من الحافظة
   2) تشغيل التحميل على الروابط
   3) جلب بيانات الرابط من السيرفر
   4) بناء كارت الصور / كارت الفيديو
   5) تحميل الملفات
   6) كارت الخطأ
   7) معاينة الفيديو والصورة
   ============================================================ */

const linksInput = document.getElementById('linksInput');
const resultsContainer = document.getElementById('results');
const loader = document.getElementById('loader');
const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');

/* ---------- 1) اللصق من الحافظة ---------- */
async function pasteFromClipboard() {
  linksInput.focus();

  let text = '';
  try {
    if (navigator.clipboard && navigator.clipboard.readText) {
      text = await navigator.clipboard.readText();
    }
  } catch (err) {
    text = '';
  }

  if (text) {
    linksInput.value = linksInput.value ? linksInput.value.trim() + '\n' + text.trim() : text.trim();
    return;
  }

  alert('المتصفح منع اللصق. الصق الرابط يدويًا بـ Ctrl+V');
}

/* ---------- 2) تشغيل التحميل على الروابط ---------- */
async function processLinks() {
  const input = linksInput.value.trim();

  if (!input) {
    alert('من فضلك ادخل رابط واحد على الأقل');
    return;
  }

  let links = input.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  if (links.length > 5) {
    alert('تم تحديد أول 5 روابط فقط بناءً على الحد الأقصى');
    links = links.slice(0, 5);
  }

  resultsContainer.innerHTML = '';
  loader.style.display = 'block';

  for (let i = 0; i < links.length; i++) {
    await fetchTikTokData(links[i]);
  }

  loader.style.display = 'none';
}

/* ---------- 3) جلب بيانات الرابط من السيرفر ---------- */
async function fetchTikTokData(url) {
  try {
    const response = await fetch('https://www.tikwm.com/api/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'url': url, 'hd': 1 })
    });

    const resData = await response.json();

    if (resData.code === 0 && resData.data) {
      const item = resData.data;
      if (item.images && item.images.length > 0) {
        resultsContainer.appendChild(buildImagesCard(item));
      } else {
        resultsContainer.appendChild(buildVideoCard(item));
      }
    } else {
      showErrorCard(url, 'تعذر جلب البيانات، تأكد من صحة الرابط');
    }
  } catch (err) {
    showErrorCard(url, 'حدث خطأ أثناء الاتصال بالسيرفر');
  }
}

/* ---------- 4) بناء كارت الصور / كارت الفيديو ---------- */

// الهيدر المشترك (صورة الغلاف + العنوان)
function buildCardHeader(cover, title, onClickCover) {
  const header = document.createElement('div');
  header.className = 'card-header';

  const thumb = document.createElement('img');
  thumb.className = 'thumb';
  thumb.src = cover;
  thumb.alt = 'غلاف';
  if (onClickCover) thumb.addEventListener('click', onClickCover);
  header.appendChild(thumb);

  const titleBox = document.createElement('div');
  titleBox.className = 'card-title';
  titleBox.innerHTML = title;
  header.appendChild(titleBox);

  return header;
}

// كارت ألبوم صور
function buildImagesCard(item) {
  const card = document.createElement('div');
  card.className = 'card';

  card.appendChild(buildCardHeader(
    item.cover,
    '<strong>[ألبوم صور] (' + item.images.length + ' صور)</strong><br>' + (item.title || 'بدون عنوان'),
    () => openModal(item.cover)
  ));

  const note = document.createElement('div');
  note.className = 'card-subtitle';
  note.textContent = 'اختر الصور للتحميل:';
  card.appendChild(note);

  const gallery = document.createElement('div');
  gallery.className = 'images-gallery';

  item.images.forEach((imgUrl, index) => {
    const box = document.createElement('div');
    box.className = 'image-item';

    const img = document.createElement('img');
    img.src = imgUrl;
    img.alt = 'صورة ' + (index + 1);
    img.addEventListener('click', () => openModal(imgUrl));
    box.appendChild(img);

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'btn-action';
    dlBtn.textContent = 'تنزيل';
    dlBtn.addEventListener('click', () => downloadFile(imgUrl, 'tiktok_image_' + (index + 1) + '.jpeg', dlBtn));
    box.appendChild(dlBtn);

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn-action btn-preview';
    prevBtn.textContent = '🔍 معاينة';
    prevBtn.addEventListener('click', () => openModal(imgUrl));
    box.appendChild(prevBtn);

    gallery.appendChild(box);
  });

  card.appendChild(gallery);
  return card;
}

// كارت فيديو
function buildVideoCard(item) {
  const musicUrl = item.music || (item.music_info && item.music_info.play);
  const card = document.createElement('div');
  card.className = 'card';

  card.appendChild(buildCardHeader(
    item.cover,
    '<strong>[فيديو]</strong><br>' + (item.title || 'بدون عنوان')
  ));

  const actions = document.createElement('div');
  actions.className = 'actions-group';

  const videoBtn = document.createElement('button');
  videoBtn.type = 'button';
  videoBtn.className = 'btn-action';
  videoBtn.textContent = '🎬 تحميل فيديو';
  videoBtn.addEventListener('click', () => downloadFile(item.play, 'tiktok_video.mp4', videoBtn));
  actions.appendChild(videoBtn);

  if (musicUrl) {
    const audioBtn = document.createElement('button');
    audioBtn.type = 'button';
    audioBtn.className = 'btn-action btn-audio';
    audioBtn.textContent = '🎵 تحميل صوت';
    audioBtn.addEventListener('click', () => downloadFile(musicUrl, 'tiktok_audio.mp3', audioBtn));
    actions.appendChild(audioBtn);
  }

  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.className = 'btn-action btn-preview';
  previewBtn.textContent = '👁️ معاينة';
  actions.appendChild(previewBtn);

  card.appendChild(actions);

  const videoContainer = document.createElement('div');
  videoContainer.className = 'video-container';
  videoContainer.style.display = 'none';
  card.appendChild(videoContainer);

  previewBtn.addEventListener('click', () => toggleVideoPreview(previewBtn, videoContainer, item.play));

  return card;
}

/* ---------- 5) تحميل الملفات ---------- */
async function downloadFile(fileUrl, fileName, btnElement) {
  if (!btnElement.dataset.originalLabel) {
    btnElement.dataset.originalLabel = btnElement.innerText;
  }
  const originalLabel = btnElement.dataset.originalLabel;

  btnElement.innerText = 'جاري... ⏳';
  btnElement.disabled = true;

  const restoreButton = () => {
    btnElement.innerText = originalLabel;
    btnElement.disabled = false;
    btnElement.classList.remove('downloaded');
  };

  try {
    const response = await fetch(fileUrl);
    const blob = await response.blob();

    const blobUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = blobUrl;
    a.download = fileName;

    document.body.appendChild(a);
    a.click();

    window.URL.revokeObjectURL(blobUrl);
    document.body.removeChild(a);

    btnElement.innerText = 'تم ✅';
    btnElement.classList.add('downloaded');
    setTimeout(restoreButton, 3000);
  } catch (error) {
    window.open(fileUrl, '_blank');
    btnElement.innerText = 'مقدرناش ننزّل';
    setTimeout(restoreButton, 3000);
  }
}

/* ---------- 6) كارت الخطأ ---------- */
function showErrorCard(url, message) {
  const card = document.createElement('div');
  card.className = 'card error-card';
  card.innerHTML = '❌ <strong>خطأ:</strong> ' + message +
    '<span class="error-url">' + url + '</span>';
  resultsContainer.appendChild(card);
}

/* ---------- 7) معاينة الفيديو والصورة ---------- */
function toggleVideoPreview(btn, container, videoUrl) {
  if (container.style.display === 'none') {
    const video = document.createElement('video');
    video.className = 'preview-video';
    video.controls = true;
    video.autoplay = true;
    video.src = videoUrl;
    container.innerHTML = '';
    container.appendChild(video);
    container.style.display = 'block';
    btn.innerText = '❌ إخفاء';
  } else {
    container.innerHTML = '';
    container.style.display = 'none';
    btn.innerText = '👁️ معاينة';
  }
}

function openModal(imgSrc) {
  modalImage.src = imgSrc;
  imageModal.style.display = 'flex';
}

function closeModal() {
  imageModal.style.display = 'none';
}

/* ---------- تشغيل الأحداث ---------- */
document.getElementById('pasteBtn').addEventListener('click', pasteFromClipboard);
document.getElementById('pasteBtn').addEventListener('touchend', function (e) {
  e.preventDefault();
  pasteFromClipboard();
});

document.getElementById('downloadBtn').addEventListener('click', processLinks);

document.getElementById('modalClose').addEventListener('click', closeModal);
imageModal.addEventListener('click', function (e) {
  if (e.target === this) closeModal();
});
