/*
   Ferhat Kozmetik — özel efektler
   1. Mühürlü davetiye açılışı + altın damla hero
   2. Özel altın imleç
   3. Altın toz parçacıkları
   4. Kayan şerit
*/

/* ---------- 1. Açılış: mühürlü davetiye ----------
   Mühre basınca zarf adım adım açılır; "Maison'a Girin" ile
   perde kalkar. Aynı oturumda ikinci kez gösterilmez. */
(function davetiye() {
   const perde = document.getElementById('davet');
   const bitir = () => document.body.classList.add('davet-bitti');
   if (!perde) { bitir(); return; }

   if (sessionStorage.getItem('ferhat-davet')) {
      perde.remove();
      bitir();
      return;
   }

   const zarf = document.getElementById('zarf');
   const muhur = document.getElementById('muhur');
   const gir = document.getElementById('davetGir');
   const hizli = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   const bekle = ms => new Promise(coz => setTimeout(coz, hizli ? 0 : ms));

   document.body.style.overflow = 'hidden';
   muhur.focus({ preventScroll: true });

   muhur.addEventListener('click', async () => {
      zarf.classList.add('kirildi');
      await bekle(450);
      zarf.classList.add('acik');
      await bekle(800);
      zarf.classList.add('cikti');
      await bekle(1000);
      zarf.classList.add('onde');
      await bekle(500);
      gir.focus({ preventScroll: true });
   });

   function kapat() {
      sessionStorage.setItem('ferhat-davet', '1');
      perde.classList.add('bitti');
      document.body.style.overflow = '';
      window.scrollTo(0, 0);
      bitir();
      setTimeout(() => perde.remove(), 1200);
   }

   gir.addEventListener('click', kapat);
   document.getElementById('davetGec').addEventListener('click', kapat);
   document.addEventListener('keydown', function esc(olay) {
      if (olay.key === 'Escape' && document.body.contains(perde)) {
         kapat();
         document.removeEventListener('keydown', esc);
      }
   });
})();

/* ---------- 1b. Hero: altın damla ----------
   Açılış animasyonu tamamen CSS'te. Burada yalnızca kaydırma
   ilerlemesi p (0 → 1) aşamalara bölünüp CSS'e yazılır:
   yazılar kalkar → şişe çizilir → kapak kalkar → damla düşer
   → şişe dolar → kapak kapanır → parfüm adı belirir. */
