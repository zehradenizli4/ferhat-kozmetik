/* =========================================================
   FERHAT KOZMETİK — ÜRÜN VERİLERİ
   Tüm ürünler bu tek listeden gelir; koleksiyon sayfası ve
   ana sayfadaki vitrin kartlarını bu listeden üretir.
   Fotoğraflar Unsplash'ten (ücretsiz lisans).

   Alanlar: ad, tur (ürün tipi), detay (notalar ya da açıklama),
   tonlar (renk kodları), fiyat, rozet, foto (Unsplash kimliği)
   ========================================================= */

const URUNLER = [

   /* ---------- PARFÜM ---------- */
   { kat: 'parfum', ad: "L'Or de Nuit",  tur: 'Eau de Parfum Intense · 100 ml', detay: 'Safran · Damask Gülü · Oud',         fiyat: 14500, rozet: 'Numaralı', foto: '1643797517590-c44cb552ddcc' },
   { kat: 'parfum', ad: 'Rose Céleste',  tur: 'Eau de Parfum · 50 ml',          detay: 'Pembe biber · Gül · Misk',           fiyat: 9800,  rozet: '',         foto: '1458538977777-0549b2370168' },
   { kat: 'parfum', ad: 'Ambre Noir',    tur: 'Extrait de Parfum · 50 ml',      detay: 'Amber · Tütsü · Deri',               fiyat: 16200, rozet: 'Yeni',     foto: '1761329842950-f3551938e4da' },
   { kat: 'parfum', ad: 'Feu Sacré',     tur: 'Eau de Parfum · 100 ml',         detay: 'Tarçın · Oud · Vanilya',             fiyat: 13400, rozet: '',         foto: '1535683577427-740aaac4ec25' },
   { kat: 'parfum', ad: 'Pétale Nu',     tur: 'Eau de Toilette · 75 ml',        detay: 'Şakayık · Liçi · Beyaz Çay',         fiyat: 7200,  rozet: '',         foto: '1543422655-ac1c6ca993ed' },
   { kat: 'parfum', ad: "Soie d'Or",     tur: 'Eau de Parfum · 75 ml',          detay: 'Bergamot · Neroli · Kaşmir',         fiyat: 11900, rozet: '',         foto: '1593487568720-92097fb460fb' },
   { kat: 'parfum', ad: 'Nuit Blanche',  tur: 'Eau de Parfum · 100 ml',         detay: 'Yasemin · Tuberoz · Sandal',         fiyat: 12600, rozet: '',         foto: '1783431412504-dba295fdee4e' },
   { kat: 'parfum', ad: 'Bois Secret',   tur: 'Extrait de Parfum · 50 ml',      detay: 'Sedir · Vetiver · Paçuli',           fiyat: 15800, rozet: 'Numaralı', foto: '1566977776052-6e61e35bf9be' },
   { kat: 'parfum', ad: 'Or Liquide',    tur: 'Huile de Parfum · 30 ml',        detay: 'Safran · Ud Yağı · Bal',             fiyat: 18500, rozet: 'Numaralı', foto: '1635796332668-78830169097d' },
   { kat: 'parfum', ad: 'Ambre Soie',    tur: 'Eau de Parfum · 75 ml',          detay: 'Amber · Vanilya · Beyaz Misk',       fiyat: 11800, rozet: '',         foto: '1733660227163-01bc46e0d7d7' },
   { kat: 'parfum', ad: 'Cristal Pur',   tur: 'Eau de Toilette · 100 ml',       detay: 'Limon · Deniz Tuzu · Ambergris',     fiyat: 6900,  rozet: '',         foto: '1594125311687-3b1b3eafa9f4' },
   { kat: 'parfum', ad: 'Écorce',        tur: 'Eau de Parfum · 100 ml',         detay: 'Karabiber · Sedir · Deri',           fiyat: 11200, rozet: '',         foto: '1733660227168-444e3c751a1e' },
   { kat: 'parfum', ad: "Jardin d'Hiver",tur: 'Eau de Parfum · 50 ml',          detay: 'Mimoza · İris · Badem',              fiyat: 8900,  rozet: '',         foto: '1602928298849-325cec8771c0' },
   { kat: 'parfum', ad: 'Velours Rouge', tur: 'Eau de Parfum · 100 ml',         detay: 'Kiraz · Gül · Kakao',                fiyat: 10400, rozet: '',         foto: '1608528577891-eb055944f2e7' },
   { kat: 'parfum', ad: 'Fleur de Sel',  tur: 'Eau de Toilette · 75 ml',        detay: 'Deniz Tuzu · Adaçayı · Misk',        fiyat: 7600,  rozet: '',         foto: '1676951334972-2e65e67f4cbe' },
   { kat: 'parfum', ad: 'Minuit',        tur: 'Eau de Parfum · 100 ml',         detay: 'Lavanta · Tonka · Oud',              fiyat: 12100, rozet: '',         foto: '1598634222670-87c5f558119c' },
   { kat: 'parfum', ad: 'Encens Royal',  tur: 'Extrait de Parfum · 50 ml',      detay: 'Tütsü · Mür · Labdanum',             fiyat: 17200, rozet: '',         foto: '1627933234009-0f5ce6eb4e3a' },
   { kat: 'parfum', ad: 'Lumière',       tur: 'Eau de Parfum · 50 ml',          detay: 'Portakal Çiçeği · Bal · Misk',       fiyat: 8400,  rozet: 'Yeni',     foto: '1676951394482-1e74ba15d703' },
   { kat: 'parfum', ad: 'Belle Rose',    tur: 'Eau de Parfum · 75 ml',          detay: 'Bulgar Gülü · Paçuli · Amber',       fiyat: 10900, rozet: '',         foto: '1627823569857-4d8581dc62b2' },
   { kat: 'parfum', ad: 'Iris Poudré',   tur: 'Eau de Parfum · 50 ml',          detay: 'İris · Menekşe · Pudra Misk',        fiyat: 9600,  rozet: '',         foto: '1647009822729-0076c73fe6f0' },
   { kat: 'parfum', ad: 'Aurore',        tur: 'Eau de Toilette · 100 ml',       detay: 'Greyfurt · Nane · Beyaz Odun',       fiyat: 6800,  rozet: '',         foto: '1716857591457-7d7fa45199c6' },
   { kat: 'parfum', ad: 'Rubis',         tur: 'Extrait de Parfum · 50 ml',      detay: 'Ahududu · Gül · Sandal',             fiyat: 14900, rozet: 'Yeni',     foto: '1617839400561-d55457a29da2' },

   /* ---------- DUDAK ---------- */
   { kat: 'dudak', ad: 'Rouge Velours',     tur: 'Saten Ruj',            tonlar: ['#8C3B3B', '#B5655A', '#C98B7E', '#5A1E24'], fiyat: 2950,  rozet: '',     foto: '1617422275558-e5f616302690' },
   { kat: 'dudak', ad: 'Rouge Absolu',      tur: 'Mat Ruj',              tonlar: ['#A3141E', '#7A0F1A', '#C2303A'],            fiyat: 3200,  rozet: '',     foto: '1626895872564-b691b6877b83' },
   { kat: 'dudak', ad: 'Nude Soie',         tur: 'Saten Ruj',            tonlar: ['#C98B7E', '#B97A6A', '#D9A08E'],            fiyat: 2950,  rozet: '',     foto: '1773372238338-f26460145162' },
   { kat: 'dudak', ad: 'Rosé Pétale',       tur: 'Işıltılı Ruj',         tonlar: ['#D98A8E', '#C76B78', '#E8A8A8'],            fiyat: 2950,  rozet: 'Yeni', foto: '1625093742435-6fa192b6fb10' },
   { kat: 'dudak', ad: 'Cerise',            tur: 'Kremsi Ruj',           tonlar: ['#B0303E', '#C2405A'],                       fiyat: 2800,  rozet: '',     foto: '1773372238316-5f080152bcf1' },
   { kat: 'dudak', ad: 'Laque de Nuit',     tur: 'Likit Ruj',            tonlar: ['#8E1B2E', '#B02A3A'],                       fiyat: 3400,  rozet: '',     foto: '1760860992755-c432351d47e9' },
   { kat: 'dudak', ad: 'Corail Doux',       tur: 'Saten Ruj',            tonlar: ['#E0705A', '#D85F50'],                       fiyat: 2950,  rozet: '',     foto: '1555050455-f96634b5cba6' },
   { kat: 'dudak', ad: 'Trio Pastel',       tur: "3'lü Ruj Seti",        tonlar: ['#E8A0A8', '#E07870', '#F09080'],            fiyat: 7900,  rozet: 'Set',  foto: '1571646034647-52e6ea84b28c' },
   { kat: 'dudak', ad: 'Gloss Crème',       tur: 'Dudak Parlatıcısı',    tonlar: ['#D99A8E', '#C47F78'],                       fiyat: 2400,  rozet: '',     foto: '1640317372997-b76e600ee5ef' },
   { kat: 'dudak', ad: 'Gloss Soie',        tur: 'Dudak Parlatıcısı',    tonlar: ['#E3A5A0', '#D4898A'],                       fiyat: 2400,  rozet: '',     foto: '1635263282145-253319c75fd4' },
   { kat: 'dudak', ad: 'Vinyle',            tur: 'Likit Parlak Ruj',     tonlar: ['#C2306A', '#A62958', '#D4507A'],            fiyat: 3400,  rozet: 'Yeni', foto: '1631214524049-0ebbbe6d81aa' },
   { kat: 'dudak', ad: 'Rose Ancienne',     tur: 'Likit Mat Ruj',        tonlar: ['#B5737A', '#9E5E66'],                       fiyat: 3200,  rozet: '',     foto: '1631214524115-9942bf927d4a' },
   { kat: 'dudak', ad: 'Gloss Céleste',     tur: 'Dudak Parlatıcısı',    tonlar: ['#E8B4B0', '#F0C8C0'],                       fiyat: 2400,  rozet: '',     foto: '1687195821497-fed0346cdc34' },
   { kat: 'dudak', ad: 'Carmin',            tur: 'Kremsi Ruj',           tonlar: ['#9E1B2B', '#B32234'],                       fiyat: 2950,  rozet: '',     foto: '1587313512268-a3b47aa30166' },
   { kat: 'dudak', ad: 'Rouge Éternel',     tur: 'Kalıcı Mat Ruj',       tonlar: ['#A01C24', '#8A1520'],                       fiyat: 3600,  rozet: '',     foto: '1645961359170-c01fa306aa6b' },
   { kat: 'dudak', ad: 'Rouge Classique',   tur: 'Saten Ruj',            tonlar: ['#B0202A', '#C3283A'],                       fiyat: 2950,  rozet: '',     foto: '1593939202577-6bf5b21cb507' },
   { kat: 'dudak', ad: 'Fuchsia Royal',     tur: 'Kremsi Ruj',           tonlar: ['#C2306A', '#D0407A'],                       fiyat: 2950,  rozet: '',     foto: '1773372238324-e9cffa5f45b7' },
   { kat: 'dudak', ad: 'Quatuor Rouge',     tur: "4'lü Ruj Seti",        tonlar: ['#C0304A', '#E06070', '#A02030', '#D07080'], fiyat: 10200, rozet: 'Set',  foto: '1570088727237-68500d217455' },
   { kat: 'dudak', ad: 'Prune',             tur: 'Mat Ruj',              tonlar: ['#5E2A3A', '#4A1F2E'],                       fiyat: 3200,  rozet: '',     foto: '1696255725069-0d7c0ba07f2c' },
   { kat: 'dudak', ad: 'Sable Rose',        tur: 'Saten Ruj',            tonlar: ['#A86E66', '#B98078'],                       fiyat: 2950,  rozet: '',     foto: '1618510069246-21f564373621' },
   { kat: 'dudak', ad: 'Collection Velours',tur: "5'li Ruj Seti",        tonlar: ['#8C3B3B', '#B5655A', '#C98B7E', '#5A1E24'], fiyat: 11500, rozet: 'Set',  foto: '1562986005-19082a4a9bbf' },
   { kat: 'dudak', ad: 'Mini Rouge',        tur: 'Mini Ruj',             tonlar: ['#A3141E', '#C98B7E'],                       fiyat: 1600,  rozet: '',     foto: '1610844228349-76b56e6ac462' },

   /* ---------- GÖZ ---------- */
   { kat: 'goz', ad: 'Palette Céleste',   tur: "12'li Far Paleti",    tonlar: ['#D9B9A0', '#A9785C', '#6E4636', '#C9A96E'], fiyat: 4200, rozet: '',     foto: '1768983224486-b4dcd179b4a5' },
   { kat: 'goz', ad: 'Quatuor Rosé',      tur: "4'lü Far Paleti",     tonlar: ['#E0A090', '#C76B78', '#8E4A50'],            fiyat: 2900, rozet: '',     foto: '1625093525885-282384697917' },
   { kat: 'goz', ad: 'Palette Rubis',     tur: "9'lu Far Paleti",     tonlar: ['#B03040', '#7A1F2A', '#D98A7A'],            fiyat: 3900, rozet: 'Yeni', foto: '1547934659-7fa699ef3ce0' },
   { kat: 'goz', ad: 'Prisme',            tur: 'Işıltılı Far Paleti', tonlar: ['#4A8C6A', '#D9A04A', '#B05A7A'],            fiyat: 4600, rozet: '',     foto: '1533562389935-457b1ae48a39' },
   { kat: 'goz', ad: 'Nude Essentiel',    tur: "5'li Far Paleti",     tonlar: ['#D9B9A0', '#B08A70', '#7A5A48'],            fiyat: 3200, rozet: '',     foto: '1625094640367-05f84293fe42' },
   { kat: 'goz', ad: 'Pêche',             tur: 'Far Paleti',          tonlar: ['#F0A07A', '#E08060', '#C06050'],            fiyat: 3600, rozet: '',     foto: '1583931537180-7d26921260e4' },
   { kat: 'goz', ad: 'Rose Poudre',       tur: 'Far Paleti',          tonlar: ['#E8B8B0', '#C99090', '#9A6A6A'],            fiyat: 3400, rozet: '',     foto: '1734077028880-ce01c36ddf29' },
   { kat: 'goz', ad: 'Ombre Fumée',       tur: 'Işıltılı Far',        tonlar: ['#6B4A6E', '#9A7396', '#3E2A3F'],            fiyat: 3900, rozet: '',     foto: '1548954638-082b560e0a66' },
   { kat: 'goz', ad: 'Terre Brûlée',      tur: "15'li Far Paleti",    tonlar: ['#B5653A', '#8A4A2A', '#D9A070'],            fiyat: 4800, rozet: '',     foto: '1594903696739-2551e8c2d0f1' },
   { kat: 'goz', ad: 'Palette Voyage',    tur: "6'lı Mini Palet",     tonlar: ['#D9B0A0', '#A07868', '#6A4A40'],            fiyat: 2600, rozet: '',     foto: '1583241800698-e8ab01830a07' },
   { kat: 'goz', ad: 'Coucher de Soleil', tur: 'Far Paleti',          tonlar: ['#E07050', '#C05040', '#F0A060'],            fiyat: 3900, rozet: '',     foto: '1533562530973-424ab36f1448' },
   { kat: 'goz', ad: 'Pigments Précieux', tur: 'Toz Far',             tonlar: ['#4A6A8C', '#6A8C4A', '#8C4A6A'],            fiyat: 2700, rozet: '',     foto: '1677001458909-76d7d788b004' },
   { kat: 'goz', ad: 'Cils Infinis',      tur: 'Hacim Maskara',       tonlar: ['#141210'],                                  fiyat: 1950, rozet: '',     foto: '1631214540553-ff044a3ff1d4' },
   { kat: 'goz', ad: 'Regard Noir',       tur: 'Uzatıcı Maskara',     tonlar: ['#0A0908'],                                  fiyat: 1950, rozet: '',     foto: '1512207159096-c2c91b1dfadd' },
   { kat: 'goz', ad: 'Volume Absolu',     tur: 'Hacim Maskara',       tonlar: ['#141210'],                                  fiyat: 2100, rozet: 'Yeni', foto: '1670832209136-fad04d9920f9' },
   { kat: 'goz', ad: 'Cils de Soie',      tur: 'Kıvırıcı Maskara',    tonlar: ['#1E1612'],                                  fiyat: 1950, rozet: '',     foto: '1758738880203-8968fb4eda82' },
   { kat: 'goz', ad: 'Mascara Or',        tur: 'Su Geçirmez Maskara', tonlar: ['#0A0908'],                                  fiyat: 2200, rozet: '',     foto: '1706170498499-235824fd317c' },
   { kat: 'goz', ad: 'Trait Parfait',     tur: 'Likit Eyeliner',      tonlar: ['#0A0908'],                                  fiyat: 1700, rozet: '',     foto: '1631214524020-7e18db9a8f92' },
   { kat: 'goz', ad: 'Gel Noir',          tur: 'Jel Eyeliner',        tonlar: ['#0A0908', '#3A2A26'],                       fiyat: 1800, rozet: '',     foto: '1620804587331-effc68d47d7e' },
   { kat: 'goz', ad: 'Stylo Précis',      tur: 'Kalem Eyeliner',      tonlar: ['#0A0908'],                                  fiyat: 1600, rozet: '',     foto: '1631237535134-e009a5939d9c' },
   { kat: 'goz', ad: 'Feutre Intense',    tur: 'Keçe Uçlu Eyeliner',  tonlar: ['#0A0908'],                                  fiyat: 1650, rozet: '',     foto: '1597225281099-88c45ee7fc2b' },

   /* ---------- TEN ---------- */
   { kat: 'ten', ad: 'Poudre Libre',    tur: 'Gevşek Pudra',          tonlar: ['#E8D2B8', '#D9BC9C'],            fiyat: 3200, rozet: '',         foto: '1515688594390-b649af70d282' },
   { kat: 'ten', ad: 'Teint Soie',      tur: 'Likit Fondöten',        tonlar: ['#F0D4BC', '#E8C8A8', '#D4AE8A', '#B88E6A', '#8E6446', '#6B4630'], fiyat: 4400, rozet: 'Yeni',     foto: '1627885793933-584e53987c14' },
   { kat: 'ten', ad: 'Poudre Rosée',    tur: 'Pudra',                 tonlar: ['#E8B8A8', '#D9A090'],            fiyat: 2900, rozet: '',         foto: '1701271482230-5ecaec3cd3e1' },
   { kat: 'ten', ad: 'Éclat Pêche',     tur: 'Işıltılı Pudra',        tonlar: ['#F0C0A0', '#E0A888'],            fiyat: 2900, rozet: '',         foto: '1531646317777-0619c7c5d1d3' },
   { kat: 'ten', ad: 'Fond Lumière',    tur: 'Aydınlatıcı Fondöten',  tonlar: ['#E0BC98', '#C9A07A', '#9A6E4E', '#6E4A32'],            fiyat: 4600, rozet: '',         foto: '1654973433534-1238e06f6b38' },
   { kat: 'ten', ad: 'Palette Contour', tur: "6'lı Kontür Paleti",    tonlar: ['#E8D0B0', '#C9A07A', '#8A6A4A'], fiyat: 3800, rozet: '',         foto: '1583241800804-8eea95214a87' },
   { kat: 'ten', ad: 'Bronze Soleil',   tur: 'Bronzlaştırıcı',        tonlar: ['#B88A5A', '#9A6A40'],            fiyat: 3100, rozet: '',         foto: '1617422275559-0db290a4ac79' },
   { kat: 'ten', ad: 'Prisme Visage',   tur: "4'lü Allık Paleti",     tonlar: ['#F0A080', '#E08A70', '#C97060'], fiyat: 3900, rozet: '',         foto: '1590156424570-698d124ec7dd' },
   { kat: 'ten', ad: 'Poudre Compacte', tur: 'Sıkıştırılmış Pudra',   tonlar: ['#D9BC9C', '#C9A888', '#A88060', '#7A5238'],            fiyat: 3300, rozet: '',         foto: '1737016765829-5f8e43b2cbe3' },
   { kat: 'ten', ad: 'Blush Corail',    tur: 'Allık',                 tonlar: ['#E8806A', '#D86F5A'],            fiyat: 2700, rozet: '',         foto: '1590156351935-500f39544b27' },
   { kat: 'ten', ad: "Écrin d'Or",      tur: 'Kompakt Pudra',         tonlar: ['#E0C8A8', '#C9AE8A'],            fiyat: 3600, rozet: 'Numaralı', foto: '1737014976491-9d4f2cc243ff' },
   { kat: 'ten', ad: 'Voile Satin',     tur: 'Kompakt Pudra',         tonlar: ['#E8D0B8', '#D4B898'],            fiyat: 3400, rozet: '',         foto: '1737015601064-9fa5d860ccb8' },
   { kat: 'ten', ad: 'Poudre Céleste',  tur: 'Işıltı Pudrası',        tonlar: ['#F0E0D0', '#E0C8B0'],            fiyat: 3000, rozet: '',         foto: '1737014892220-4123c7e020a1' },
   { kat: 'ten', ad: 'Blush Rubis',     tur: 'Toz Allık',             tonlar: ['#C05060', '#A84050'],            fiyat: 2700, rozet: '',         foto: '1560130055-e3306e04884b' },
   { kat: 'ten', ad: 'Glow Rosé',       tur: 'Krem Allık',            tonlar: ['#E8A0A0', '#D88A8A'],            fiyat: 2600, rozet: 'Yeni',     foto: '1503236823255-94609f598e71' },
   { kat: 'ten', ad: 'Palette Joues',   tur: "5'li Allık Paleti",     tonlar: ['#E890A0', '#D07080', '#F0A890'], fiyat: 3800, rozet: '',         foto: '1602558618194-3037081afe0d' },
   { kat: 'ten', ad: 'Blush Velours',   tur: 'Toz Allık',             tonlar: ['#B87078', '#A05A62'],            fiyat: 2700, rozet: '',         foto: '1632322781997-8fb327c7ac9b' },
   { kat: 'ten', ad: 'Teint Nu',        tur: 'Ten Eşitleyici',        tonlar: ['#E8C8A8', '#D4AE8A', '#A07450', '#6B4630'],            fiyat: 3900, rozet: '',         foto: '1716287384717-972e03bf4179' },
   { kat: 'ten', ad: 'Mosaïque',        tur: 'Aydınlatıcı Mozaik',    tonlar: ['#E8B8A0', '#C99080', '#F0D0B8'], fiyat: 3500, rozet: '',         foto: '1606876430311-6b09172238b9' },

   // Hediye setleri: imza kutusunda, kurdele ve mühürle
   { kat: 'set', ad: 'Coffret Royal',      tur: 'Parfüm & Ruj Seti',      detay: "L'Or de Nuit 50 ml · Rouge Absolu · Gravür",  fiyat: 16900, rozet: 'Numaralı', foto: '1638225437870-1090bc859162' },
   { kat: 'set', ad: 'Le Rituel Noir',     tur: 'Tam Ritüel Kutusu',      detay: 'Parfüm · Ruj · Allık · Kokulu Mum',            fiyat: 22500, rozet: 'Yeni',     foto: '1761156337873-b9c9d3d43ebe' },
   { kat: 'set', ad: "Trésor d'Or",        tur: 'Altın Hediye Kutusu',    detay: 'Or Liquide 30 ml · Gloss Doré',                fiyat: 21400, rozet: '',         foto: '1672575007490-8b4764e43e68' },
   { kat: 'set', ad: 'Discovery Privée',   tur: "6'lı Mini Parfüm Seti",  detay: '6 × 10 ml imza koku',                         fiyat: 6900,  rozet: 'Yeni',     foto: '1764385827123-45525c44373c' },
   { kat: 'set', ad: 'Duo Rubis',          tur: 'Parfüm & Ruj İkilisi',   detay: 'Rubis 50 ml · Cerise',                         fiyat: 16800, rozet: '',         foto: '1671150590216-f138600130ce' },
   { kat: 'set', ad: 'Rose Éternelle',     tur: 'Gül Koleksiyonu Kutusu', detay: 'Belle Rose · Rose Céleste mini · Gül Mum',     fiyat: 14600, rozet: '',         foto: '1625552186152-668cd2f0b707' },
   { kat: 'set', ad: 'Trio Rouge',         tur: "3'lü Ruj Kutusu",        detay: 'Rouge Absolu · Cerise · Laque de Nuit',        fiyat: 8200,  rozet: '',         foto: '1570088727237-68500d217455' },
   { kat: 'set', ad: 'Palette des Saisons',tur: 'Dudak & Allık Seti',     detay: '4 ruj tonu · Blush Rubis',                     fiyat: 9400,  rozet: '',         foto: '1631214499500-2e34edcaccfe' },
   { kat: 'set', ad: 'Atelier Pinceaux',   tur: 'Fırça & Ten Seti',       detay: '5 fırça · Teint Soie · Poudre Compacte',       fiyat: 8900,  rozet: '',         foto: '1596462502278-27bfdc403348' },
   { kat: 'set', ad: 'Nuit Bleue',         tur: 'Erkek Hediye Seti',      detay: 'Bois Secret 50 ml · Ud Sabunu',                fiyat: 17400, rozet: '',         foto: '1669994814741-fa5a07c97c67' },
   { kat: 'set', ad: 'Jardin Secret',      tur: 'Bahar Kutusu',           detay: "Jardin d'Hiver · Pétale Nu mini · Nude Soie",  fiyat: 13200, rozet: '',         foto: '1707944145479-12755f0434d8' },
   { kat: 'set', ad: 'Bouquet Poudré',     tur: 'Pudra Hediye Seti',      detay: 'Iris Poudré 50 ml · Rosé Pétale',              fiyat: 12300, rozet: '',         foto: '1521478706270-f2e33c203d95' },
   { kat: 'set', ad: 'Écrin Rose',         tur: 'Pembe Hediye Kutusu',    detay: 'Lumière 50 ml · Glow Rosé',                    fiyat: 10600, rozet: '',         foto: '1617118601021-4992c028fe5d' },
   { kat: 'set', ad: 'Soirée',             tur: 'Gece Makyaj Seti',       detay: 'Rouge Velours · Rimel · Göz Kalemi',           fiyat: 7600,  rozet: '',         foto: '1509024102370-fd7802f4a7a7' },
   { kat: 'set', ad: 'Petit Cadeau',       tur: 'Mini Keşif Kutusu',      detay: '3 × 10 ml parfüm · Mini Ruj',                  fiyat: 4200,  rozet: '',         foto: '1668463876833-339717e58c4c' },
   { kat: 'set', ad: 'Coffret Doré',       tur: 'Lüks Ritüel Seti',       detay: 'Ambre Noir · Rouge Absolu · İpek Kurdele',     fiyat: 19800, rozet: '',         foto: '1764385827580-7a602f33c524' },
   { kat: 'set', ad: 'Cadeau Signature',   tur: 'Kişiye Özel Kutu',       detay: 'Seçtiğiniz parfüm · Gravür · Mühür',           fiyat: 15500, rozet: 'Özel',     foto: '1713496736683-ffb12c754c27' }
];

