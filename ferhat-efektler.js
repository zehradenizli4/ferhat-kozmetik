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

/* ---------- 5. Koleksiyon ----------
   Kartlar urunler.js'teki listeden üretilir.
   - Ana sayfada (data-gorunum="vitrin") seçili birkaç ürün gösterilir.
   - Koleksiyon sayfasında tüm ürünler; kategori filtresi, sıralama
     ve adres çubuğundaki #parfum gibi bir işaretle açılış desteklenir.
   Fare kartta gezerken altın ışığın yeri CSS değişkenine yazılır. */
(function koleksiyon() {
   const izgara = document.getElementById('urunIzgara');
   if (!izgara || typeof URUNLER === 'undefined') return;

   // Altın ışık: tek dinleyici tüm kartlara yeter
   izgara.addEventListener('pointermove', olay => {
      const kart = olay.target.closest('.urun-kart');
      if (!kart) return;
      const kutu = kart.getBoundingClientRect();
      kart.style.setProperty('--mx', (olay.clientX - kutu.left) + 'px');
      kart.style.setProperty('--my', (olay.clientY - kutu.top) + 'px');
   });

   if (izgara.dataset.gorunum === 'vitrin') {
      const vitrin = ["L'Or de Nuit", 'Rouge Velours', 'Palette Céleste', 'Teint Soie', 'Ambre Soie'];
      izgara.innerHTML = vitrin
         .map((ad, i) => urunKarti(URUNLER.find(u => u.ad === ad), i === 0))
         .join('');
      return;
   }

   const dugmeler = document.querySelectorAll('.koleksiyon-filtre .filtre-dugme');
   const siralama = document.getElementById('urunSirala');
   const sayac = document.getElementById('urunSayac');
   let secim = 'hepsi';

   // Filtre düğmelerine ürün sayılarını yaz
   dugmeler.forEach(d => {
      const adet = d.dataset.filtre === 'hepsi'
         ? URUNLER.length
         : URUNLER.filter(u => u.kat === d.dataset.filtre).length;
      d.insertAdjacentHTML('beforeend', ` <sup>${adet}</sup>`);
   });

   function ciz() {
      let liste = URUNLER.filter(u => secim === 'hepsi' || u.kat === secim);
      if (siralama.value === 'artan') liste = [...liste].sort((a, b) => a.fiyat - b.fiyat);
      if (siralama.value === 'azalan') liste = [...liste].sort((a, b) => b.fiyat - a.fiyat);
      if (siralama.value === 'yeni') liste = [...liste].sort((a, b) => (b.rozet === 'Yeni') - (a.rozet === 'Yeni'));

      // Kısa bir sönüp yanma geçişiyle yeni kartları yerleştir
      izgara.classList.add('degisiyor');
      setTimeout(() => {
         izgara.innerHTML = liste.map(u => urunKarti(u)).join('');
         sayac.textContent = liste.length + ' ürün';
         izgara.classList.remove('degisiyor');
      }, 250);
   }

   function sec(filtre) {
      secim = filtre;
      dugmeler.forEach(d => d.classList.toggle('aktif', d.dataset.filtre === filtre));
      ciz();
   }

   dugmeler.forEach(d => d.addEventListener('click', () => {
      history.replaceState(null, '', d.dataset.filtre === 'hepsi' ? location.pathname : '#' + d.dataset.filtre);
      sec(d.dataset.filtre);
   }));
   siralama.addEventListener('change', ciz);

   // koleksiyon.html#dudak gibi bir adresle gelindiyse o kategoriyle aç
   const isaret = location.hash.slice(1);
   sec(KATEGORI_ADLARI[isaret] ? isaret : 'hepsi');
   window.addEventListener('hashchange', () => {
      const yeni = location.hash.slice(1);
      if (KATEGORI_ADLARI[yeni]) sec(yeni);
   });
})();
/* ---------- 6. Hikâye ----------
   Manifesto kelimelere bölünür; bölüm ekranda ilerledikçe
   kelimeler sırayla aydınlanır. Fotoğraf hafif paralaks yapar,
   sayaçlar görününce sıfırdan sayar. */
