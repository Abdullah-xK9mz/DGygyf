/* ============================================================
   أداة فرق التواريخ — JS/tool-date-diff.js
   بنستخدم نافذة اختيار التاريخ والفرق الدقيق من JS/shared.js
   ============================================================ */

const dateDiffOutput = document.getElementById('dateDiffOutput');

// بتتنادى من shared.js بعد اختيار أي تاريخ أو محوه
function onPickerDateChange(target) {
  if (target === 'diffStart' || target === 'diffEnd') calcDateDiff();
}

function calcDateDiff() {
  const start = pickerValues.diffStart;
  const end = pickerValues.diffEnd;

  if (!start || !end) {
    dateDiffOutput.textContent = 'اختر التاريخين لرؤية الفارق التفصيلي';
    return;
  }

  let d1 = new Date(start);
  let d2 = new Date(end);

  // نرتّبهم من الأقدم للأحدث
  if (d1 > d2) {
    const temp = d1;
    d1 = d2;
    d2 = temp;
  }

  const diff = diffYMD(d1, d2);

  const startDay = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const endDay = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate());
  const totalDays = Math.round(Math.abs(endDay - startDay) / (1000 * 60 * 60 * 24));

  dateDiffOutput.innerHTML =
    '• الفارق بالتفصيل: <span class="en-num" dir="ltr">' + toEnNums(diff.years) + '</span> سنة و '
    + '<span class="en-num" dir="ltr">' + toEnNums(diff.months) + '</span> شهر و '
    + '<span class="en-num" dir="ltr">' + toEnNums(diff.days) + '</span> يوم<br>'
    + '• إجمالي عدد الأيام: <span class="en-num" dir="ltr">' + toEnNums(totalDays.toLocaleString('en-US')) + '</span> يوم';
}

/* ---------- تشغيل الأحداث ---------- */
document.getElementById('diffStartTrigger').addEventListener('click', () => openPickerModal('diffStart'));
document.getElementById('diffEndTrigger').addEventListener('click', () => openPickerModal('diffEnd'));

document.getElementById('pDayUp').addEventListener('click', () => adjustPickerVal('day', 1));
document.getElementById('pDayDown').addEventListener('click', () => adjustPickerVal('day', -1));
document.getElementById('pMonthUp').addEventListener('click', () => adjustPickerVal('month', 1));
document.getElementById('pMonthDown').addEventListener('click', () => adjustPickerVal('month', -1));
document.getElementById('pYearUp').addEventListener('click', () => adjustPickerVal('year', 1));
document.getElementById('pYearDown').addEventListener('click', () => adjustPickerVal('year', -1));
document.getElementById('pickerSet').addEventListener('click', confirmPickerDate);
document.getElementById('pickerClear').addEventListener('click', clearPickerDate);
document.getElementById('pickerCancel').addEventListener('click', closePickerModal);
