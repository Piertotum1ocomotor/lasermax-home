(() => {
 const header = document.querySelector('header');
 const update = () => header.classList.toggle('fixed', scrollY > 50);
 addEventListener('scroll', update, {passive:true});
 update();
})();