(function hikaye() {
   const manifesto = document.getElementById('manifesto');
   if (!manifesto) return;

   const vurgular = ['kimyagerdi.', 'şiir', 'bilim', 'sanattır.'];
   manifesto.innerHTML = manifesto.textContent.trim().split(/\s+/)
      .map(k => `<span${vurgular.includes(k) ? ' class="vurgu"' : ''}>${k}</span>`)
      .join(' ');
   const kelimeler = manifesto.querySelectorAll('span');
   const foto = document.querySelector('.hikaye-foto.ana img');

   function guncelle() {
      const kutu = manifesto.getBoundingClientRect();
      const ekran = window.innerHeight;
      // Paragraf ekranın altından girip ortasına gelene kadar 0 → 1
      const oran = Math.min(1, Math.max(0, (ekran * 0.9 - kutu.top) / (ekran * 0.55)));
      const yanacak = Math.round(oran * kelimeler.length);
      kelimeler.forEach((k, i) => k.classList.toggle('yandi', i < yanacak));

      if (foto) {
         const f = foto.parentElement.getBoundingClientRect();
         const merkez = (f.top + f.height / 2 - ekran / 2) / ekran;
         foto.style.setProperty('--paralaks', (merkez * -40).toFixed(1) + 'px');
      }
   }
   window.addEventListener('scroll', guncelle, { passive: true });
   guncelle();

   // Sayaçlar: bir kez, ekrana girince say
   const sayaclar = document.querySelectorAll('[data-sayac]');
   const gozcu = new IntersectionObserver(girdiler => {
      girdiler.forEach(girdi => {
         if (!girdi.isIntersecting) return;
         gozcu.unobserve(girdi.target);
         const hedef = +girdi.target.dataset.sayac;
         const ek = girdi.target.dataset.ek || '';
         const sure = 1800;
         const bas = performance.now();
         (function say(simdi) {
            const t = Math.min(1, (simdi - bas) / sure);
            const yumusak = 1 - Math.pow(1 - t, 3);
            girdi.target.textContent = Math.round(hedef * yumusak).toLocaleString('tr-TR') + (t === 1 ? ek : '');
            if (t < 1) requestAnimationFrame(say);
         })(bas);
      });
   }, { threshold: 0.6 });
   sayaclar.forEach(s => gozcu.observe(s));
})();

/* ---------- 7. Koku piramidi ----------
   Uzun bölümün ne kadarının kaydırıldığını 0-1 arası hesaplar,
   --ilerleme değişkenine ve data-asama'ya yazar. */
(function piramit() {
   const bolum = document.querySelector('.piramit');
   if (!bolum) return;

   function guncelle() {
      const kutu = bolum.getBoundingClientRect();
      const yol = kutu.height - window.innerHeight;
      const oran = Math.min(1, Math.max(0, -kutu.top / yol));
      bolum.style.setProperty('--ilerleme', oran.toFixed(3));
      bolum.dataset.asama = oran < 0.02 ? 0 : Math.min(3, Math.floor(oran * 3) + 1);
   }
   window.addEventListener('scroll', guncelle, { passive: true });
   window.addEventListener('resize', guncelle);
   guncelle();
})();
/* ---------- 8. Gravür stüdyosu ----------
   Yazılan metin şişedeki SVG yazısına aktarılır; yazı tipi,
   kutu ve kurdele seçimleri sahnenin data- değerlerine yazılır. */
(function gravur() {
   const giris = document.getElementById('gravurGiris');
   if (!giris) return;
   const yazi = document.getElementById('gravurYazi');
   const sayac = document.getElementById('gravurSayac');
   const sahne = document.getElementById('gravurSahne');

   // Uzun metin etiketten taşmasın: genişlik 104 birimi aşarsa sıkıştır
   function sigdir() {
      yazi.removeAttribute('textLength');
      if (yazi.getComputedTextLength() > 104) {
         yazi.setAttribute('textLength', 104);
         yazi.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
   }

   giris.addEventListener('input', () => {
      yazi.textContent = giris.value.trim() || 'Adınız';
      sigdir();
      sayac.textContent = giris.value.length + ' / ' + giris.maxLength;
      yazi.classList.remove('parla');
      void yazi.getBBox(); // animasyonu yeniden başlatmak için
      yazi.classList.add('parla');
   });

   document.querySelectorAll('.secenekler').forEach(grup => {
      grup.addEventListener('click', olay => {
         const secenek = olay.target.closest('.secenek');
         if (!secenek) return;
         grup.querySelectorAll('.secenek').forEach(s => s.classList.toggle('aktif', s === secenek));
         sahne.dataset[grup.dataset.ayar] = secenek.dataset.deger;
         sigdir();
      });
   });

   document.fonts.ready.then(sigdir);
})();

/* ---------- 9. VIP kartları ----------
   Fare konumu kartın ortasına göre -1..1 aralığına çevrilir;
   kart bu yöne eğilir, parlama fareyi takip eder. */
(function vipKartlari() {
   document.querySelectorAll('.vip-kart').forEach(kart => {
      const ic = kart.querySelector('.vip-ic');

      kart.addEventListener('pointermove', olay => {
         const kutu = kart.getBoundingClientRect();
         const x = (olay.clientX - kutu.left) / kutu.width;
         const y = (olay.clientY - kutu.top) / kutu.height;
         ic.style.setProperty('--egY', ((x - 0.5) * 22).toFixed(1));
         ic.style.setProperty('--egX', ((0.5 - y) * 16).toFixed(1));
         kart.style.setProperty('--mx', (x * 100).toFixed(0) + '%');
         kart.style.setProperty('--my', (y * 100).toFixed(0) + '%');
      });

      kart.addEventListener('pointerleave', () => {
         ic.style.setProperty('--egY', 0);
         ic.style.setProperty('--egX', 0);
      });

      const cevir = () => kart.classList.toggle('cevrildi');
      kart.addEventListener('click', cevir);
      kart.addEventListener('keydown', olay => {
         if (olay.key === 'Enter' || olay.key === ' ') { olay.preventDefault(); cevir(); }
      });
   });
})();