/*
   Ferhat Kozmetik — Gece / İnci tema değiştirici

   - Seçilen tema tarayıcının hafızasında (localStorage) saklanır,
     sayfa yenilense de unutulmaz.
   - Destekleyen tarayıcılarda (View Transitions API) yeni tema,
     düğmeye tıklanan noktadan büyüyen bir daireyle açılır.
*/

const kok = document.documentElement;
const temaDugmeleri = document.querySelectorAll('.tema-dugmesi');
const HAFIZA_ANAHTARI = 'ferhat-tema';

function temayiUygula(tema) {
   kok.dataset.tema = tema;
   try {
      localStorage.setItem(HAFIZA_ANAHTARI, tema);
   } catch (e) {
      /* gizli sekmede hafıza kapalı olabilir; tema yine de değişir */
   }
   temaDugmeleri.forEach(dugme => {
      dugme.setAttribute('aria-pressed', tema === 'inci');
      dugme.title = tema === 'gece' ? 'İnci temasına geç' : 'Gece temasına geç';
   });
}

function temayiDegistir(olay) {
   const yeniTema = kok.dataset.tema === 'gece' ? 'inci' : 'gece';
   const hareketAzaltilsin = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

   // Tarayıcı desteklemiyorsa veya kullanıcı animasyon istemiyorsa direkt değiştir
   if (!document.startViewTransition || hareketAzaltilsin) {
      temayiUygula(yeniTema);
      return;
   }

   // Dairenin merkezi: tıklanan nokta (klavyeyle basıldıysa düğmenin ortası)
   const kutu = olay.currentTarget.getBoundingClientRect();
   const x = olay.clientX || kutu.left + kutu.width / 2;
   const y = olay.clientY || kutu.top + kutu.height / 2;
   // Ekranın en uzak köşesine kadar olan mesafe = dairenin son yarıçapı
   const yaricap = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
   );

   const gecis = document.startViewTransition(() => temayiUygula(yeniTema));

   gecis.ready.then(() => {
      kok.animate(
         {
            clipPath: [
               `circle(0px at ${x}px ${y}px)`,
               `circle(${yaricap}px at ${x}px ${y}px)`
            ]
         },
         {
            duration: 900,
            easing: 'cubic-bezier(0.7, 0, 0.2, 1)',
            pseudoElement: '::view-transition-new(root)'
         }
      );
   });
}

temayiUygula(kok.dataset.tema || 'gece');
temaDugmeleri.forEach(dugme => dugme.addEventListener('click', temayiDegistir));
