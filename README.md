# SSAT 2026 · Scientific Study Appraisal Tool

[Uygulama](https://firat707.github.io/Enki/) · [White paper](SSAT-2026.pdf) · [Supabase ve Groq kurulumu](https://firat707.github.io/Enki/kurulum.html)

Prof. Dr. Mehmet Fırat · Mitranlil AI kurucusu · [ORCID](https://orcid.org/0000-0001-8707-5918) · mfirat@anadolu.edu.tr

SSAT birincil araştırmaların ve araştırma planlarının iddialarını, dayanaklarını ve sınırlılıklarını ayrı değerlendirir. 12 boyut ve dokuz modülde 54 madde vardır. Her iddianın deseni ve yapay zekâ kullanımı uygulanacak alt kümeyi belirler. Toplam kalite puanı üretilmez. Kural setinin ampirik geçerlik ve güvenirliği sınanmamıştır.

## İlk kullanım

“Öğrenci memnuniyeti” örneğini seçin veya PDF, DOCX ya da TXT yükleyin. Yapıştırılan metin de kullanılabilir. Kaynağı ve deseni kontrol ettikten sonra iddiayı inceleyin. Yerel dil kalıpları ve sayısal kontroller, insanın doğrulaması gereken pasajları gösterir. Görsel metin tanıma yoktur. İki değerlendirici aynı cihazda sırayla çalışır. İlk kararlar kilitlendikten sonra yüzde uyumu, Cohen κ ve uzlaşı görünür.

## Veri yönetimi

- Dosyayı açmak için hesap gerekmez. Kaydet düğmesiyle tam çalışma bu tarayıcının IndexedDB alanında tutulabilir.
- E-posta hesabı ile isteğe bağlı rapor kaydı Supabase kullanır. Kullanıcı onaylarsa JSON raporu hesapta ayrı bir kopya olarak saklanır. Kaynak dosya dizisi gönderilmez. Alıntılar ve notlar hassas bilgi içerebilir.
- İsteğe bağlı Groq incelemesi seçili iddia, desen, belge türü, düzenlenebilir kaynak metni ve modüle ait altı soruyla sınırlıdır. Tekil eşleşmeyen alıntılar gizlenir. Yorumlar insan karar alanlarına otomatik aktarılmaz.
- Supabase proje adresi ve yayımlanabilir anahtarı config.js içindedir. Gizli anahtarlar yalnızca Edge Function ortamında tutulur.

## Kurulum ve test

1. Supabase SQL Editor içinde [SSAT şemasını](supabase/migrations/0002_ssat.sql) çalıştırın. Bu uygulama için gereken tek SQL dosyası budur.
2. [İşlev kodunu](supabase/functions/ssat-review/index.ts) ssat-review adıyla dağıtın. İşlev oturum belirtecini Auth ile doğrular. Ayrıntılar [kurulum kılavuzunda](https://firat707.github.io/Enki/kurulum.html).
3. Kök dizinde `python3 -m http.server 8080` çalıştırıp http://localhost:8080/ adresini açın. Yerel motor testleri için `node --test engine.test.mjs` çalıştırın. İşlevin CORS ayarı yayımlanan site içindir.
4. Ölçütleri değiştirirken bank.js, işlevin BANK sabiti ve white paper dizinini aynı sürümde tutun.

© 2026 Mitranlil Yapay Zekâ Entegrasyon Çözümleri A.Ş. Tüm hakları saklıdır. Yazılım lisansları assets/NOTICE.txt dosyasındadır.
