/* ============================================================
   أداة تحويل نص إلى QR — JS/tool-qr.js
   بنستخدم مكتبة QRious (بتتحمّل من الـ CDN في صفحة الأداة)
   ============================================================ */

const qrTextInput = document.getElementById('qrTextInput');
const qrCanvas = document.getElementById('qrCanvas');

function generateQR() {
  const txt = qrTextInput.value.trim();

  if (!txt) {
    qrCanvas.style.display = 'none';
    return;
  }

  // ترميز النص عشان العربي يشتغل
  const utf8Text = unescape(encodeURIComponent(txt));

  // على الكمبيوتر الرمز أكبر
  const qrSize = window.innerWidth >= 900 ? 320 : 220;

  new QRious({
    element: qrCanvas,
    value: utf8Text,
    size: qrSize,
    level: 'H'
  });

  qrCanvas.style.display = 'block';
}

document.getElementById('qrBtn').addEventListener('click', generateQR);
