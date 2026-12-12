# نظام كاشير سيكشونال

نظام كاشير لمحل سيكشونال للتطريز. يشتغل من أي متصفح.

- يشتغل على Firebase. أول مرة يفتح يطلب تسوي حساب المدير.
- قواعد الحماية في `firestore.rules` (تنلصق في Firebase Console ← Firestore ← Rules).
- مصدر الكود في `src/app.html`. بعد أي تعديل شغّل `python3 build.py` عشان يتحدث `index.html`.
- التفاصيل والخطة في [HANDOFF.md](HANDOFF.md).