const KATEGORI_ADLARI = { parfum: 'Parfüm', dudak: 'Dudak', goz: 'Göz', ten: 'Ten', set: 'Hediye Seti' };

/* Bir ürün için kart HTML'i üretir.
   buyuk: true ise kart iki satır kaplar (vitrin için). */
function urunKarti(urun, buyuk = false) {
   const fotoAdres = `https://images.unsplash.com/photo-${urun.foto}?w=${buyuk ? 900 : 600}&q=80&auto=format&fit=crop`;
   const fiyat = urun.fiyat.toLocaleString('tr-TR') + ' ₺';
   const alt = urun.tonlar
      ? `<div class="tonlar" aria-label="Renk tonları">${urun.tonlar.map(t => `<i style="--ton:${t}"></i>`).join('')}</div>`
      : `<p class="urun-nota">${urun.detay}</p>`;
   // Makyaj ürünleri aynada açılır, parfümler gravürle alınır, setler kutu ritüeline gider
   const link = urun.kat === 'set'
      ? '<a href="ayricaliklar.html" class="urun-link">Ritüeli Gör</a>'
      : urun.kat === 'parfum'
      ? '<a href="ayricaliklar.html#gravur" class="urun-link">Gravürle Al</a>'
      : `<a href="ayna.html?urun=${encodeURIComponent(urun.ad)}" class="urun-link">Aynada Dene</a>`;

   return `
      <article class="urun-kart${buyuk ? ' buyuk' : ''}" data-tur="${urun.kat}" data-fiyat="${urun.fiyat}">
         <div class="urun-foto"><img src="${fotoAdres}" alt="${urun.ad} — ${urun.tur}" loading="lazy"></div>
         ${urun.rozet ? `<span class="urun-rozet">${urun.rozet}</span>` : ''}
         <div class="urun-bilgi">
            <p class="urun-tur">${urun.tur}</p>
            <h3 lang="fr">${urun.ad}</h3>
            ${alt}
            <div class="urun-alt">
               <span class="urun-fiyat">${fiyat}</span>
               <div class="urun-eylem">
                  ${link}
                  <button type="button" class="urun-sepet" data-sepete data-ad="${urun.ad}" data-tur="${urun.tur}" data-fiyat="${urun.fiyat}" data-foto="${urun.foto}" aria-label="${urun.ad} sepete ekle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h14l-1.2 12H6.2z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg></button>
               </div>
            </div>
         </div>
      </article>`;
}
