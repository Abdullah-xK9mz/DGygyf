/* ============================================================
   أداة مولّد كلمات السر — JS/tool-password.js
   1) توليد كلمة سر عشوائية
   2) نسخها للحافظة
   ============================================================ */

const passLenRange = document.getElementById('passLen');
const passLenDisplay = document.getElementById('passLenDisplay');
const passOutput = document.getElementById('passOutput');

/* ---------- 1) توليد كلمة سر عشوائية ---------- */
function generatePassword() {
  const len = parseInt(passLenRange.value);
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';
  let res = '';
  for (let i = 0; i < len; i++) {
    res += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  passOutput.textContent = res;
}

/* ---------- 2) نسخها للحافظة ---------- */
function copyPassword() {
  const text = passOutput.textContent;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => alert('تم النسخ إلى الحافظة!'),
      () => alert('المتصفح منع النسخ. انسخها يدويًا.')
    );
  } else {
    alert('المتصفح منع النسخ. انسخها يدويًا.');
  }
}

/* ---------- تشغيل الأحداث ---------- */
passLenRange.addEventListener('input', () => {
  passLenDisplay.textContent = toEnNums(passLenRange.value);
  generatePassword();
});
document.getElementById('passGenBtn').addEventListener('click', generatePassword);
document.getElementById('passCopyBtn').addEventListener('click', copyPassword);

// أول تشغيل
generatePassword();