(function damlaHero() {
   const bolum = document.querySelector('.damla-hero');
   if (!bolum) return;
   const aralik = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

   function guncelle() {
      const kutu = bolum.getBoundingClientRect();
      const p = aralik(-kutu.top / (kutu.height - innerHeight), 0, 1);
      const deger = {
         cik: aralik(p, 0, 0.2),
         ciz: aralik(p, 0.14, 0.38),
         kapak: aralik(p, 0.34, 0.42) - aralik(p, 0.74, 0.82),
         dus: aralik(p, 0.42, 0.56),
         dolum: aralik(p, 0.54, 0.78),
         son: aralik(p, 0.78, 0.92)
      };
      Object.entries(deger).forEach(([ad, d]) => bolum.style.setProperty('--' + ad, d.toFixed(3)));
      bolum.classList.toggle('kalkti', deger.cik > 0.5);
      bolum.classList.toggle('doldu', deger.son > 0.6);
   }

   let bekliyor = false;
   window.addEventListener('scroll', () => {
      if (bekliyor) return;
      bekliyor = true;
      requestAnimationFrame(() => { guncelle(); bekliyor = false; });
   }, { passive: true });
   window.addEventListener('resize', guncelle);
   guncelle();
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

/* ---------------------------------------------------------
   HİKÂYE: KİMYAGERİN DEFTERİ
   Kaydırma 8 parçaya bölünür: çift parçalarda bir yaprak
   çevrilir, tek parçalarda (mobilde) kamera sol sayfadan
   sağ sayfaya kayar. Görünen sayfalara .gorunur verilir,
   yazılar mürekkep gibi belirir.
   --------------------------------------------------------- */
(function kimyagerDefteri() {
   const bolum = document.querySelector('.defter');
   if (!bolum) return;

   const kitap = document.getElementById('kitap');
   const yapraklar = [...kitap.querySelectorAll('.yaprak:not(.son)')];
   const sonYaprak = kitap.querySelector('.yaprak.son');
   const adimlar = bolum.querySelectorAll('.defter-adim li');
   const mobil = window.matchMedia('(max-width: 760px)');
   const PARCA = 8;
   const yumusat = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
   const sinir = x => Math.min(1, Math.max(0, x));

   // Her sayfadaki yazılara sıra numarası ver (sırayla belirsinler)
   kitap.querySelectorAll('.yuz').forEach(yuz =>
      yuz.querySelectorAll('.yaz').forEach((el, i) => el.style.setProperty('--sira', i)));

   let oncekiDurum = -1;

   function guncelle() {
      const kutu = bolum.getBoundingClientRect();
      const yol = kutu.height - window.innerHeight;
      const oran = sinir(-kutu.top / yol);
      const parca = oran * (PARCA + 0.6);

      let kay = -0.5;
      let durum = 0;
      yapraklar.forEach((yaprak, i) => {
         const p = yumusat(sinir(parca - 2 * i));
         const q = yumusat(sinir(parca - 2 * i - 1));
         yaprak.style.setProperty('--p', p.toFixed(4));
         yaprak.style.setProperty('--golge', Math.sin(p * Math.PI).toFixed(3));
         // Çevrilmemiş yapraklarda öndeki üstte, çevrilmişlerde sondaki üstte
         yaprak.style.zIndex = p > 0 && p < 1 ? 50 : p >= 0.5 ? 10 + i : 10 + yapraklar.length - i;
         if (p >= 0.5) durum = i + 1;
         kay += mobil.matches ? p - q : i === 0 ? p * 0.5 : 0;
      });
      if (mobil.matches) kay = Math.min(0.5, Math.max(-0.5, kay));
      kitap.style.setProperty('--kay', kay.toFixed(4));
      kitap.style.setProperty('--acik', yumusat(sinir(parca)).toFixed(3));

      if (durum === oncekiDurum) return;
      oncekiDurum = durum;

      // Açık olan iki sayfa: önceki yaprağın arkası + sıradaki yaprağın önü
      kitap.querySelectorAll('.yuz').forEach(y => y.classList.remove('gorunur'));
      if (durum > 0) yapraklar[durum - 1].querySelector('.arka').classList.add('gorunur');
      (yapraklar[durum] || sonYaprak).querySelector('.on').classList.add('gorunur');
      adimlar.forEach((li, i) => li.classList.toggle('aktif', i === durum));
   }

   window.addEventListener('scroll', guncelle, { passive: true });
   window.addEventListener('resize', guncelle);
   guncelle();
})();

/* ---------------------------------------------------------
   HİKÂYE: HAMMADDE ATLASI
   Hammaddeler gerçek boylam/enlemleriyle tutulur ve
   eşdikdörtgen bir ağa yerleştirilir (boylam → x, enlem → y).
   --------------------------------------------------------- */
(function hammaddeAtlasi() {
   const harita = document.getElementById('atlasHarita');
   if (!harita) return;
   const izgara = document.getElementById('atlasIzgara');
   const kart = document.getElementById('atlasKart');

   // Haritanın kapsadığı alan
   const BAT = -25, DOG = 105, KUZ = 58, GUN = -28;
   const x = boylam => (boylam - BAT) / (DOG - BAT);
   const y = enlem => (KUZ - enlem) / (KUZ - GUN);

   const HAMMADDELER = [
      { ad: 'Damask Gülü', latin: 'Rosa damascena', yer: 'Isparta, Türkiye', boy: 30.5, en: 37.8, yon: 'alt',
        hasat: 'Mayıs – Haziran', foto: '1531874824027-2a0d33bd6338',
        metin: 'Isparta gülü şafakta elle toplanır ve aynı gün damıtılır. Bal ve baharat dokunuşlu, derin bir gül.',
        parfumler: ["L'Or de Nuit", 'Rose Céleste', 'Velours Rouge', 'Rubis'] },
      { ad: 'Safran', latin: 'Crocus sativus', yer: 'Safranbolu, Türkiye', boy: 32.7, en: 41.25, yon: 'ust',
        hasat: 'Ekim – Kasım', foto: '1760982685713-09d7212b84d1',
        metin: 'Her çiçekten yalnızca üç tel çıkar. Deri ve bal kokulu, altın parıltılı bir sıcaklık verir.',
        parfumler: ["L'Or de Nuit", 'Or Liquide'] },
      { ad: 'Yasemin', latin: 'Jasminum grandiflorum', yer: 'Grasse, Fransa', boy: 6.9, en: 43.7, yon: 'sol',
        hasat: 'Ağustos – Ekim', foto: '1781707533179-9c296c975a04',
        metin: 'Parfümcülüğün başkentinden. Gece açan beyaz çiçekler, kokuları en yoğunken sabaha karşı toplanır.',
        parfumler: ['Nuit Blanche'] },
      { ad: 'İris', latin: 'Iris pallida', yer: 'Floransa, İtalya', boy: 11.25, en: 43.8, yon: 'ust',
        hasat: 'Temmuz', foto: '1776372294959-e78a71c2af84',
        metin: 'Kökleri üç yıl toprakta, üç yıl kurumada bekler. Pudralı ve kadifemsi; dünyanın en değerli hammaddelerinden.',
        parfumler: ["Jardin d'Hiver", 'Iris Poudré'] },
      { ad: 'Bergamot', latin: 'Citrus bergamia', yer: 'Calabria, İtalya', boy: 16.3, en: 39.0, yon: 'sag',
        hasat: 'Kasım – Mart', foto: '1528632735386-3bb3ead106f3',
        metin: 'Kabuğu soğuk sıkımla işlenir. Parfümün ilk saniyelerindeki ışıltılı, ferah açılışı verir.',
        parfumler: ["Soie d'Or"] },
      { ad: 'Labdanum Amberi', latin: 'Cistus ladanifer', yer: 'Endülüs, İspanya', boy: -4.7, en: 37.4, yon: 'sol',
        hasat: 'Haziran – Ağustos', foto: '1782192496614-d2e98e5f96e0',
        metin: 'Yaz sıcağında dallarda biriken reçine. Amber akorlarının sıcak, reçinemsi kalbidir.',
        parfumler: ['Ambre Noir', 'Ambre Soie', 'Encens Royal', 'Belle Rose'] },
      { ad: 'Vanilya', latin: 'Vanilla planifolia', yer: 'Madagaskar', boy: 47.5, en: -18.9, yon: 'sag',
        hasat: 'Haziran – Ağustos', foto: '1682482198446-4cbf92f85a4b',
        metin: 'Çiçekleri tek tek elle tozlaştırılır, kapsüller aylarca güneşte kurutulur. Kremsi ve tatlı bir dip notası.',
        parfumler: ['Feu Sacré', 'Ambre Soie'] },
      { ad: 'Sandal Ağacı', latin: 'Santalum album', yer: 'Mysore, Hindistan', boy: 76.6, en: 12.3, yon: 'sag',
        hasat: 'Yıl boyu', foto: '1702001145743-094b0b7ead51',
        metin: 'Ağacın özü otuz yılda olgunlaşır. Sütlü, yumuşak ve uzun süre tende kalan bir odunsu nota.',
        parfumler: ['Nuit Blanche', 'Rubis'] },
      { ad: 'Ud', latin: 'Aquilaria malaccensis', yer: 'Assam, Hindistan', boy: 92.9, en: 26.2, yon: 'ust',
        hasat: 'Yıl boyu', foto: '1736506159893-22cca29b8018',
        metin: 'Ağacın yarasını iyileştirirken ürettiği koyu reçine. “Sıvı altın” denen, dumanlı ve derin bir koku.',
        parfumler: ["L'Or de Nuit", 'Feu Sacré', 'Or Liquide', 'Minuit'] }
   ];

   /* Enlem/boylam ağı */
   const ns = 'http://www.w3.org/2000/svg';
   const cizgi = (x1, y1, x2, y2, sinif) => {
      const l = document.createElementNS(ns, 'line');
      Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => l.setAttribute(k, v));
      if (sinif) l.setAttribute('class', sinif);
      izgara.appendChild(l);
   };
   const yazi = (metin, px, py, hiza) => {
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', px); t.setAttribute('y', py);
      if (hiza) t.setAttribute('text-anchor', hiza);
      t.textContent = metin;
      izgara.appendChild(t);
   };
   for (let b = -15; b <= 105; b += 15) {
      cizgi(x(b) * 1200, 0, x(b) * 1200, 640);
      yazi(Math.abs(b) + '°' + (b < 0 ? 'B' : b > 0 ? 'D' : ''), x(b) * 1200 + 5, 628);
   }
   for (let e = -15; e <= 45; e += 15) {
      cizgi(0, y(e) * 640, 1200, y(e) * 640, e === 0 ? 'ekvator' : '');
      yazi(e === 0 ? 'EKVATOR' : Math.abs(e) + '°' + (e > 0 ? 'K' : 'G'), 10, y(e) * 640 - 6);
   }

   /* Noktalar */
   HAMMADDELER.forEach((h, i) => {
      const nokta = document.createElement('button');
      nokta.type = 'button';
      nokta.className = 'atlas-nokta';
      nokta.dataset.yon = h.yon;
      nokta.style.left = (x(h.boy) * 100) + '%';
      nokta.style.top = (y(h.en) * 100) + '%';
      nokta.style.setProperty('--gecikme', (i * 0.3) + 's');
      nokta.setAttribute('aria-label', `${h.ad}, ${h.yer}`);
      nokta.innerHTML = `<i></i><span>${h.ad}<small>${h.yer.split(',')[0]}</small></span>`;
      nokta.addEventListener('click', () => sec(i));
      harita.appendChild(nokta);
   });

   function sec(i) {
      const h = HAMMADDELER[i];
      harita.querySelectorAll('.atlas-nokta').forEach((n, j) => n.classList.toggle('secili', j === i));
      kart.innerHTML = `
         <img src="https://images.unsplash.com/photo-${h.foto}?w=720&h=450&fit=crop&q=75&auto=format" alt="${h.ad}">
         <div class="atlas-kart-ic">
            <p class="atlas-kart-yer">${h.yer}</p>
            <h3>${h.ad}</h3>
            <p class="atlas-kart-latin">${h.latin}</p>
            <p class="atlas-kart-metin">${h.metin}</p>
            <p class="atlas-kart-hasat"><span>Hasat</span><b>${h.hasat}</b></p>
            <p class="atlas-kart-parfum">Bu notayı taşıyan parfümler</p>
            <div class="atlas-kart-parfumler">
               ${h.parfumler.map(p => `<a href="koleksiyon.html#parfum" lang="fr">${p}</a>`).join('')}
            </div>
         </div>`;
      // Kart animasyonunu her seçimde yeniden oynat
      kart.style.animation = 'none';
      void kart.offsetWidth;
      kart.style.animation = '';
   }

   sec(0);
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

/* ---------------------------------------------------------
   ATÖLYE: KOKU ORGU
   Üç raf (üst, kalp, dip) ve her rafta altı esans. Bir esansa
   basınca o rafın seçimi olur, şişeye o renkte bir katman
   dolar. Üç nota da seçilince ziyaretçiye özel formül kartı
   oluşur: ad, numara, koku karakteri ve fiyat seçimlerden
   hesaplanır.
   --------------------------------------------------------- */
(function kokuOrgu() {
   const raflarKutu = document.getElementById('orgRaflar');
   if (!raflarKutu) return;

   const secimlerKutu = document.getElementById('orgSecimler');
   const formulKutu = document.getElementById('orgFormul');
   const damla = document.getElementById('orgDamla');

   // fr: formül adında kullanılan Fransızca karşılık; fiyat: esansın katkısı (₺)
   const RAFLAR = [
      { kat: 'ust', no: '01', ad: 'Üst Notalar', not: 'İlk izlenim', esanslar: [
         { ad: 'Bergamot',    aile: 'Narenciye', renk: '#E3C24A', fr: 'Bergamote', fiyat: 900 },
         { ad: 'Safran',      aile: 'Baharatlı', renk: '#C8551E', fr: 'Safran',    fiyat: 2400 },
         { ad: 'Pembe Biber', aile: 'Baharatlı', renk: '#D9677A', fr: 'Poivre',    fiyat: 1100 },
         { ad: 'Neroli',      aile: 'Çiçeksi',   renk: '#F1DDA6', fr: 'Néroli',    fiyat: 1600 },
         { ad: 'Lavanta',     aile: 'Aromatik',  renk: '#9C8AC9', fr: 'Lavande',   fiyat: 800 },
         { ad: 'Limon',       aile: 'Narenciye', renk: '#EEDB5C', fr: 'Citron',    fiyat: 700 }
      ]},
      { kat: 'kalp', no: '02', ad: 'Kalp Notaları', not: 'Kokunun ruhu', esanslar: [
         { ad: 'Damask Gülü', aile: 'Çiçeksi',   renk: '#C2405A', fr: 'Rose',       fiyat: 2600 },
         { ad: 'Yasemin',     aile: 'Çiçeksi',   renk: '#F0E2BE', fr: 'Jasmin',     fiyat: 2300 },
         { ad: 'İris',        aile: 'Pudralı',   renk: '#A99BD0', fr: 'Iris',       fiyat: 3200 },
         { ad: 'Tuberoz',     aile: 'Çiçeksi',   renk: '#EADBCB', fr: 'Tubéreuse',  fiyat: 2100 },
         { ad: 'Tarçın',      aile: 'Baharatlı', renk: '#9E5A2E', fr: 'Cannelle',   fiyat: 1200 },
         { ad: 'Menekşe',     aile: 'Pudralı',   renk: '#7E5AA8', fr: 'Violette',   fiyat: 1500 }
      ]},
      { kat: 'dip', no: '03', ad: 'Dip Notalar', not: 'Tende kalan iz', esanslar: [
         { ad: 'Ud',      aile: 'Odunsu',  renk: '#4A2A1A', fr: 'Noire',       fiyat: 4800 },
         { ad: 'Amber',   aile: 'Amber',   renk: '#C88A2E', fr: "d'Ambre",     fiyat: 2200 },
         { ad: 'Vanilya', aile: 'Gurme',   renk: '#E3C79A', fr: 'de Vanille',  fiyat: 1800 },
         { ad: 'Sandal',  aile: 'Odunsu',  renk: '#B98B5E', fr: 'de Santal',   fiyat: 2600 },
         { ad: 'Misk',    aile: 'Pudralı', renk: '#E6DACA', fr: 'Blanche',     fiyat: 1400 },
         { ad: 'Paçuli',  aile: 'Odunsu',  renk: '#5E4B2C', fr: 'Sauvage',     fiyat: 1300 }
      ]}
   ];
   const TABAN_FIYAT = 8500;   // Extrait de Parfum · 50 ml, el işçiliği dahil

   const secim = { ust: null, kalp: null, dip: null };

   /* --- Rafları çiz --- */
   let sira = 0;
   raflarKutu.innerHTML = RAFLAR.map(raf => `
      <div class="org-raf" data-kat="${raf.kat}">
         <p class="org-raf-baslik"><b>${raf.no}</b>${raf.ad} · ${raf.not}<em></em></p>
         <div class="org-sira">
            ${raf.esanslar.map((e, i) => {
               // Yay: ortadaki şişeler alçakta, kenardakiler yukarıda
               const yay = Math.pow(i - 2.5, 2) * -2.4;
               return `
               <button type="button" class="org-esans" data-kat="${raf.kat}" data-i="${i}"
                       style="--renk:${e.renk};--yay:${yay.toFixed(1)}px;--sira:${sira++}"
                       aria-label="${raf.ad}: ${e.ad}">
                  <span class="esans-cam"><i></i></span>
                  <span class="esans-ad">${e.ad}</span>
                  <span class="esans-aile">${e.aile}</span>
               </button>`;
            }).join('')}
         </div>
      </div>`).join('');

   raflarKutu.addEventListener('click', olay => {
      const esansDugme = olay.target.closest('.org-esans');
      if (!esansDugme) return;
      const raf = RAFLAR.find(r => r.kat === esansDugme.dataset.kat);
      const esans = raf.esanslar[esansDugme.dataset.i];
      if (secim[raf.kat] === esans) return;
      secim[raf.kat] = esans;
      damlat(esans.renk);
      guncelle();
   });

   function damlat(renk) {
      damla.style.setProperty('--renk', renk);
      damla.classList.remove('dus');
      void damla.getBoundingClientRect();
      damla.classList.add('dus');
   }

   function guncelle() {
      const ilkBos = RAFLAR.find(r => !secim[r.kat]);

      RAFLAR.forEach(raf => {
         const e = secim[raf.kat];
         const rafKutu = raflarKutu.querySelector(`.org-raf[data-kat="${raf.kat}"]`);
         rafKutu.classList.toggle('dolu', !!e);
         rafKutu.classList.toggle('sirada', ilkBos === raf);
         rafKutu.querySelector('em').textContent = e ? e.ad : '';
         rafKutu.querySelectorAll('.org-esans').forEach(d =>
            d.classList.toggle('secili', e && raf.esanslar[d.dataset.i] === e));

         const katman = document.querySelector(`.org-katman[data-kat="${raf.kat}"]`);
         katman.classList.toggle('dolu', !!e);
         if (e) katman.style.setProperty('--renk', e.renk);
      });

      const tamam = !ilkBos;
      secimlerKutu.hidden = tamam;
      formulKutu.hidden = !tamam;

      if (!tamam) {
         secimlerKutu.innerHTML = RAFLAR.map(raf => {
            const e = secim[raf.kat];
            return `
               <p class="org-secim${e ? '' : ' bos'}" style="--renk:${e ? e.renk : 'transparent'}">
                  <i></i><span>${raf.ad}</span><b>${e ? e.ad : 'seçilmedi'}</b>
               </p>`;
         }).join('');
         return;
      }
      formulYaz();
   }

   function formulYaz() {
      const { ust, kalp, dip } = secim;
      // Aynı seçim hep aynı numarayı versin
      const indeks = RAFLAR.map(r => r.esanslar.indexOf(secim[r.kat]));
      const numara = String(1000 + indeks[0] * 37 + indeks[1] * 211 + indeks[2] * 1297).padStart(4, '0');
      const aileler = [...new Set([kalp.aile, dip.aile, ust.aile])].join(' · ');
      const fiyat = TABAN_FIYAT + ust.fiyat + kalp.fiyat + dip.fiyat;

      formulKutu.innerHTML = `
         <p class="formul-no">N° ${numara} · FORMULE PRIVÉE</p>
         <h2 class="formul-ad" lang="fr">${kalp.fr} ${dip.fr}</h2>
         <p class="formul-tur">Extrait de Parfum · 50 ml</p>
         <p class="formul-karakter">${aileler}</p>
         <ul class="formul-notalar">
            <li><span>Üst</span><b>${ust.ad}</b></li>
            <li><span>Kalp</span><b>${kalp.ad}</b></li>
            <li><span>Dip</span><b>${dip.ad}</b></li>
         </ul>
         <p class="formul-fiyat">${fiyat.toLocaleString('tr-TR')} ₺</p>
         <div class="formul-butonlar">
            <button type="button" class="salon-buton" data-sepete data-ad="${kalp.fr} ${dip.fr}" data-tur="Formule Privée N° ${numara} · 50 ml" data-fiyat="${fiyat}">Sepete Ekle</button>
            <a class="btn-cam" href="ayricaliklar.html#gravur">Adınızla Gravürletin</a>
            <button type="button" class="link-kesfet" id="orgYeniden">Yeniden Besteleyin</button>
         </div>`;

      document.getElementById('orgYeniden').addEventListener('click', () => {
         secim.ust = secim.kalp = secim.dip = null;
         guncelle();
      });
   }

   guncelle();
})();

/* ---------- 8. Gravür stüdyosu ----------
   Yazılan metin şişedeki SVG yazısına aktarılır; yazı tipi,
   kutu ve kurdele seçimleri sahnenin data- değerlerine yazılır. */
(function gravur() {
   const pencere = document.getElementById('gravur');
   const giris = document.getElementById('gravurGiris');
   if (!pencere || !giris) return;
   const yazi = document.getElementById('gravurYazi');
   const sayac = document.getElementById('gravurSayac');
   const sahne = document.getElementById('gravurSahne');
   const onayYazi = document.getElementById('gravurOnayYazi');

   // Uzun metin etiketten taşmasın: genişlik 104 birimi aşarsa sıkıştır
   function sigdir() {
      yazi.removeAttribute('textLength');
      if (yazi.getComputedTextLength() > 104) {
         yazi.setAttribute('textLength', 104);
         yazi.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
   }

   function parlat() {
      yazi.classList.remove('parla');
      void yazi.getBBox(); // animasyonu yeniden başlatmak için
      yazi.classList.add('parla');
   }

   giris.addEventListener('input', () => {
      yazi.textContent = giris.value.trim() || 'Adınız';
      sigdir();
      sayac.textContent = giris.value.length + ' / ' + giris.maxLength;
      onayYazi.textContent = '';
      parlat();
   });

   pencere.querySelectorAll('.secenekler').forEach(grup => {
      grup.addEventListener('click', olay => {
         const secenek = olay.target.closest('.secenek');
         if (!secenek) return;
         grup.querySelectorAll('.secenek').forEach(s => s.classList.toggle('aktif', s === secenek));
         sahne.dataset[grup.dataset.ayar] = secenek.dataset.deger;
         sigdir();
      });
   });

   document.getElementById('gravurOnay').addEventListener('click', () => {
      const metin = giris.value.trim() || 'Adınız';
      onayYazi.textContent = `“${metin}” siparişinize not edildi.`;
      parlat();
   });

   /* Pencereyi aç / kapat */
   function ac() {
      if (pencere.open) return;
      pencere.showModal();
      sigdir();
      parlat();
   }

   function kapat() {
      pencere.close();
      if (location.hash === '#gravur') history.replaceState(null, '', location.pathname + location.search);
   }

   document.getElementById('gravurKapat').addEventListener('click', kapat);
   // Pencerenin dışına (karartılmış alana) tıklayınca kapanır
   pencere.addEventListener('click', olay => { if (olay.target === pencere) kapat(); });

   document.addEventListener('click', olay => {
      const bag = olay.target.closest('a[href="#gravur"], a[href="ayricaliklar.html#gravur"]');
      if (!bag) return;
      olay.preventDefault();
      ac();
   });

   // Başka sayfadan "ayricaliklar.html#gravur" ile gelindiyse
   if (location.hash === '#gravur') {
      window.addEventListener('load', () => setTimeout(ac, 300));
   }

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

/* ---------------------------------------------------------
   AYRICALIKLAR: HEDİYE KUTUSU RİTÜELİ
   Bölümün kaydırılma oranı (0–1) aşamalara bölünür:
   kurdele → kapak → ipek kâğıt → dört kart sırayla yükselir.
   Kartlar kutunun içinden çıkıp üstte bir sıra (dar
   ekranda 2×2) halinde yerine oturur.
   --------------------------------------------------------- */
(function hediyeKutusu() {
   const bolum = document.querySelector('.kutu-rituel');
   if (!bolum) return;

   const sahne = bolum.querySelector('.kutu-sabit');
   const kutu = bolum.querySelector('.kutu');
   const kartlar = [...bolum.querySelectorAll('.ayricalik-kart')];
   const adim = document.getElementById('kutuAdim');
   const ADIMLAR = [['01', 'İpek kurdele'], ['02', 'Lake kapak'], ['03', 'İpek kâğıt'], ['04', 'Dört ayrıcalık']];
   let sonAdim = -1;

   // a ile b arasında 0 → 1 (dışında sabit)
   const aralik = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
   const yumusak = t => 1 - Math.pow(1 - t, 3);

   function guncelle() {
      const kutuBolum = bolum.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -kutuBolum.top / (kutuBolum.height - window.innerHeight)));

      const kurdele = aralik(p, 0.05, 0.22);
      const kapak = aralik(p, 0.22, 0.37);
      const kagit = aralik(p, 0.36, 0.46);
      const baslik = aralik(p, 0.40, 0.48);
      bolum.style.setProperty('--kurdele', kurdele.toFixed(3));
      bolum.style.setProperty('--kapak', kapak.toFixed(3));
      bolum.style.setProperty('--kagit', kagit.toFixed(3));
      bolum.style.setProperty('--baslik', baslik.toFixed(3));

      const simdiki = kurdele < 1 ? 0 : kapak < 1 ? 1 : kagit < 1 ? 2 : 3;
      if (simdiki !== sonAdim) {
         sonAdim = simdiki;
         adim.innerHTML = `<b>${ADIMLAR[simdiki][0]}</b><span>${ADIMLAR[simdiki][1]}</span>`;
      }

      /* Kartlar: kutudan çıkış ve yerleşim */
      const sahneKutu = sahne.getBoundingClientRect();
      const k = kutu.getBoundingClientRect();
      const kutuUst = k.top - sahneKutu.top;
      const dar = window.innerWidth < 760;
      const sutun = dar ? 2 : 4;
      const kartGen = kartlar[0].offsetWidth;
      const kartYuk = Math.max(...kartlar.map(kart => kart.offsetHeight));
      const bosluk = dar ? 12 : 28;
      const satir = Math.ceil(kartlar.length / sutun);

      // Başlık çubuğunun altı ile kutunun üstü arasındaki alana sığdır
      const alanUst = dar ? 150 : 100;
      const alanAlt = kutuUst + (kapak >= 1 ? k.height * 0.15 : 0) - 16;
      const gerekenYuk = satir * kartYuk + (satir - 1) * bosluk;
      const olcek = Math.min(1, (alanAlt - alanUst) / gerekenYuk);
      const baslangicY = alanUst + ((alanAlt - alanUst) - gerekenYuk * olcek) / 2;

      kartlar.forEach((kart, i) => {
         const t = yumusak(aralik(p, 0.46 + i * 0.1, 0.62 + i * 0.1));
         const sut = i % sutun, sat = Math.floor(i / sutun);
         const hedefX = (sut - (sutun - 1) / 2) * (kartGen + bosluk) * olcek;
         const hedefY = baslangicY + sat * (kartYuk + bosluk) * olcek - kartYuk * (1 - olcek) / 2;
         const cikisY = kutuUst + k.height * 0.25 - kartYuk / 2;
         // Kutunun içinden yükselirken hafif yay çizer
         const x = hedefX * t;
         const y = cikisY + (hedefY - cikisY) * t - Math.sin(t * Math.PI) * 30;
         const s = (0.25 + 0.75 * t) * olcek;
         kart.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
         kart.style.opacity = Math.min(1, t * 2.2).toFixed(3);
         kart.style.pointerEvents = t > 0.95 ? 'auto' : 'none';
      });
   }

   window.addEventListener('scroll', guncelle, { passive: true });
   window.addEventListener('resize', guncelle);
   window.addEventListener('load', guncelle);
   guncelle();
})();
