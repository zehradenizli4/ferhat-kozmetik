/*
   Ferhat Kozmetik — özel efektler
   1. Altın Damla açılış animasyonu
   2. Özel altın imleç
*/

/* ---------- 1. Açılış animasyonu ---------- */
(function acilis() {
   const perde = document.getElementById('acilis');
   if (!perde) return;

   // Aynı oturumda ikinci kez gösterme; hareket istemeyenlere hiç gösterme
   const gorulduMu = sessionStorage.getItem('ferhat-acilis');
   const hareketAzalt = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

   if (gorulduMu || hareketAzalt) {
      perde.remove();
      return;
   }

   document.body.style.overflow = 'hidden';

   setTimeout(() => {
      perde.classList.add('bitti');
      document.body.style.overflow = '';
      sessionStorage.setItem('ferhat-acilis', '1');
      setTimeout(() => perde.remove(), 1000);
   }, 3400);
})();

/* ---------- 2. Özel imleç ---------- */
(function imlec() {
   // Dokunmatik cihazlarda çalışma
   if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

   const halka = document.getElementById('imlec');
   const nokta = document.getElementById('imlecNokta');
   if (!halka || !nokta) return;

   let fareX = -100, fareY = -100;   // farenin gerçek yeri
   let halkaX = -100, halkaY = -100; // halkanın yeri (geriden gelir)

   window.addEventListener('mousemove', e => {
      fareX = e.clientX;
      fareY = e.clientY;
      nokta.style.transform = `translate(${fareX}px, ${fareY}px)`;
      document.body.classList.add('imlec-aktif');
   });

   document.addEventListener('mouseleave', () => document.body.classList.remove('imlec-aktif'));
   window.addEventListener('mousedown', () => document.body.classList.add('imlec-basili'));
   window.addEventListener('mouseup', () => document.body.classList.remove('imlec-basili'));

   // Link, buton ve form alanlarının üstünde halkayı büyüt
   const hedefler = 'a, button, input, textarea, .collection-item';
   document.addEventListener('mouseover', e => {
      if (e.target.closest(hedefler)) document.body.classList.add('imlec-uzerinde');
   });
   document.addEventListener('mouseout', e => {
      if (e.target.closest(hedefler)) document.body.classList.remove('imlec-uzerinde');
   });

   // Halka her karede fareye %15 yaklaşır: yumuşak, gecikmeli takip
   function ciz() {
      halkaX += (fareX - halkaX) * 0.15;
      halkaY += (fareY - halkaY) * 0.15;
      halka.style.transform = `translate(${halkaX}px, ${halkaY}px)`;
      requestAnimationFrame(ciz);
   }
   ciz();
})();
