/* =========================================================
   FERHAT KOZMETİK — AYNA (KULİS AYNASI)

   Ampullü bir kulis aynası. İçinde dört farklı ten tonundan
   bir model durur; ziyaretçi kendi tenine en yakın modeli seçer.
   Ürünler alttaki tezgâhta dizilidir.

   Google'ın MediaPipe Face Landmarker modeli yüzde 478 nokta
   bulur. Bu noktalardan dudak, göz kapağı, kirpik çizgisi,
   yanaklar ve yüz ovali gibi bölgeleri çizip seçilen rengi
   portrenin üstüne karıştırarak boyuyoruz.

   Ürünler urunler.js'teki listeden gelir. Ürünün tipine göre
   ("Maskara", "Allık" ...) hangi bölgeye uygulanacağını
   etkiTuru() belirler. Her bölgede aynı anda bir ürün durur;
   böylece ruj, far ve allık birlikte denenebilir.

   Not: Bu dosya bilerek "module" değil, klasik betik. Sayfa
   doğrudan dosyadan (file://) açıldığında tarayıcılar modül
   betiklerini engeller. MediaPipe ise CDN'den import() ile
   sonradan yüklenir; bu her iki durumda da çalışır.
   ========================================================= */

(function () {

const MEDIAPIPE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';

/* Ten tonuna göre modeller. "ten" rengi, fondöten ve pudrada
   bu tene en yakın tonu önermek için kullanılır. */
const MODELLER = [
   { ad: 'Açık',   ten: '#EBC9B0', foto: '1697094458943-7ae0ebf5fde5',
     not: 'Pembe alt tonlu açık ten: gül ve şeftali tonları yüzü aydınlatır.' },
   { ad: 'Buğday', ten: '#DDB596', foto: '1679611978819-f10168367155',
     not: 'Buğday ten: mercan, nude ve altın ışıltı en çok yakışanlar.' },
   { ad: 'Esmer',  ten: '#A9775A', foto: '1609371497456-3a55a205d5eb',
     not: 'Sıcak esmer ten: bronz, kiremit ve bordo tonları derinlik katar.' },
   { ad: 'Koyu',   ten: '#6B4532', foto: '1585890483046-9461ebc1dace',
     not: 'Koyu ten: yoğun pigmentli bordo, erik ve altın tonlar parlar.' }
];
const portreAdresi = m =>
   `https://images.unsplash.com/photo-${m.foto}?w=960&h=1200&fit=crop&crop=faces&q=85`;

/* Yüz haritasındaki nokta numaraları */
const N = {
   dudakDis: [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146],
   dudakIc:  [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95],
   // Göz kapağı: kirpik çizgisi + kaşa doğru kıvrım
   sagKapak: [33, 246, 161, 160, 159, 158, 157, 173, 133, 189, 221, 222, 223, 224, 225, 113],
   solKapak: [263, 466, 388, 387, 386, 385, 384, 398, 362, 413, 441, 442, 443, 444, 445, 342],
   // Üst kirpik çizgisi (dış köşeden iç köşeye)
   sagKirpik: [33, 246, 161, 160, 159, 158, 157, 173, 133],
   solKirpik: [263, 466, 388, 387, 386, 385, 384, 398, 362],
   sagGoz: [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7],
   solGoz: [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249],
   sagKas: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
   solKas: [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],
   yuzOvali: [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377,
              152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
};

/* Ürün tipinden uygulanacak bölgeyi bul */
function etkiTuru(urun) {
   if (urun.kat === 'dudak') return 'dudak';
   if (urun.kat === 'goz') {
      if (/Maskara/i.test(urun.tur)) return 'maskara';
      if (/Eyeliner|Kalem/i.test(urun.tur)) return 'eyeliner';
      return 'far';
   }
   if (/Allık/i.test(urun.tur)) return 'allik';
   if (/Bronz|Kontür/i.test(urun.tur)) return 'bronz';
   if (/Işıltı|Mozaik/i.test(urun.tur)) return 'aydinlatici';
   return 'fondoten';
}

const BOLGE_ADI = {
   dudak: 'Dudak', far: 'Far', maskara: 'Maskara', eyeliner: 'Eyeliner',
   fondoten: 'Ten', allik: 'Allık', bronz: 'Bronzer', aydinlatici: 'Aydınlatıcı'
};

// Çizim sırası: ten katmanları önce, dudak en son
const SIRA = ['fondoten', 'bronz', 'allik', 'aydinlatici', 'far', 'eyeliner', 'maskara', 'dudak'];

const tuval = document.getElementById('aynaTuval');
if (tuval && typeof URUNLER !== 'undefined') baslat();

async function baslat() {
   const ctx = tuval.getContext('2d');
   const durum = document.getElementById('aynaDurum');
   const durumYazi = durum.querySelector('p');
   const urunKutu = document.getElementById('aynaUrunler');
   const tonKutu = document.getElementById('aynaTonlar');
   const tonOneri = document.getElementById('aynaTonOneri');
   const seciliNo = document.getElementById('aynaSeciliNo');
   const seciliAd = document.getElementById('aynaSecili');
   const seciliTur = document.getElementById('aynaSeciliTur');
   const uygulananKutu = document.getElementById('aynaUygulananlar');
   const toplamYazi = document.getElementById('aynaToplam');
   const modelKutu = document.getElementById('aynaModeller');
   const tenNot = document.getElementById('aynaTenNot');
   const yogunluk = document.getElementById('aynaYogunluk');
   const kameraDugme = document.getElementById('aynaKamera');
   const karsilastir = document.getElementById('aynaKarsilastir');

   const denenebilir = URUNLER.filter(u => u.kat === 'dudak' || u.kat === 'goz' || u.kat === 'ten');

   const uygulanan = {};      // bölge -> { urun, renk }
   let seciliUrun = null;
   let aktifKat = 'dudak';
   let model = MODELLER[0];
   let portre = null;
   let yuzBulucu = null;
   let noktalar = null;
   let kaynak = null;
   let kameraAcik = false;
   let onceGoster = false;
   let akis = null;

   ampulleriYak();

   /* --- Kulis ampulleri: aynanın üç kenarına dizilir, sırayla yanar --- */
   function ampulleriYak() {
      const cerceve = document.getElementById('kulisCerceve');
      const yerler = [];
      for (let i = 0; i < 6; i++) yerler.push([0, 6 + i * 17.6]);        // sol kenar
      for (let i = 0; i < 5; i++) yerler.push([18 + i * 16, 0]);          // üst kenar
      for (let i = 0; i < 6; i++) yerler.push([100, 6 + i * 17.6]);      // sağ kenar
      yerler.forEach(([x, y], n) => {
         const ampul = document.createElement('i');
         ampul.className = 'kulis-ampul';
         ampul.style.setProperty('--x', x / 100);
         ampul.style.setProperty('--y', y / 100);
         ampul.style.animationDelay = (0.15 + n * 0.07) + 's';
         cerceve.appendChild(ampul);
      });
   }

   /* --- Ten tonu / model seçimi --- */
   modelKutu.innerHTML = MODELLER.map((m, i) => `
      <button type="button" class="ten-model${i === 0 ? ' secili' : ''}" role="radio"
              aria-checked="${i === 0}" data-i="${i}" style="--ten:${m.ten}">
         <img src="https://images.unsplash.com/photo-${m.foto}?w=120&h=120&fit=crop&crop=faces&q=70" alt="">
         <span>${m.ad}</span>
      </button>`).join('');
   tenNot.textContent = model.not;

   modelKutu.addEventListener('click', async olay => {
      const dugme = olay.target.closest('.ten-model');
      if (!dugme || MODELLER[dugme.dataset.i] === model) return;
      model = MODELLER[dugme.dataset.i];
      modelKutu.querySelectorAll('.ten-model').forEach(d => {
         const secili = d === dugme;
         d.classList.toggle('secili', secili);
         d.setAttribute('aria-checked', secili);
      });
      tenNot.textContent = model.not;

      // Uygulanmış ten ürünleri yeni modelin tenine uyan tona geçer
      SIRA.forEach(b => {
         const u = uygulanan[b];
         if (u && b === 'fondoten') u.renk = enYakinTon(u.urun);
      });
      if (seciliUrun) urunSec(seciliUrun, false);
      guncelle();

      if (kameraAcik) await kamerayiKapat(false);
      await modeliYukle();
   });

   async function modeliYukle() {
      durum.classList.remove('gizli');
      durumYazi.textContent = 'Model hazırlanıyor…';
      const istenenModel = model;
      const resim = await resimYukle(portreAdresi(model));
      if (istenenModel !== model) return;   // bu arada başka model seçildi
      portre = resim;
      kaynak = portre;
      tuval.width = portre.naturalWidth;
      tuval.height = portre.naturalHeight;
      noktalar = yuzBulucu ? (yuzBulucu.detect(portre).faceLandmarks[0] || null) : null;
      if (yuzBulucu) durum.classList.add('gizli');
      ciz();
   }

   /* Fondöten/pudrada modelin tenine en yakın ton */
   function enYakinTon(urun) {
      const ten = hexRgb(model.ten);
      let enIyi = urun.tonlar[0], enAz = Infinity;
      urun.tonlar.forEach(t => {
         const r = hexRgb(t);
         const fark = Math.hypot(r[0] - ten[0], r[1] - ten[1], r[2] - ten[2]);
         if (fark < enAz) { enAz = fark; enIyi = t; }
      });
      return enIyi;
   }

   /* --- Ürün tezgâhı --- */
   function listele(kat) {
      aktifKat = kat;
      document.querySelectorAll('.ayna-sekmeler .filtre-dugme')
         .forEach(s => s.classList.toggle('aktif', s.dataset.kat === kat));
      urunKutu.innerHTML = denenebilir.filter(u => u.kat === kat).map((u, i) => `
         <button type="button" class="ayna-urun tezgah-urun${seciliUrun === u ? ' secili' : ''}" role="option" data-ad="${u.ad}" style="--sira:${i}">
            <span class="tezgah-foto"><img src="https://images.unsplash.com/photo-${u.foto}?w=220&h=220&q=70&auto=format&fit=crop" alt="" loading="lazy"></span>
            <b lang="fr">${u.ad}</b>
            <small>${u.tur}</small>
            <i class="ayna-urun-ton" style="--ton:${u.tonlar[0]}"></i>
         </button>`).join('');
      urunKutu.scrollLeft = 0;
   }

   urunKutu.addEventListener('click', olay => {
      const dugme = olay.target.closest('.ayna-urun');
      if (!dugme) return;
      urunSec(denenebilir.find(u => u.ad === dugme.dataset.ad));
   });

   document.querySelectorAll('.tezgah-ok').forEach(ok => ok.addEventListener('click', () => {
      urunKutu.scrollBy({ left: ok.dataset.yon * urunKutu.clientWidth * 0.8, behavior: 'smooth' });
   }));

   function urunSec(urun, otomatikUygula = true) {
      seciliUrun = urun;
      urunKutu.querySelectorAll('.ayna-urun')
         .forEach(d => d.classList.toggle('secili', d.dataset.ad === urun.ad));
      const sira = denenebilir.filter(u => u.kat === urun.kat).indexOf(urun) + 1;
      seciliNo.textContent = `Seçili · N° ${String(sira).padStart(2, '0')}`;
      seciliAd.textContent = urun.ad;
      seciliTur.textContent = `${urun.tur} · ${urun.fiyat.toLocaleString('tr-TR')} ₺`;

      const bolge = etkiTuru(urun);
      const tenUrunu = bolge === 'fondoten' && urun.tonlar.length > 1;
      const onerilen = tenUrunu ? enYakinTon(urun) : null;
      const aktifRenk = uygulanan[bolge] && uygulanan[bolge].urun === urun ? uygulanan[bolge].renk : null;
      tonKutu.innerHTML = urun.tonlar.map((t, i) =>
         `<button type="button" class="ton-sec${t === aktifRenk ? ' secili' : ''}${t === onerilen ? ' onerilen' : ''}" style="--ton:${t}" data-renk="${t}" aria-label="Ton ${i + 1}${t === onerilen ? ', teninize önerilen' : ''}"></button>`
      ).join('');
      tonOneri.textContent = tenUrunu ? `◆ İşaretli ton ${model.ad.toLowerCase()} tene göre seçildi` : '';

      // Ürüne tıklanınca ilk tonu (ten ürününde tene uyan tonu) hemen uygula
      if (otomatikUygula && !aktifRenk) tonUygula(onerilen || urun.tonlar[0]);
   }

   tonKutu.addEventListener('click', olay => {
      const ton = olay.target.closest('.ton-sec');
      if (!ton || !seciliUrun) return;
      const bolge = etkiTuru(seciliUrun);
      // Aynı tona tekrar basmak o bölgeyi temizler
      if (uygulanan[bolge] && uygulanan[bolge].urun === seciliUrun && uygulanan[bolge].renk === ton.dataset.renk) {
         delete uygulanan[bolge];
         tonKutu.querySelectorAll('.ton-sec').forEach(t => t.classList.remove('secili'));
         guncelle();
      } else {
         tonUygula(ton.dataset.renk);
      }
   });

   function tonUygula(renk) {
      uygulanan[etkiTuru(seciliUrun)] = { urun: seciliUrun, renk };
      tonKutu.querySelectorAll('.ton-sec').forEach(t => t.classList.toggle('secili', t.dataset.renk === renk));
      guncelle();
   }

   /* --- "Votre Look": uygulanan ürünler ve toplam --- */
   function guncelle() {
      const bolgeler = SIRA.filter(b => uygulanan[b]);
      uygulananKutu.innerHTML = bolgeler.length
         ? bolgeler.map(b => `
            <span class="uygulanan">
               <i style="--ton:${uygulanan[b].renk}"></i>
               <small>${BOLGE_ADI[b]}</small> <b lang="fr">${uygulanan[b].urun.ad}</b>
               <em>${uygulanan[b].urun.fiyat.toLocaleString('tr-TR')} ₺</em>
               <button type="button" data-bolge="${b}" aria-label="${uygulanan[b].urun.ad} kaldır">×</button>
            </span>`).join('')
         : '<span class="uygulanan-bos">Henüz ürün uygulanmadı</span>';
      const toplam = bolgeler.reduce((t, b) => t + uygulanan[b].urun.fiyat, 0);
      toplamYazi.textContent = toplam.toLocaleString('tr-TR') + ' ₺';
      ciz();
   }

   uygulananKutu.addEventListener('click', olay => {
      const sil = olay.target.closest('button[data-bolge]');
      if (!sil) return;
      delete uygulanan[sil.dataset.bolge];
      if (seciliUrun) urunSec(seciliUrun, false);
      guncelle();
   });

   document.querySelectorAll('.ayna-sekmeler .filtre-dugme')
      .forEach(s => s.addEventListener('click', () => listele(s.dataset.kat)));

   document.getElementById('aynaTemizle').addEventListener('click', () => {
      Object.keys(uygulanan).forEach(b => delete uygulanan[b]);
      tonKutu.querySelectorAll('.ton-sec').forEach(t => t.classList.remove('secili'));
      guncelle();
   });

   yogunluk.addEventListener('input', ciz);

   const once = deger => () => { onceGoster = deger; ciz(); };
   karsilastir.addEventListener('pointerdown', once(true));
   karsilastir.addEventListener('pointerup', once(false));
   karsilastir.addEventListener('pointerleave', once(false));

   // Koleksiyondan "Aynada Dene" ile gelindiyse o ürünle aç (ayna.html?urun=...)
   const istenen = denenebilir.find(u => u.ad === new URLSearchParams(location.search).get('urun'));
   listele(istenen ? istenen.kat : 'dudak');
   guncelle();

   /* --- Portreyi yükle --- */
   try {
      await modeliYukle();
   } catch (hata) {
      durumYazi.textContent = 'Portre yüklenemedi';
      return;
   }

   /* --- Yüz tanıma modelini yükle --- */
   try {
      const { FaceLandmarker, FilesetResolver } = await import(`${MEDIAPIPE}/vision_bundle.mjs`);
      const dosyalar = await FilesetResolver.forVisionTasks(`${MEDIAPIPE}/wasm`);
      yuzBulucu = await FaceLandmarker.createFromOptions(dosyalar, {
         baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
         },
         runningMode: 'IMAGE',
         numFaces: 1
      });
      noktalar = yuzBulucu.detect(portre).faceLandmarks[0] || null;
      durum.classList.add('gizli');
      if (istenen) urunSec(istenen);
      ciz();
   } catch (hata) {
      console.warn('Ayna: yüz tanıma yüklenemedi', hata);
      durumYazi.textContent = 'Ayna şu an kullanılamıyor';
      const donen = durum.querySelector('.ayna-yukleniyor');
      if (donen) donen.remove();
      return;
   }

   /* --- Kamera ile deneme --- */
   kameraDugme.addEventListener('click', async () => {
      if (kameraAcik) { kamerayiKapat(); return; }
      if (!yuzBulucu) return;   // yüz tanıma henüz hazır değil
      try {
         akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      } catch (hata) {
         seciliTur.textContent = 'Kamera izni verilmedi';
         return;
      }
      const video = document.createElement('video');
      video.srcObject = akis;
      video.playsInline = true;
      video.muted = true;
      await video.play();

      await yuzBulucu.setOptions({ runningMode: 'VIDEO' });
      kaynak = video;
      kameraAcik = true;
      kameraDugme.textContent = 'Portreye Dön';
      tuval.width = video.videoWidth;
      tuval.height = video.videoHeight;

      const dongu = () => {
         if (!kameraAcik) return;
         noktalar = yuzBulucu.detectForVideo(video, performance.now()).faceLandmarks[0] || null;
         ciz();
         requestAnimationFrame(dongu);
      };
      dongu();
   });

   async function kamerayiKapat() {
      kameraAcik = false;
      akis.getTracks().forEach(iz => iz.stop());
      await yuzBulucu.setOptions({ runningMode: 'IMAGE' });
      kaynak = portre;
      tuval.width = portre.naturalWidth;
      tuval.height = portre.naturalHeight;
      noktalar = yuzBulucu.detect(portre).faceLandmarks[0] || null;
      kameraDugme.textContent = 'Kameramla Dene';
      ciz();
   }

   /* =====================================================
      ÇİZİM
      ===================================================== */
   function ciz() {
      if (!kaynak) return;
      const gen = tuval.width, yuk = tuval.height;
      const ayna = kameraAcik; // kamerada görüntü ayna gibi ters çevrilir

      ctx.save();
      if (ayna) { ctx.translate(gen, 0); ctx.scale(-1, 1); }
      ctx.drawImage(kaynak, 0, 0, gen, yuk);
      ctx.restore();

      if (!noktalar || onceGoster) return;

      const guc = yogunluk.value / 100;
      const p = i => ({
         x: (ayna ? 1 - noktalar[i].x : noktalar[i].x) * gen,
         y: noktalar[i].y * yuk
      });
      const liste = dizi => dizi.map(p);
      const yuz = Math.hypot(p(454).x - p(234).x, p(454).y - p(234).y); // yüz genişliği

      SIRA.forEach(bolge => {
         const u = uygulanan[bolge];
         if (!u) return;
         const renk = u.renk;

         if (bolge === 'fondoten') {
            // Yüz ovali; gözler, kaşlar ve dudaklar boşluk olarak kalır
            katman(renk, yuz * 0.035, [['soft-light', guc * 0.7], ['source-over', guc * 0.16]], yol => {
               cokgen(yol, liste(N.yuzOvali));
               cokgen(yol, liste(N.sagGoz)); cokgen(yol, liste(N.solGoz));
               cokgen(yol, liste(N.sagKas)); cokgen(yol, liste(N.solKas));
               cokgen(yol, liste(N.dudakDis));
            });
         }

         if (bolge === 'bronz') {
            // Elmacık kemiğinin altı ve şakaklar
            leke(renk, [[p(123), yuz * 0.17], [p(352), yuz * 0.17], [p(54), yuz * 0.11], [p(284), yuz * 0.11]],
               [['multiply', guc * 0.45], ['soft-light', guc * 0.4]]);
         }

         if (bolge === 'allik') {
            // Yanak elmaları
            leke(renk, [[p(50), yuz * 0.13], [p(280), yuz * 0.13]],
               [['multiply', guc * 0.5], ['soft-light', guc * 0.5]]);
         }

         if (bolge === 'aydinlatici') {
            // Elmacık kemiği tepesi ve burun kemeri: ışık ekleyen "screen"
            const isik = renkKaristir(renk, '#ffffff', 0.55);
            leke(isik, [[p(117), yuz * 0.075], [p(346), yuz * 0.075], [p(6), yuz * 0.035]],
               [['screen', guc * 0.6]]);
         }

         if (bolge === 'far') {
            katman(renk, yuz * 0.012, [['multiply', Math.min(1, guc * 1.1)], ['soft-light', guc * 0.5]], yol => {
               cokgen(yol, liste(N.sagKapak));
               cokgen(yol, liste(N.solKapak));
            });
         }

         if (bolge === 'eyeliner') {
            [[N.sagKirpik, 133], [N.solKirpik, 362]].forEach(([dizi]) => {
               const noktalarKirpik = liste(dizi);
               const dis = noktalarKirpik[0], ic = noktalarKirpik[noktalarKirpik.length - 1];
               // Dış köşeden yukarı doğru kısa bir kanat
               const kanat = {
                  x: dis.x + (dis.x - ic.x) * 0.22,
                  y: dis.y - yuz * 0.025
               };
               cizgi(renk, [kanat, ...noktalarKirpik], yuz * 0.009, guc * 0.95, yuz * 0.001);
            });
         }

         if (bolge === 'maskara') {
            [N.sagKirpik, N.solKirpik].forEach(dizi => {
               const kirpik = liste(dizi);
               cizgi(renk, kirpik, yuz * 0.012, guc * 0.85, yuz * 0.003);
               // Kirpik telleri: göz merkezinden dışarı doğru kısa çizgiler
               const merkez = ortalama(kirpik);
               merkez.y += yuz * 0.03;
               ctx.save();
               ctx.globalAlpha = guc * 0.8;
               ctx.strokeStyle = renk;
               ctx.lineWidth = Math.max(1, yuz * 0.003);
               ctx.lineCap = 'round';
               for (let i = 0; i < kirpik.length - 1; i++) {
                  for (let t = 0; t < 1; t += 0.34) {
                     const x = kirpik[i].x + (kirpik[i + 1].x - kirpik[i].x) * t;
                     const y = kirpik[i].y + (kirpik[i + 1].y - kirpik[i].y) * t;
                     const dx = x - merkez.x, dy = y - merkez.y, d = Math.hypot(dx, dy) || 1;
                     const boy = yuz * 0.028;
                     ctx.beginPath();
                     ctx.moveTo(x, y);
                     ctx.quadraticCurveTo(x + dx / d * boy * 0.6, y + dy / d * boy * 0.6 - boy * 0.2, x + dx / d * boy, y + dy / d * boy - boy * 0.1);
                     ctx.stroke();
                  }
               }
               ctx.restore();
            });
         }

         if (bolge === 'dudak') {
            const parlak = /Parlatıcı|Balm|Parlak/i.test(u.urun.tur);
            katman(renk, yuz * 0.006, [['multiply', guc * (parlak ? 0.6 : 0.85)], ['soft-light', guc * 0.5]], yol => {
               cokgen(yol, liste(N.dudakDis));
               cokgen(yol, liste(N.dudakIc));
            });
            if (parlak) {
               // Alt dudağın ortasına ince bir ışık
               leke('#ffffff', [[ortalama([p(14), p(17)]), yuz * 0.04]], [['screen', guc * 0.35]]);
            }
         }
      });
   }

   /* Bir şekli yumuşak kenarlı bir katmanda boyayıp verilen
      karışım modlarıyla portreye işler */
   function katman(renk, bulaniklik, gecisler, sekil) {
      const k = yeniKatman();
      const yol = new Path2D();
      sekil(yol);
      k.ctx.filter = `blur(${Math.max(1, bulaniklik)}px)`;
      k.ctx.fillStyle = renk;
      k.ctx.fill(yol, 'evenodd');
      isle(k.tuval, gecisler);
   }

   /* Yumuşak, daire biçimli renk lekeleri (allık, bronzer, ışık) */
   function leke(renk, merkezler, gecisler) {
      const k = yeniKatman();
      merkezler.forEach(([m, r]) => {
         const g = k.ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r);
         g.addColorStop(0, renk);
         g.addColorStop(1, renkSeffaf(renk));
         k.ctx.fillStyle = g;
         k.ctx.beginPath();
         k.ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
         k.ctx.fill();
      });
      isle(k.tuval, gecisler);
   }

   function cizgi(renk, noktalarListe, kalinlik, alfa, bulaniklik) {
      ctx.save();
      ctx.globalAlpha = alfa;
      ctx.filter = `blur(${bulaniklik}px)`;
      ctx.strokeStyle = renk;
      ctx.lineWidth = kalinlik;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(noktalarListe[0].x, noktalarListe[0].y);
      noktalarListe.slice(1).forEach(n => ctx.lineTo(n.x, n.y));
      ctx.stroke();
      ctx.restore();
   }

   function yeniKatman() {
      const t = new OffscreenCanvas(tuval.width, tuval.height);
      return { tuval: t, ctx: t.getContext('2d') };
   }

   function isle(katmanTuval, gecisler) {
      ctx.save();
      gecisler.forEach(([mod, alfa]) => {
         ctx.globalCompositeOperation = mod;
         ctx.globalAlpha = Math.min(1, alfa);
         ctx.drawImage(katmanTuval, 0, 0);
      });
      ctx.restore();
   }

   function cokgen(yol, liste) {
      yol.moveTo(liste[0].x, liste[0].y);
      liste.slice(1).forEach(n => yol.lineTo(n.x, n.y));
      yol.closePath();
   }
}

/* --- Yardımcılar --- */
function ortalama(liste) {
   const t = liste.reduce((a, n) => ({ x: a.x + n.x, y: a.y + n.y }), { x: 0, y: 0 });
   return { x: t.x / liste.length, y: t.y / liste.length };
}

function hexRgb(hex) {
   const n = parseInt(hex.slice(1), 16);
   return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function renkSeffaf(hex) {
   const [r, g, b] = hexRgb(hex);
   return `rgba(${r}, ${g}, ${b}, 0)`;
}

function renkKaristir(a, b, oran) {
   const x = hexRgb(a), y = hexRgb(b);
   const m = x.map((v, i) => Math.round(v + (y[i] - v) * oran));
   return '#' + m.map(v => v.toString(16).padStart(2, '0')).join('');
}

function resimYukle(adres) {
   return new Promise((coz, reddet) => {
      const resim = new Image();
      resim.crossOrigin = 'anonymous'; // tuvalden piksel okuyabilmek için
      resim.onload = () => coz(resim);
      resim.onerror = reddet;
      resim.src = adres;
   });
}

})();
