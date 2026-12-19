/* Homepage-only GSAP enhancement. Content and routing remain usable without JS. */
(() => {
  'use strict';
  const gsap = window.gsap;
  if (!gsap || !document.body.classList.contains('dx-homepage')) return;
  const cards = Array.from(document.querySelectorAll('.dx-homepage .dx-project-card'));
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    // The two original media-led features settle from a subtle close-up into
    // their actual framing as each first enters the viewport; no hidden text.
    if (!('IntersectionObserver' in window) || navigator.connection?.saveData) return;
    const features = cards.filter(card => card.matches('.dx-card-prompts,.dx-card-games'));
    const active = [];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const art = entry.target.querySelector('.dx-project-art > :first-child');
        if (art && !document.hidden) {
          active.push(gsap.fromTo(art, {scale:1.035}, {
            scale:1, duration:.7, ease:'power3.out', clearProps:'transform'
          }));
        }
      }
    }, {threshold:.25});
    features.forEach(card => observer.observe(card));
    return () => { observer.disconnect(); active.forEach(tween => tween.kill()); features.forEach(card => gsap.set(card.querySelector('.dx-project-art > :first-child'),{clearProps:'transform'})); };
  });
  media.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const listeners = cards.map(card => {
      const arrow = card.querySelector('.dx-card-arrow');
      if (!arrow) return null;
      const inCard = () => gsap.to(arrow,{x:2,y:-2,duration:.19,ease:'power2.out',overwrite:'auto'});
      const outCard = () => gsap.to(arrow,{x:0,y:0,duration:.15,ease:'power2.out',overwrite:'auto',clearProps:'transform'});
      card.addEventListener('pointerenter',inCard);
      card.addEventListener('pointerleave',outCard);
      return () => { card.removeEventListener('pointerenter',inCard); card.removeEventListener('pointerleave',outCard); gsap.killTweensOf(arrow); gsap.set(arrow,{clearProps:'transform'}); };
    });
    return () => listeners.forEach(cleanup => cleanup?.());
  });
})();
