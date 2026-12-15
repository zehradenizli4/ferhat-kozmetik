/* =========================================================
   FERHAT KOZMETİK — AYNA (SANAL DENEME)

   Google'ın MediaPipe Face Landmarker modeli yüzde 478 nokta
   bulur. Bu noktalardan dudak ve göz kapağı bölgelerini birer
   çokgen olarak çizip seçilen rengi "multiply" karışımıyla
   portrenin üstüne boyuyoruz; böylece ten dokusu ve ışık
   görünmeye devam ediyor, renk doğal duruyor.
   ========================================================= */

import { FaceLandmarker, FilesetResolver }
   from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';

const PORTRE = 'https://images.unsplash.com/photo-1611594547712-9e5d7da58684?w=900&q=85&auto=format&fit=crop';

/* Yüz haritasındaki nokta numaraları */
const DUDAK_DIS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const DUDAK_IC  = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
// Göz kapağı: kirpik çizgisi + kaşa doğru üst kıvrım (ters sırada)
const SAG_KAPAK = [33, 246, 161, 160, 159, 158, 157, 173, 133, 189, 221, 222, 223, 224, 225, 113];
const SOL_KAPAK = [263, 466, 388, 387, 386, 385, 384, 398, 362, 413, 441, 442, 443, 444, 445, 342];

const tuval = document.getElementById('aynaTuval');
if (tuval) baslat();

async function baslat() {
   const ctx = tuval.getContext('2d');
   const durum = document.getElementById('aynaDurum');
   const durumYazi = durum.querySelector('p');
   const tonlarKutu = document.getElementById('aynaTonlar');
   const seciliYazi = document.getElementById('aynaSecili');
   const yogunluk = document.getElementById('aynaYogunluk');
   const kameraDugme = document.getElementById('aynaKamera');
   const karsilastir = document.getElementById('aynaKarsilastir');

   // Her bölge için seçili renk (null = boyama yok)
   const secim = { dudak: null, goz: null };
   let noktalar = null;      // son bulunan yüz noktaları
   let kaynak = null;        // portre resmi ya da kamera videosu
   let kameraAcik = false;
   let onceGoster = false;   // "önce" düğmesine basılıyken boyama yok
   let akis = null;

   /* --- Bölge sekmeleri ve ton düğmeleri --- */
   document.querySelectorAll('.ayna-sekmeler .filtre-dugme').forEach(sekme => {
      sekme.addEventListener('click', () => {
         document.querySelectorAll('.ayna-sekmeler .filtre-dugme')
            .forEach(s => s.classList.toggle('aktif', s === sekme));
         tonlarKutu.dataset.bolge = sekme.dataset.bolge;
      });
   });

   tonlarKutu.querySelectorAll('.ton-sec').forEach(ton => {
      ton.setAttribute('aria-label', ton.dataset.ad);
      ton.addEventListener('click', () => {
         const bolge = ton.dataset.bolge;
         const ayni = secim[bolge] === ton.dataset.renk;
         // Aynı tona tekrar basmak o bölgeyi temizler
         secim[bolge] = ayni ? null : ton.dataset.renk;
         tonlarKutu.querySelectorAll(`.ton-sec[data-bolge="${bolge}"]`)
            .forEach(t => t.classList.toggle('secili', !ayni && t === ton));
         seciliYazi.textContent = ayni ? 'Bir ton seçin' : ton.dataset.ad;
         ciz();
      });
   });

   document.getElementById('aynaTemizle').addEventListener('click', () => {
      secim.dudak = secim.goz = null;
      tonlarKutu.querySelectorAll('.ton-sec').forEach(t => t.classList.remove('secili'));
      seciliYazi.textContent = 'Bir ton seçin';
      ciz();
   });

   yogunluk.addEventListener('input', ciz);

   const once = deger => () => { onceGoster = deger; ciz(); };
   karsilastir.addEventListener('pointerdown', once(true));
   karsilastir.addEventListener('pointerup', once(false));
   karsilastir.addEventListener('pointerleave', once(false));

   /* --- Portreyi yükle (yüz tanıma beklenmeden hemen görünsün) --- */
   const portre = await resimYukle(PORTRE);
   kaynak = portre;
   tuval.width = portre.naturalWidth;
   tuval.height = portre.naturalHeight;
   ciz();

   /* --- Yüz tanıma modelini yükle --- */
   let yuzBulucu;
   try {
      const dosyalar = await FilesetResolver.forVisionTasks(
         'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
      yuzBulucu = await FaceLandmarker.createFromOptions(dosyalar, {
         baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
         },
         runningMode: 'IMAGE',
         numFaces: 1
      });
      noktalar = yuzBulucu.detect(portre).faceLandmarks[0] || null;
      durum.classList.add('gizli');
      ciz();
   } catch (hata) {
      console.warn('Ayna: yüz tanıma yüklenemedi', hata);
      durumYazi.textContent = 'Ayna şu an kullanılamıyor';
      durum.querySelector('.ayna-yukleniyor').remove();
      return;
   }

   /* --- Kamera ile deneme --- */
   kameraDugme.addEventListener('click', async () => {
      if (kameraAcik) { kamerayiKapat(); return; }
      try {
         akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      } catch (hata) {
         seciliYazi.textContent = 'Kamera izni verilmedi';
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
         const sonuc = yuzBulucu.detectForVideo(video, performance.now());
         noktalar = sonuc.faceLandmarks[0] || null;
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

   /* --- Çizim --- */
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
      const nokta = i => ({
         x: (ayna ? 1 - noktalar[i].x : noktalar[i].x) * gen,
         y: noktalar[i].y * yuk
      });
      const yuzGenislik = Math.abs(nokta(454).x - nokta(234).x);

      if (secim.goz) {
         boya(secim.goz, Math.min(1, guc * 1.25), yuzGenislik * 0.012, yol => {
            cokgen(yol, SAG_KAPAK.map(nokta));
            cokgen(yol, SOL_KAPAK.map(nokta));
         });
      }

      if (secim.dudak) {
         boya(secim.dudak, guc, yuzGenislik * 0.008, yol => {
            cokgen(yol, DUDAK_DIS.map(nokta));
            cokgen(yol, DUDAK_IC.map(nokta)); // iç çokgen "evenodd" ile boşluk olur
         });
      }
   }

   // Bir bölgeyi yumuşak kenarlı bir katmanda boyayıp portreyle karıştırır
   function boya(renk, guc, bulaniklik, sekil) {
      const katman = new OffscreenCanvas(tuval.width, tuval.height);
      const k = katman.getContext('2d');
      const yol = new Path2D();
      sekil(yol);
      k.filter = `blur(${Math.max(1, bulaniklik)}px)`;
      k.fillStyle = renk;
      k.fill(yol, 'evenodd');

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = guc * 0.85;
      ctx.drawImage(katman, 0, 0);
      // Hafif bir "soft-light" geçişi rengi canlandırır, parlaklığı korur
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = guc * 0.5;
      ctx.drawImage(katman, 0, 0);
      ctx.restore();
   }

   function cokgen(yol, liste) {
      yol.moveTo(liste[0].x, liste[0].y);
      liste.slice(1).forEach(p => yol.lineTo(p.x, p.y));
      yol.closePath();
   }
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
