/* =========================================================
   FERHAT KOZMETİK — ÜYELİK VE SEPET
   Sunucu olmadığı için her şey tarayıcının localStorage'ında
   tutulur (ders projesi için tanıtım amaçlı):
     ferhat-uyeler  → kayıtlı üyeler (şifre özetiyle)
     ferhat-oturum  → giriş yapmış üyenin e-postası
     ferhat-sepet   → sepetteki ürünler
   Her sayfada menüye hesap ve sepet ikonlarını ekler,
   [data-sepete] butonlarına basılınca ürünü sepete atar.
   ========================================================= */

const FerhatHesap = (function () {
   const ANAHTAR = { uyeler: 'ferhat-uyeler', oturum: 'ferhat-oturum', sepet: 'ferhat-sepet' };

   const oku = (anahtar, varsayilan) => {
      try { return JSON.parse(localStorage.getItem(anahtar)) ?? varsayilan; }
      catch { return varsayilan; }
   };
   const yaz = (anahtar, deger) => localStorage.setItem(anahtar, JSON.stringify(deger));

   /* Şifreler düz metin saklanmaz: SHA-256 özeti tutulur.
      file:// adresinde crypto.subtle olmadığı için basit bir
      yedek özet kullanılır. */
   async function ozet(metin) {
      if (window.crypto && crypto.subtle) {
         const tampon = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(metin));
         return [...new Uint8Array(tampon)].map(b => b.toString(16).padStart(2, '0')).join('');
      }
      let h = 2166136261;
      for (const harf of metin) h = Math.imul(h ^ harf.charCodeAt(0), 16777619);
      return 'f' + (h >>> 0).toString(16);
   }

   /* ---------- Üyelik ---------- */
   const uyeler = () => oku(ANAHTAR.uyeler, {});

   function aktifUye() {
      const eposta = oku(ANAHTAR.oturum, null);
      return eposta ? uyeler()[eposta] || null : null;
   }

   async function uyeOl({ ad, eposta, sifre, bulten }) {
      eposta = eposta.trim().toLowerCase();
      const liste = uyeler();
      if (liste[eposta]) throw new Error('Bu e-posta ile zaten bir üyelik var.');
      liste[eposta] = {
         ad: ad.trim(),
         eposta,
         sifre: await ozet(eposta + ':' + sifre),
         bulten: !!bulten,
         no: 'FK-' + String(Date.now()).slice(-6),
         katilim: new Date().toISOString(),
         siparisler: []
      };
      yaz(ANAHTAR.uyeler, liste);
      yaz(ANAHTAR.oturum, eposta);
      return liste[eposta];
   }

   async function girisYap(eposta, sifre) {
      eposta = eposta.trim().toLowerCase();
      const uye = uyeler()[eposta];
      if (!uye || uye.sifre !== await ozet(eposta + ':' + sifre)) {
         throw new Error('E-posta ya da şifre hatalı.');
      }
      yaz(ANAHTAR.oturum, eposta);
      return uye;
   }

   function cikisYap() {
      localStorage.removeItem(ANAHTAR.oturum);
      menuyuGuncelle();
   }

   function uyeyiKaydet(uye) {
      const liste = uyeler();
      liste[uye.eposta] = uye;
      yaz(ANAHTAR.uyeler, liste);
   }

   /* Toplam harcamaya göre Cercle Privé seviyesi */
   function seviye(uye) {
      const toplam = (uye.siparisler || []).reduce((t, s) => t + s.toplam, 0);
      if (toplam >= 60000) return { ad: 'Noir', toplam, sonraki: null };
      if (toplam >= 20000) return { ad: 'Or', toplam, sonraki: { ad: 'Noir', esik: 60000 } };
      return { ad: 'Ivoire', toplam, sonraki: { ad: 'Or', esik: 20000 } };
   }

   /* ---------- Sepet ---------- */
   const sepet = () => oku(ANAHTAR.sepet, []);

   function sepeteEkle(urun) {
      const liste = sepet();
      const mevcut = liste.find(u => u.ad === urun.ad && u.tur === urun.tur);
      if (mevcut) mevcut.adet += 1;
      else liste.push({ ...urun, adet: 1 });
      yaz(ANAHTAR.sepet, liste);
      menuyuGuncelle();
   }

   function adetDegistir(indeks, fark) {
      const liste = sepet();
      if (!liste[indeks]) return;
      liste[indeks].adet += fark;
      if (liste[indeks].adet <= 0) liste.splice(indeks, 1);
      yaz(ANAHTAR.sepet, liste);
      menuyuGuncelle();
   }

   function sepetiBosalt() {
      yaz(ANAHTAR.sepet, []);
      menuyuGuncelle();
   }

   const sepetToplami = () => sepet().reduce((t, u) => t + u.fiyat * u.adet, 0);
   const sepetAdedi = () => sepet().reduce((t, u) => t + u.adet, 0);

   /* ---------- Menü ikonları ---------- */
   const IKON = {
      hesap: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.8"/><path d="M4.5 20.5c1.2-4 4-5.8 7.5-5.8s6.3 1.8 7.5 5.8"/></svg>',
      sepet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h14l-1.2 12H6.2z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>'
   };

   function menuyuKur() {
      const nav = document.querySelector('.nav-main');
      if (!nav || nav.querySelector('.nav-ikonlar')) return;
      const kutu = document.createElement('div');
      kutu.className = 'nav-ikonlar';
      const buSayfa = location.pathname.endsWith('hesap.html');
      kutu.innerHTML = `
         <a href="hesap.html" class="nav-ikon nav-hesap${buSayfa ? ' aktif' : ''}" aria-label="Hesabım">${IKON.hesap}<span class="nav-ikon-ad"></span></a>
         <a href="hesap.html#sepet" class="nav-ikon nav-sepet" aria-label="Sepetim">${IKON.sepet}<b class="sepet-sayi">0</b></a>`;
      nav.insertBefore(kutu, nav.querySelector('.tema-dugmesi') || nav.querySelector('.nav-cta'));

      // Mobil menüye de hesap / sepet bağlantısı
      const mobil = document.querySelector('.mobile-nav-links');
      if (mobil) {
         const li = document.createElement('li');
         li.innerHTML = `<a href="hesap.html"${buSayfa ? ' class="aktif"' : ''}>Hesabım · Sepet <b class="sepet-sayi">0</b></a>`;
         mobil.appendChild(li);
      }
      menuyuGuncelle();
   }

   function menuyuGuncelle() {
      const uye = aktifUye();
      document.querySelectorAll('.nav-hesap').forEach(a => {
         a.classList.toggle('girisli', !!uye);
         a.querySelector('.nav-ikon-ad').textContent = uye ? uye.ad.split(' ')[0] : '';
         a.setAttribute('aria-label', uye ? `Hesabım (${uye.ad})` : 'Giriş yap / Üye ol');
      });
      const adet = sepetAdedi();
      document.querySelectorAll('.sepet-sayi').forEach(b => {
         b.textContent = adet;
         b.classList.toggle('dolu', adet > 0);
      });
   }

   /* ---------- Bildirim ---------- */
   let bildirimZaman;
   function bildir(baslik, alt) {
      let kutu = document.querySelector('.sepet-bildirim');
      if (!kutu) {
         kutu = document.createElement('div');
         kutu.className = 'sepet-bildirim';
         kutu.setAttribute('role', 'status');
         document.body.appendChild(kutu);
      }
      kutu.innerHTML = `<span class="bildirim-muhur">F</span>
         <div><b>${baslik}</b><small>${alt}</small></div>
         <a href="hesap.html#sepet">Sepete Git</a>`;
      kutu.classList.remove('acik');
      void kutu.offsetWidth;
      kutu.classList.add('acik');
      clearTimeout(bildirimZaman);
      bildirimZaman = setTimeout(() => kutu.classList.remove('acik'), 3600);
   }

   /* data-sepete butonları: ürün bilgisi data-* alanlarından gelir */
   document.addEventListener('click', olay => {
      const buton = olay.target.closest('[data-sepete]');
      if (!buton) return;
      olay.preventDefault();
      const urun = {
         ad: buton.dataset.ad,
         tur: buton.dataset.tur || '',
         fiyat: Number(buton.dataset.fiyat) || 0,
         foto: buton.dataset.foto || ''
      };
      sepeteEkle(urun);
      buton.classList.remove('eklendi');
      void buton.offsetWidth;
      buton.classList.add('eklendi');
      bildir(`${urun.ad} sepetinizde`, `${urun.tur} · ${urun.fiyat.toLocaleString('tr-TR')} ₺`);
   });

   // Başka sekmede sepet değişirse sayacı güncelle
   window.addEventListener('storage', menuyuGuncelle);

   if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', menuyuKur);
   else menuyuKur();

   return {
      aktifUye, uyeOl, girisYap, cikisYap, uyeyiKaydet, seviye,
      sepet, sepeteEkle, adetDegistir, sepetiBosalt, sepetToplami, sepetAdedi,
      menuyuGuncelle
   };
})();
