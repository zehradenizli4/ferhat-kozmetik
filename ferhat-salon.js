/* =========================================================
   SALON PRIVÉ (hesap.html)
   Giriş / üye ol sekmeleri, üye kartı, sipariş geçmişi
   ve sepet. Veri işlemleri ferhat-hesap.js'teki
   FerhatHesap nesnesinden gelir.
   ========================================================= */
(function salon() {
   if (!document.getElementById('salon') || typeof FerhatHesap === 'undefined') return;
   const H = FerhatHesap;
   const $ = id => document.getElementById(id);
   const tl = sayi => sayi.toLocaleString('tr-TR') + ' ₺';
   const foto = id => id ? `https://images.unsplash.com/photo-${id}?w=200&h=240&q=75&auto=format&fit=crop` : '';

   const girisAlani = $('girisAlani');
   const profilAlani = $('profilAlani');
   const formlar = { giris: $('girisFormu'), uye: $('uyeFormu') };

   /* ---------- Sekmeler ---------- */
   const sekmeler = [...document.querySelectorAll('.salon-sekme')];
   function sekmeAc(ad) {
      sekmeler.forEach((s, i) => {
         const aktif = s.dataset.sekme === ad;
         s.classList.toggle('aktif', aktif);
         s.setAttribute('aria-selected', aktif);
         if (aktif) girisAlani.style.setProperty('--sekme', i);
      });
      Object.entries(formlar).forEach(([anahtar, form]) => { form.hidden = anahtar !== ad; });
      formlar[ad].querySelector('input').focus({ preventScroll: true });
   }
   sekmeler.forEach(s => s.addEventListener('click', () => sekmeAc(s.dataset.sekme)));

   /* Şifreyi göster / gizle */
   document.querySelectorAll('.sifre-goster').forEach(buton => {
      buton.addEventListener('click', () => {
         const giris = buton.parentElement.querySelector('input');
         const gizli = giris.type === 'password';
         giris.type = gizli ? 'text' : 'password';
         buton.textContent = gizli ? 'Gizle' : 'Göster';
      });
   });

   /* Şifre gücü çizgisi */
   const yeniSifre = formlar.uye.elements.sifre;
   yeniSifre.addEventListener('input', () => {
      const s = yeniSifre.value;
      const puan = (s.length >= 6) + (s.length >= 10) + /[A-ZÇĞİÖŞÜ]/.test(s) + /\d/.test(s) + /[^\wçğıöşüÇĞİÖŞÜ]/.test(s);
      formlar.uye.style.setProperty('--guc', Math.min(1, puan / 4));
   });

   function hataGoster(form, mesaj) {
      const alan = form.querySelector('.form-hata');
      alan.textContent = mesaj;
      form.classList.remove('titre');
      void form.offsetWidth;
      if (mesaj) form.classList.add('titre');
   }

   const epostaGecerli = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

   formlar.giris.addEventListener('submit', async olay => {
      olay.preventDefault();
      const { eposta, sifre } = formlar.giris.elements;
      if (!epostaGecerli(eposta.value) || !sifre.value) return hataGoster(formlar.giris, 'E-posta ve şifrenizi yazın.');
      try {
         await H.girisYap(eposta.value, sifre.value);
         formlar.giris.reset();
         hataGoster(formlar.giris, '');
         ciz(true);
      } catch (hata) { hataGoster(formlar.giris, hata.message); }
   });

   formlar.uye.addEventListener('submit', async olay => {
      olay.preventDefault();
      const { ad, eposta, sifre, bulten } = formlar.uye.elements;
      if (ad.value.trim().length < 2) return hataGoster(formlar.uye, 'Adınızı ve soyadınızı yazın.');
      if (!epostaGecerli(eposta.value)) return hataGoster(formlar.uye, 'Geçerli bir e-posta adresi yazın.');
      if (sifre.value.length < 6) return hataGoster(formlar.uye, 'Şifreniz en az 6 karakter olmalı.');
      try {
         await H.uyeOl({ ad: ad.value, eposta: eposta.value, sifre: sifre.value, bulten: bulten.checked });
         formlar.uye.reset();
         hataGoster(formlar.uye, '');
         ciz(true);
      } catch (hata) { hataGoster(formlar.uye, hata.message); }
   });

   $('cikisYap').addEventListener('click', () => { H.cikisYap(); ciz(); });

   /* ---------- Profil ---------- */
   function selamla(ad) {
      const saat = new Date().getHours();
      const selam = saat >= 5 && saat < 18 ? 'Bonjour' : 'Bonsoir';
      return `<span lang="fr">${selam},</span> <em>${ad.split(' ')[0]}</em>`;
   }

   function profiliCiz(uye, yeni) {
      const sev = H.seviye(uye);
      $('salonH1').innerHTML = selamla(uye.ad);
      $('uyeKarti').dataset.seviye = sev.ad;
      $('kartSeviye').textContent = sev.ad;
      $('kartAd').textContent = uye.ad;
      $('kartNo').textContent = uye.no;
      $('kartYil').textContent = new Date(uye.katilim).getFullYear();
      if (yeni) {
         $('uyeKarti').classList.remove('belir');
         void $('uyeKarti').offsetWidth;
         $('uyeKarti').classList.add('belir');
      }

      if (sev.sonraki) {
         const kalan = sev.sonraki.esik - sev.toplam;
         $('seviyeYazi').innerHTML = `<b>${sev.sonraki.ad}</b> seviyesine <b>${tl(kalan)}</b> kaldı`;
         $('seviyeCubuk').style.width = Math.min(100, sev.toplam / sev.sonraki.esik * 100) + '%';
      } else {
         $('seviyeYazi').innerHTML = 'Maison\'un en yüksek seviyesindesiniz: <b>Noir</b>';
         $('seviyeCubuk').style.width = '100%';
      }

      const siparisler = [...(uye.siparisler || [])].reverse();
      $('siparisBos').hidden = siparisler.length > 0;
      $('siparisListe').innerHTML = siparisler.map(s => `
         <li>
            <div><b>N° ${s.no}</b><small>${new Date(s.tarih).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</small></div>
            <p>${s.urunler.map(u => `${u.ad}${u.adet > 1 ? ' ×' + u.adet : ''}`).join(' · ')}</p>
            <span>${tl(s.toplam)}</span>
         </li>`).join('');
   }

   /* ---------- Sepet ---------- */
   function sepetiCiz() {
      const liste = H.sepet();
      const adet = H.sepetAdedi();
      $('sepetAdet').textContent = adet ? `${adet} ürün` : '';
      $('sepetBos').hidden = liste.length > 0;
      $('sepetOzet').hidden = $('siparisVer').hidden = liste.length === 0;

      $('sepetListe').innerHTML = liste.map((u, i) => `
         <li class="sepet-urun" style="--sira:${i}">
            <div class="sepet-foto">${u.foto ? `<img src="${foto(u.foto)}" alt="" loading="lazy">` : '<span>F</span>'}</div>
            <div class="sepet-bilgi">
               <h3 lang="fr">${u.ad}</h3>
               <p>${u.tur}</p>
               <div class="adet" role="group" aria-label="${u.ad} adedi">
                  <button type="button" data-adet="-1" data-i="${i}" aria-label="Azalt">−</button>
                  <output>${u.adet}</output>
                  <button type="button" data-adet="1" data-i="${i}" aria-label="Artır">+</button>
               </div>
            </div>
            <div class="sepet-fiyat">
               <b>${tl(u.fiyat * u.adet)}</b>
               <button type="button" class="sepet-sil" data-adet="${-u.adet}" data-i="${i}">Kaldır</button>
            </div>
         </li>`).join('');

      const toplam = H.sepetToplami();
      $('araToplam').textContent = tl(toplam);
      $('genelToplam').textContent = tl(toplam);
   }

   $('sepetListe').addEventListener('click', olay => {
      const buton = olay.target.closest('[data-adet]');
      if (!buton) return;
      H.adetDegistir(Number(buton.dataset.i), Number(buton.dataset.adet));
      $('sepetNot').textContent = '';
      sepetiCiz();
   });

   $('siparisVer').addEventListener('click', () => {
      const uye = H.aktifUye();
      if (!uye) {
         $('sepetNot').textContent = 'Siparişi tamamlamak için önce giriş yapın ya da üye olun.';
         girisAlani.classList.remove('vurgula');
         void girisAlani.offsetWidth;
         girisAlani.classList.add('vurgula');
         girisAlani.scrollIntoView({ behavior: 'smooth', block: 'center' });
         return;
      }
      const siparis = {
         no: 'FK' + String(Date.now()).slice(-7),
         tarih: new Date().toISOString(),
         urunler: H.sepet().map(({ ad, adet }) => ({ ad, adet })),
         toplam: H.sepetToplami()
      };
      uye.siparisler = [...(uye.siparisler || []), siparis];
      H.uyeyiKaydet(uye);
      H.sepetiBosalt();

      $('onayNo').textContent = `Sipariş N° ${siparis.no} · ${tl(siparis.toplam)}`;
      $('siparisOnay').hidden = false;
      sepetiCiz();
      profiliCiz(uye);
   });

   $('onayKapat').addEventListener('click', () => { $('siparisOnay').hidden = true; });

   /* ---------- Ekranı çiz ---------- */
   function ciz(yeni) {
      const uye = H.aktifUye();
      girisAlani.hidden = !!uye;
      profilAlani.hidden = !uye;
      if (uye) profiliCiz(uye, yeni);
      else $('salonH1').innerHTML = 'Maison\'a <em>hoş geldiniz</em>';
      $('sepetNot').textContent = '';
      H.menuyuGuncelle();
      sepetiCiz();
   }

   window.addEventListener('storage', () => ciz());
   ciz();

   // hesap.html#sepet ile gelindiyse sepete kaydır
   if (location.hash === '#sepet') {
      window.addEventListener('load', () => $('sepet').scrollIntoView({ block: 'center' }));
   }
})();
