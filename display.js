(() => {
 const header = document.querySelector('header');
 const update = () => header.classList.toggle('fixed', scrollY > 50);
 addEventListener('scroll', update, {passive:true});
 update();
 const pairs = [...document.querySelectorAll('.pair')];
 document.querySelectorAll('[data-move]').forEach(button => {
  button.addEventListener('click', () => {
   const index = (pairs.findIndex(pair => !pair.hidden) + Number(button.dataset.move) + pairs.length) % pairs.length;
   pairs.forEach((pair,i) => pair.hidden = i !== index);
   document.querySelector('.controls span').textContent = '0' + (index + 1) + ' / 03';
  });
 });
 document.querySelector('[data-jump]')?.addEventListener('click', () => location.hash = 'zones');
 if (document.body.matches('.day')) {
   const photos = {ivanovo:63,vologda:64,kostroma:65,yaroslavl:66,arhangelsk:67,cherepovets:68,rybinsk:69,petrozavodsk:70,vladimir:71};
   for (const link of document.querySelectorAll('.city')) {
     const pic = new Image();
     pic.alt = '';
     pic.loading = 'lazy';
     pic.src = 'p'+photos[link.pathname.split('/')[1]]+'.webp';
     link.prepend(pic);
   }
 }
})();
