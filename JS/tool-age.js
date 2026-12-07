/* ============================================================
   أداة حاسبة العمر — JS/tool-age.js
   بنستخدم نافذة اختيار التاريخ اللي في JS/shared.js
   ============================================================ */

const ageOutput = document.getElementById('ageOutput');

// بتتنادى من shared.js بعد اختيار التاريخ أو محوه
function onPickerDateChange(target) {
  if (target === 'age') calculateAge();
}

function calculateAge() {
  const birth = pickerValues.age;
  if (!birth) {
    ageOutput.textContent = 'اختر تاريخ ميلادك';
    return;
  }

  const today = new Date();
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (birth > now) {
    ageOutput.textContent = 'تاريخ الميلاد لا يمكن أن يكون في المستقبل!';
    return;
  }

  const diff = diffYMD(birth, now);

  ageOutput.innerHTML = 'العمر: <span class="en-num" dir="ltr">' + toEnNums(diff.years) + '</span> سنة، و '
    + '<span class="en-num" dir="ltr">' + toEnNums(diff.months) + '</span> شهر، و '
    + '<span class="en-num" dir="ltr">' + toEnNums(diff.days) + '</span> يوم';
}

/* ---------- تشغيل الأحداث ---------- */
document.getElementById('ageTrigger').addEventListener('click', () => openPickerModal('age'));

// أزرار نافذة التاريخ
document.getElementById('pDayUp').addEventListener('click', () => adjustPickerVal('day', 1));
document.getElementById('pDayDown').addEventListener('click', () => adjustPickerVal('day', -1));
document.getElementById('pMonthUp').addEventListener('click', () => adjustPickerVal('month', 1));
document.getElementById('pMonthDown').addEventListener('click', () => adjustPickerVal('month', -1));
document.getElementById('pYearUp').addEventListener('click', () => adjustPickerVal('year', 1));
document.getElementById('pYearDown').addEventListener('click', () => adjustPickerVal('year', -1));
document.getElementById('pickerSet').addEventListener('click', confirmPickerDate);
document.getElementById('pickerClear').addEventListener('click', clearPickerDate);
document.getElementById('pickerCancel').addEventListener('click', closePickerModal);
