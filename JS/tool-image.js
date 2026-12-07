/* ============================================================
   أداة تحويل الصور و ICO — JS/tool-image.js
   1) اختيار الصورة ومعاينتها
   2) إظهار/إخفاء اختيار حجم الأيقونة
   3) التحويل والتحميل
   ============================================================ */

let loadedConverterImg = null;

const imgDropzone = document.getElementById('imgDropzone');
const imgFileInput = document.getElementById('imgConverterInput');
const imgFormatSelect = document.getElementById('imgTargetFormat');
const icoSizeGroup = document.getElementById('icoSizeGroup');

/* ---------- 1) اختيار الصورة ومعاينتها ---------- */
function handleConverterImageSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  document.getElementById('imgConvLabel').innerText = 'تم اختيار: ' + file.name;

  const reader = new FileReader();
  reader.onload = function (evt) {
    const img = new Image();
    img.onload = function () {
      loadedConverterImg = img;
      document.getElementById('imgConvPreview').src = img.src;
      document.getElementById('imgConvPreviewBox').style.display = 'block';
    };
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
}

/* ---------- 2) إظهار/إخفاء اختيار حجم الأيقونة ---------- */
function toggleIcoSizes() {
  icoSizeGroup.style.display = (imgFormatSelect.value === 'ico') ? 'block' : 'none';
}

/* ---------- 3) التحويل والتحميل ---------- */
function processImageConversion() {
  if (!loadedConverterImg) {
    alert('يرجى اختيار صورة أولاً!');
    return;
  }

  const format = imgFormatSelect.value;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (format === 'ico') {
    // ملف ICO: بنرسم الصورة بمقاس الأيقونة جوه مربع
    const size = parseInt(document.getElementById('icoDimension').value) || 32;
    canvas.width = size;
    canvas.height = size;

    const icoScale = Math.min(size / loadedConverterImg.width, size / loadedConverterImg.height);
    const icoW = Math.max(1, Math.round(loadedConverterImg.width * icoScale));
    const icoH = Math.max(1, Math.round(loadedConverterImg.height * icoScale));
    ctx.drawImage(loadedConverterImg, Math.round((size - icoW) / 2), Math.round((size - icoH) / 2), icoW, icoH);

    canvas.toBlob(function (blob) {
      const reader = new FileReader();
      reader.onloadend = function () {
        const pngBytes = new Uint8Array(reader.result);

        // رأس ملف ICO (22 بايت) + الصورة نفسها بصيغة PNG
        const icoHeader = new Uint8Array([
          0, 0,
          1, 0,
          1, 0,
          size >= 256 ? 0 : size,
          size >= 256 ? 0 : size,
          0,
          0,
          1, 0,
          32, 0,
          pngBytes.length & 0xFF,
          (pngBytes.length >> 8) & 0xFF,
          (pngBytes.length >> 16) & 0xFF,
          (pngBytes.length >> 24) & 0xFF,
          22, 0, 0, 0
        ]);

        const icoBlob = new Blob([icoHeader, pngBytes], { type: 'image/x-icon' });
        const url = URL.createObjectURL(icoBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'icon_' + size + 'x' + size + '.ico';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      };
      reader.readAsArrayBuffer(blob);
    }, 'image/png');

  } else {
    // صيغ عادية: بنحول بنفس أبعاد الصورة الأصلية
    canvas.width = loadedConverterImg.width;
    canvas.height = loadedConverterImg.height;

    if (format === 'jpeg' || format === 'jpg') {
      // الخلفية بيضا للـ JPG عشان الشفافية تتحول لون سليم
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(loadedConverterImg, 0, 0);

    const mimeType = 'image/' + format;
    const dataUrl = canvas.toDataURL(mimeType, 0.92);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'converted_image.' + format;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}

/* ---------- تشغيل الأحداث ---------- */
imgDropzone.addEventListener('click', () => imgFileInput.click());
imgFileInput.addEventListener('change', handleConverterImageSelect);
imgFormatSelect.addEventListener('change', toggleIcoSizes);
document.getElementById('convertBtn').addEventListener('click', processImageConversion);

// في الأول بنخفي اختيار حجم الأيقونة لو الصيغة مش ICO
toggleIcoSizes();
