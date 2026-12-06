// Nowy dział: plik w folderze dzialy/ w tym samym formacie co anatomia.js
// oraz jedna linia na liście poniżej. Ekrany nie wymagają zmian.
window.QUIZ_SUBJECTS = window.QUIZ_SUBJECTS || [];
window.QUIZ_SUBJECT_FILES = [
  "dzialy/anatomia.js",
  "dzialy/fizjologia.js"
];
window.QUIZ_SUBJECT_FILES.forEach(function (file) {
  document.write('<script src="' + file + '"><\/script>');
});
