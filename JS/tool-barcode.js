/* ============================================================
   أداة مولّد البار كود — JS/tool-barcode.js
   بنستخدم مكتبة JsBarcode (بتتحمّل من الـ CDN في صفحة الأداة)
   ============================================================ */

const barcodeInput = document.getElementById('barcodeInput');
const barcodeFormat = document.getElementById('barcodeFormat');

function generateBarcode() {
  const text = toEnNums(barcodeInput.value.trim());
  const format = barcodeFormat.value;

  if (!text) {
    alert('يرجى إدخال النص أو الرقم أولاً');
    return;
  }

  // على الكمبيوتر البار كود أعرض وأطول
  const isDesktop = window.innerWidth >= 900;

  try {
    JsBarcode('#barcodeCanvas', text, {
      format: format,
      lineColor: '#000000',
      width: isDesktop ? 3 : 2,
      height: isDesktop ? 130 : 85,
      displayValue: true,
      fontSize: isDesktop ? 18 : 14,
      textMargin: 5
    });
  } catch (e) {
    alert('المدخلات غير متوافقة مع نوع البار كود المختار. تأكد من الصيغة أو عدد الأرقام المطلوبة!');
  }
}

document.getElementById('barcodeBtn').addEventListener('click', generateBarcode);
