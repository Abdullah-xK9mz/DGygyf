/* ============================================================
   الملف المشترك لكل صفحات الأدوات — JS/shared.js
   1) تحويل الأرقام العربية إلى إنجليزية
   2) حساب الفرق الدقيق بين تاريخين (سنين / شهور / أيام)
   3) نافذة اختيار التاريخ (بتستخدمها حاسبة العمر وفرق التواريخ)
   ============================================================ */

/* ---------- 1) تحويل الأرقام إلى إنجليزية إجبارياً ---------- */
function toEnNums(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
}

/* ---------- 2) الفرق الدقيق بين تاريخين ---------- */

// بيضيف شهور على تاريخ مع مراعاة آخر الشهر (31 يناير + شهر = آخر فبراير)
function addMonthsClamped(date, months) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

// بيرجع الفرق: أكبر عدد سنين، ثم أكبر عدد شهور، والباقي أيام
function diffYMD(from, to) {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  if (start > end) return diffYMD(end, start);

  let years = end.getFullYear() - start.getFullYear();
  let anchor = addMonthsClamped(start, years * 12);
  if (anchor > end) {
    years--;
    anchor = addMonthsClamped(start, years * 12);
  }

  let months = 0;
  while (addMonthsClamped(anchor, months + 1) <= end) {
    months++;
  }

  const lastAnchor = addMonthsClamped(anchor, months);
  const days = Math.round((end - lastAnchor) / 86400000);
  return { years: years, months: months, days: days };
}

/* ---------- 3) نافذة اختيار التاريخ ---------- */

// قيمة كل خانة تاريخ في الصفحة (بتتخزن هنا عشان النافذة تشتغل مع أي أداة)
const pickerValues = { age: null, diffStart: null, diffEnd: null };

// الـ input اللي بيعرض التاريخ في كل حالة
const pickerInputIds = {
  age: 'ageInputDisplay',
  diffStart: 'diffStartDisplay',
  diffEnd: 'diffEndDisplay'
};

// عنوان النافذة في كل حالة
const pickerTitles = {
  age: 'تحديد تاريخ الميلاد',
  diffStart: 'تحديد التاريخ الأول',
  diffEnd: 'تحديد التاريخ الثاني'
};

let currentPickerTarget = null;

// فتح النافذة
function openPickerModal(target) {
  currentPickerTarget = target;

  const now = new Date();
  const currentDate = pickerValues[target];

  document.getElementById('pickerModalTitle').textContent = pickerTitles[target] || 'تحديد التاريخ';

  if (!currentDate) {
    document.getElementById('pDay').value = toEnNums(now.getDate());
    document.getElementById('pMonth').value = toEnNums(now.getMonth() + 1);
    document.getElementById('pYear').value = toEnNums(target === 'age' ? now.getFullYear() - 20 : now.getFullYear());
  } else {
    document.getElementById('pDay').value = toEnNums(currentDate.getDate());
    document.getElementById('pMonth').value = toEnNums(currentDate.getMonth() + 1);
    document.getElementById('pYear').value = toEnNums(currentDate.getFullYear());
  }

  clampPickerDay();
  document.getElementById('pickerModal').style.display = 'flex';
}

function closePickerModal() {
  document.getElementById('pickerModal').style.display = 'none';
}

// عدد أيام الشهر المختار
function pickerDaysInMonth() {
  const m = parseInt(toEnNums(document.getElementById('pMonth').value)) || 1;
  const y = parseInt(toEnNums(document.getElementById('pYear').value)) || 2000;
  return new Date(y, m, 0).getDate();
}

// لو اليوم أكبر من أيام الشهر، نرجّعه لآخر يوم فيه
function clampPickerDay() {
  const dayEl = document.getElementById('pDay');
  const maxDay = pickerDaysInMonth();
  dayEl.max = maxDay;
  if ((parseInt(toEnNums(dayEl.value)) || 1) > maxDay) {
    dayEl.value = toEnNums(maxDay);
  }
}

// أزرار + و -
function adjustPickerVal(type, delta) {
  if (type === 'day') {
    const el = document.getElementById('pDay');
    const maxDay = pickerDaysInMonth();
    let val = (parseInt(toEnNums(el.value)) || 1) + delta;
    if (val < 1) val = maxDay;
    if (val > maxDay) val = 1;
    el.value = toEnNums(val);

  } else if (type === 'month') {
    const el = document.getElementById('pMonth');
    let val = (parseInt(toEnNums(el.value)) || 1) + delta;
    if (val < 1) val = 12;
    if (val > 12) val = 1;
    el.value = toEnNums(val);
    clampPickerDay();

  } else if (type === 'year') {
    const el = document.getElementById('pYear');
    let val = (parseInt(toEnNums(el.value)) || 2000) + delta;
    el.value = toEnNums(val);
    clampPickerDay();
  }
}

// زر "محو"
function clearPickerDate() {
  pickerValues[currentPickerTarget] = null;
  document.getElementById(pickerInputIds[currentPickerTarget]).value = '';
  closePickerModal();
  if (typeof onPickerDateChange === 'function') onPickerDateChange(currentPickerTarget);
}

// زر "تعيين"
function confirmPickerDate() {
  const d = parseInt(toEnNums(document.getElementById('pDay').value));
  const m = parseInt(toEnNums(document.getElementById('pMonth').value));
  const y = parseInt(toEnNums(document.getElementById('pYear').value));

  if (!d || !m || !y || d < 1 || d > 31 || m < 1 || m > 12 || y < 1900) {
    alert('يرجى إدخال تاريخ صحيح');
    return;
  }

  const newDate = new Date(y, m - 1, d);

  // نتأكد إن التاريخ موجود فعلاً (مثلاً 31/2 مش موجود)
  if (newDate.getFullYear() !== y || newDate.getMonth() !== m - 1 || newDate.getDate() !== d) {
    alert('التاريخ غير صحيح');
    closePickerModal();
    return;
  }

  pickerValues[currentPickerTarget] = newDate;
  document.getElementById(pickerInputIds[currentPickerTarget]).value = toEnNums(y + '/' + m + '/' + d);

  closePickerModal();
  if (typeof onPickerDateChange === 'function') onPickerDateChange(currentPickerTarget);
}
