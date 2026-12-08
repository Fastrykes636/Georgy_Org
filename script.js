const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', isOpen);
  menuButton.textContent = isOpen ? '×' : '☰';
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = '☰';
  });
});

document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('joinForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = encodeURIComponent('Заявка в шахматный кружок E2-E4');
  const body = encodeURIComponent(
    `Здравствуйте! Хочу записаться в шахматный кружок E2-E4.\n\n` +
    `Имя: ${data.get('name')}\n` +
    `Группа: ${data.get('group') || 'Не указана'}\n` +
    `Контакт: ${data.get('contact')}\n` +
    `Уровень: ${data.get('level')}\n`
  );

  // Укажи здесь рабочую почту руководителя кружка.
  const clubEmail = 'УКАЖИТЕ_ПОЧТУ_РУКОВОДИТЕЛЯ';
  if (clubEmail === 'УКАЖИТЕ_ПОЧТУ_РУКОВОДИТЕЛЯ') {
    document.getElementById('formMessage').textContent =
      'Форма заполнена. Чтобы отправка работала, открой script.js и укажи почту руководителя вместо УКАЖИТЕ_ПОЧТУ_РУКОВОДИТЕЛЯ.';
    return;
  }
  window.location.href = `mailto:${clubEmail}?subject=${subject}&body=${body}`;
});
