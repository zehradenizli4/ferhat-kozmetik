/*
   Ferhat Kozmetik — özel efektler
   1. Altın Damla açılış animasyonu
   2. Özel altın imleç
   3. Altın toz parçacıkları
   4. Kayan şerit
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

/* ---------- 3. Altın toz parçacıkları ----------
   Hero'da yavaşça yükselen altın zerreler.
   Fare yaklaşınca zerreler kaçar, şişe hafifçe fareye döner. */
(function altinToz() {
   const tuval = document.getElementById('altinToz');
   if (!tuval) return;
   const ctx = tuval.getContext('2d');
   const alan = tuval.parentElement;
   const sise = alan.querySelector('.hero-sise');
   const oran = window.devicePixelRatio || 1;
   const hareketAzalt = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   let gen, yuk;
   const fare = { x: -9999, y: -9999 };

   function boyutla() {
      gen = tuval.width = tuval.offsetWidth * oran;
      yuk = tuval.height = tuval.offsetHeight * oran;
   }
   boyutla();
   window.addEventListener('resize', boyutla);

   alan.addEventListener('mousemove', e => {
      const kutu = tuval.getBoundingClientRect();
      fare.x = (e.clientX - kutu.left) * oran;
      fare.y = (e.clientY - kutu.top) * oran;
      // Şişe fareye doğru hafifçe eğilir (3D his)
      if (sise) {
         const dx = (e.clientX - kutu.left) / kutu.width - 0.5;
         const dy = (e.clientY - kutu.top) / kutu.height - 0.5;
         sise.style.transform = `perspective(800px) rotateY(${dx * 14}deg) rotateX(${-dy * 10}deg)`;
      }
   });
   alan.addEventListener('mouseleave', () => {
      fare.x = fare.y = -9999;
      if (sise) sise.style.transform = '';
   });

   const zerreler = Array.from({ length: 110 }, () => ({
      x: Math.random() * gen,
      y: Math.random() * yuk,
      r: Math.random() * 1.8 + 0.4,          // büyüklük
      hiz: Math.random() * 0.35 + 0.1,       // yükselme hızı
      faz: Math.random() * Math.PI * 2,      // sallanma ve parıltı için
      parlaklik: Math.random() * 0.6 + 0.3
   }));

   function ciz() {
      ctx.clearRect(0, 0, gen, yuk);
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-gold').trim() || '#C9A96E';

      zerreler.forEach(z => {
         z.y -= z.hiz;
         z.faz += 0.01;
         z.x += Math.sin(z.faz) * 0.3;

         // Fareden kaç
         const dx = z.x - fare.x, dy = z.y - fare.y;
         const uzaklik = Math.hypot(dx, dy);
         if (uzaklik < 130 * oran && uzaklik > 0) {
            z.x += (dx / uzaklik) * 1.6;
            z.y += (dy / uzaklik) * 1.6;
         }

         // Yukarıdan çıkan zerre aşağıdan yeniden doğar
         if (z.y < -5) { z.y = yuk + 5; z.x = Math.random() * gen; }

         ctx.globalAlpha = z.parlaklik * (0.6 + 0.4 * Math.sin(z.faz * 3));
         ctx.beginPath();
         ctx.arc(z.x, z.y, z.r * oran, 0, Math.PI * 2);
         ctx.fill();
      });

      if (!hareketAzalt) requestAnimationFrame(ciz);
   }
   ciz();
})();

/* ---------- 4. Kayan şerit ----------
   İçerik iki kez yazılır; şerit yarı yola gelince başa sarar,
   böylece kesintisiz akar. */
(function kayanSerit() {
   const serit = document.getElementById('kayanSerit');
   if (serit) serit.innerHTML += serit.innerHTML;
})();

/* ---------- 5. Koleksiyon kartları ----------
   Fare kartta gezerken ışığın yeri CSS değişkenine yazılır.
   Filtre düğmeleri kartları türüne göre süzer: önce sönerek
   kaybolurlar, animasyon bitince yerlerinden çıkarılırlar. */
(function koleksiyon() {
   const kartlar = document.querySelectorAll('.urun-kart');
   const dugmeler = document.querySelectorAll('.filtre-dugme');

   kartlar.forEach(kart => {
      kart.addEventListener('pointermove', olay => {
         const kutu = kart.getBoundingClientRect();
         kart.style.setProperty('--mx', (olay.clientX - kutu.left) + 'px');
         kart.style.setProperty('--my', (olay.clientY - kutu.top) + 'px');
      });
   });

   dugmeler.forEach(dugme => {
      dugme.addEventListener('click', () => {
         dugmeler.forEach(d => d.classList.toggle('aktif', d === dugme));
         const secim = dugme.dataset.filtre;

         kartlar.forEach(kart => {
            const goster = secim === 'hepsi' || kart.dataset.tur === secim;
            if (goster) {
               kart.classList.remove('yok');
               requestAnimationFrame(() => kart.classList.remove('gizli'));
            } else {
               kart.classList.add('gizli');
               setTimeout(() => {
                  if (kart.classList.contains('gizli')) kart.classList.add('yok');
               }, 450);
            }
         });
      });
   });
})();