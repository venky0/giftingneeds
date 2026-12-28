/* Shared by every giftingneeds.org page: phone menu and scroll reveals. */
(function () {
  var burger = document.querySelector('.hd-burger'), sheet = document.querySelector('.sheet');
  if (burger && sheet) burger.addEventListener('click', function () {
    burger.setAttribute('aria-expanded', sheet.classList.toggle('open'));
  });
  var els = document.querySelectorAll('[data-r]');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (e) { io.observe(e); });
})();
