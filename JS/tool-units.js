/* ============================================================
   أداة تحويل الوحدات — JS/tool-units.js
   1) بيانات الوحدات
   2) تجهيز قوائم الوحدات
   3) التحويل في الاتجاهين
   ============================================================ */

/* ---------- 1) بيانات الوحدات ---------- */
// كل وحدة معاملها بالنسبة للوحدة الأساسية (متر / كجم)
const unitData = {
  length: { 'سم': 0.01, 'متر': 1, 'كم': 1000, 'إنش': 0.0254 },
  weight: { 'جم': 0.001, 'كجم': 1, 'طن': 1000, 'رطل': 0.453592 },
  temp: ['مئوية', 'فهرنهايت']
};

const unitTypeEl = document.getElementById('unitType');
const unitFromInput = document.getElementById('unitFromInput');
const unitToInput = document.getElementById('unitToInput');
const unitFromSelect = document.getElementById('unitFromSelect');
const unitToSelect = document.getElementById('unitToSelect');

/* ---------- 2) تجهيز قوائم الوحدات ---------- */
function setupUnitOptions() {
  const type = unitTypeEl.value;
  unitFromSelect.innerHTML = '';
  unitToSelect.innerHTML = '';

  const keys = (type === 'temp') ? unitData.temp : Object.keys(unitData[type]);

  keys.forEach(k => {
    unitFromSelect.innerHTML += '<option value="' + k + '">' + k + '</option>';
    unitToSelect.innerHTML += '<option value="' + k + '">' + k + '</option>';
  });

  // الوحدة التانية مختلفة عن الأولى في الأول
  unitToSelect.selectedIndex = 1;
  convertUnits('from');
}

/* ---------- 3) التحويل في الاتجاهين ---------- */
function convertUnits(dir) {
  const type = unitTypeEl.value;
  const from = unitFromSelect.value;
  const to = unitToSelect.value;

  if (dir === 'from') {
    const val = parseFloat(toEnNums(unitFromInput.value)) || 0;

    if (type === 'temp') {
      const res = (from === 'مئوية' && to === 'فهرنهايت') ? (val * 9 / 5) + 32
                : (from === 'فهرنهايت' && to === 'مئوية') ? (val - 32) * 5 / 9
                : val;
      unitToInput.value = toEnNums(Number(res.toFixed(2)));
    } else {
      const base = val * unitData[type][from];
      const res = base / unitData[type][to];
      unitToInput.value = toEnNums(Number(res.toFixed(4)));
    }

  } else {
    const val = parseFloat(toEnNums(unitToInput.value)) || 0;

    if (type === 'temp') {
      const res = (to === 'مئوية' && from === 'فهرنهايت') ? (val * 9 / 5) + 32
                : (to === 'فهرنهايت' && from === 'مئوية') ? (val - 32) * 5 / 9
                : val;
      unitFromInput.value = toEnNums(Number(res.toFixed(2)));
    } else {
      const base = val * unitData[type][to];
      const res = base / unitData[type][from];
      unitFromInput.value = toEnNums(Number(res.toFixed(4)));
    }
  }
}

/* ---------- تشغيل الأحداث ---------- */
unitTypeEl.addEventListener('change', setupUnitOptions);
unitFromInput.addEventListener('input', () => convertUnits('from'));
unitToInput.addEventListener('input', () => convertUnits('to'));
unitFromSelect.addEventListener('change', () => convertUnits('from'));
unitToSelect.addEventListener('change', () => convertUnits('from'));

// أول تشغيل
setupUnitOptions();
