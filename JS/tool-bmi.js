/* ============================================================
   أداة مؤشر كتلة الجسم — JS/tool-bmi.js
   BMI = الوزن (كجم) ÷ مربع الطول (متر)
   ============================================================ */

const bmiWeightInput = document.getElementById('bmiWeight');
const bmiHeightInput = document.getElementById('bmiHeight');
const bmiOutput = document.getElementById('bmiOutput');

function calculateBMI() {
  const w = parseFloat(toEnNums(bmiWeightInput.value));
  const h = parseFloat(toEnNums(bmiHeightInput.value)) / 100;

  if (!w || !h) {
    bmiOutput.textContent = 'أدخل الوزن والطول';
    return;
  }

  const bmi = (w / (h * h)).toFixed(1);

  let status = '';
  if (bmi < 18.5) status = 'نقص وزن';
  else if (bmi < 25) status = 'وزن طبيعي';
  else if (bmi < 30) status = 'زيادة وزن';
  else status = 'سمنة';

  bmiOutput.innerHTML = 'المؤشر: <span class="en-num" dir="ltr">' + toEnNums(bmi) + '</span> — (' + status + ')';
}

bmiWeightInput.addEventListener('input', calculateBMI);
bmiHeightInput.addEventListener('input', calculateBMI);

// أول تشغيل
calculateBMI();
