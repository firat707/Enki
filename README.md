# SSAT 2026 · Scientific Study Appraisal Tool

[Uygulamayı aç](https://firat707.github.io/Enki/) · [Teknik white paper](SSAT-2026.pdf) · [MMAT ve hesap](https://firat707.github.io/Enki/mmat.html)

**Prof. Dr. Mehmet Fırat**, Mitranlil AI kurucusu · [ORCID](https://orcid.org/0000-0001-8707-5918) · mfirat@anadolu.edu.tr

SSAT her bilimsel iddiayı kaynak metin, araştırma deseni ve gerekçeli değerlendirmeyle birlikte inceler. Bir çalışmanın farklı iddiaları farklı düzeyde desteklenebilir. Tek bir kalite puanı hesaplanmaz.

## İlk inceleme

1. **Çalışma ekle** bölümünde **Öğrenci memnuniyeti** örneğini seçin. Kendi belgeniz için PDF, DOCX veya TXT yükleyin ya da metin yapıştırın ve **SSAT ile değerlendir** düğmesini kullanın.
2. Deseni ve sonuç cümlesini kontrol edin. **Çalışma alanını aç** düğmesine basın.
3. Geri bildirimde paydanın hangi öğrenci grubunu kapsadığını inceleyin. Kaynaktan ilgili cümleyi seçip ölçüte bağlayın.
4. **Raporu aç** ile taslağı okuyun. Yazdırma ekranından PDF kaydedebilir, madde tablosunu CSV veya inceleme verilerini JSON olarak alabilirsiniz.

## Kapsam ve sınırlar

- 9 modülde 54 madde bulunur. Desen ve yapay zekâ kullanımına göre ilgili alt küme açılır. Türkçe ve İngilizce metinlerde yerel dil kalıpları olası iddiaları ve kontrol gerektiren ifadeleri işaretler. Taranmış görseller için OCR yoktur.
- Araştırmacı yöntem ve raporlama hakkındaki kararları ayrı kaydeder. İki değerlendirici aynı tarayıcıda sırayla çalışır. İlk yanıtlar kilitlendikten sonra uyum, Cohen κ ve uzlaşı ekranı açılır. Bu ayrım ayrı hesaplarla erişim denetimi sağlamaz.
- Kural seti 0.1 için ampirik geçerlik ve güvenirlik bulgusu yoktur. Otomatik kontroller bağlamı kaçırabilir. Her kararı kaynak metne göre doğrulayın.
- Yerel SSAT için hesap ve API anahtarı gerekmez. Kalıcı kayıt seçilirse metin ve yanıtlar bu tarayıcının IndexedDB alanında saklanır. Dışa aktarımlar çalışma içeriği barındırabilir.
- İsteğe bağlı MMAT bulut okuması kullanıcı onayı ve hesap hakkı gerektirir. Ayrı bir sonuç üretir. SSAT kararlarını değiştirmez.

## Ortak çalışma listesi

SSAT ve MMAT aynı kaynağı paylaşır. MMAT tablosunda bir ölçütün altındaki **Metinde ara** düğmesi, yerel sözcük eşleşmelerini ve tam metin aramasını açar. Bu eşleşmeler herhangi bir yanıtı otomatik işaretlemez. Mevcut MMAT kayıtları `mmat2018.v1` anahtarında kalır. Yeni girişler varsayılan olarak geçicidir. MMAT için **MMAT kaydet**, SSAT için **Kaydet** ayrı kayıt oluşturur. Birini silmek diğerini silmez.

## Geliştirme

Kök dizinde `python3 -m http.server 8080` çalıştırın ve http://localhost:8080/ adresini açın. Derleme gerekmez. Motor testleri için Node.js 22 veya üzeriyle `node --test engine.test.mjs` çalıştırın.

| Dosya | İşlev |
|---|---|
| `index.html`, `style.css`, `app.js` | Belge okuma, inceleme, sürümler, yerel kayıt ve raporlar |
| `bank.js` | Ölçütler, boyutlar ve kanıt örnekleri |
| `engine.js` | Desen seçimi, metin taraması, tutarlılık ve uyum |
| `cloud.js` | İzinli MMAT isteği ve alıntı eşleştirme |
| `assets/` | Yerel PDF.js, fflate, Supabase istemcisi, Inter, Inter Tight ve JetBrains Mono yazı tipleri ve lisanslar |

## MMAT 2018 ve hesap hizmetleri

Aşağıdaki kurulum ve paket bilgileri yalnızca hesaplı MMAT hizmeti içindir. Yer tutucular içeren `config.js` ile hesap ve bulut işlevleri devre dışıdır. Yerel SSAT ile elle MMAT çalışmaya devam eder.

### Özellikler

- PDF yükleme ya da metin yapıştırma ile çalışma ekleme. PDF metni tarayıcı içinde pdf.js ile çıkarılır.
- Yapay zekâ destekli kategori önerisi, S1 ve S2 tarama soruları ve her ölçüt için Yes, No ya da Can't tell önerisi. Her öneri bir gerekçe ve metinde doğrulanan bir alıntı ile verilir.
- Karma yöntem çalışmalarında 1, uygun nicel kategori (2, 3 ya da 4) ve 5 numaralı ölçütlerin birlikte uygulanması ve 5.5 ölçütü için uyarı.
- İki değerlendirici ve uzlaşı sütunları, yüzde uyum ve Cohen'in kappa katsayısı.
- Ölçüt bazındaki tablonun ve verilerin dışa aktarımı (HTML, CSV).
- Kayıt ve giriş: e-posta doğrulamalı hesap, şifre sıfırlama.
- Her yeni hesaba bir ücretsiz değerlendirme hakkı tanımlanır. Hak bittiğinde ücretli paketler ve talep formu gösterilir: 5 değerlendirme ya da 50.000 kelime (1.000 TL), 10 değerlendirme ya da 100.000 kelime (1.800 TL), sınırsız değerlendirme (7.000 TL). Her pakete deneyimli insan editör değerlendirmesi eklenebilir (2.500 TL).
- Kullanıcının yapay zekâ değerlendirmeleri hesabına kaydedilir ve "Hesabım" bölümünden yeniden listeye eklenebilir.
- Yönetici hesabı gelen talepleri görür, ödeme alındıktan sonra "Paketi tanımla" ile hakları tek tıkla tanımlar ve talepleri CSV olarak indirir.

### Dosyalar

| Yol | İçerik |
|---|---|
| `mmat.html` | Eski adresleri ana sayfadaki ortak editöre yönlendirir. |
| `config.js` | Supabase proje adresi ve genel (anon) anahtar. |
| `supabase/migrations/0001_enki.sql` | Veritabanı şeması, güvenlik kuralları (RLS), paket hakkı işlevleri. |
| `supabase/functions/appraise/index.ts` | Yapay zekâ değerlendirmesini sunucuda yapan Edge Function. |
| `claude-artifact/` | Aynı aracın claude.ai artifact ortamında çalışan önceki sürümü. |

### Paket kuralları

- Deneme: 1 değerlendirme, kelime sınırı yok.
- 5 ve 10 değerlendirmelik paketlerde değerlendirme sayısı ve kelime sayısı birlikte izlenir. Bir değerlendirme için en az bir değerlendirme hakkı ve çalışmanın kelime sayısı kadar kelime hakkı gerekir. Hangisi önce biterse paket o anda biter.
- Kelime sayısı, kaynakça çıkarıldıktan sonra yapay zekâya gönderilen metin üzerinden sunucuda hesaplanır.
- Hak, yapay zekâ çağrısından önce ayrılır. Çağrı başarısız olursa hak iade edilir.
- Paket fiyatı sunucuda hesaplanır; tarayıcıdan gönderilen tutar dikkate alınmaz.

### Kurulum

Aşağıdaki adımlar hesap açma ve ücretli hizmet kullanımı içerdiği için kurum adına yapılmalıdır.

1. https://supabase.com adresinde bir hesap ve yeni bir proje oluşturun (bölge olarak Avrupa'daki bir bölge, örneğin Frankfurt, seçilebilir).
2. Supabase panelinde SQL Editor'ü açın, `supabase/migrations/0001_enki.sql` dosyasının içeriğini yapıştırıp çalıştırın.
3. Authentication > Sign In / Providers bölümünde e-posta ile kaydın açık olduğunu ve "Confirm email" seçeneğinin işaretli olduğunu denetleyin.
4. Authentication > URL Configuration bölümünde Site URL alanına `https://firat707.github.io/Enki/` yazın ve aynı adresi Redirect URLs listesine ekleyin.
5. https://console.anthropic.com adresinden bir API anahtarı oluşturun. Kullanım, çağrı başına ücretlendirilir.
6. Supabase CLI ile Edge Function'ı yükleyin:

   ```
   supabase login
   supabase link --project-ref PROJE-KIMLIGI
   supabase secrets set ANTHROPIC_API_KEY=...
   supabase functions deploy appraise
   ```

   İsteğe bağlı değişkenler: `ENKI_MODEL` (varsayılan `claude-opus-5-5`), `ENKI_EFFORT` (varsayılan `medium`), `ENKI_ALLOWED_ORIGIN` (örneğin `https://firat707.github.io`).
7. `config.js` dosyasına Project Settings > API sayfasındaki proje adresini ve anon anahtarını yazın.
8. Sayfadan kendi hesabınızla kayıt olun, e-postanızı doğrulayın, ardından SQL Editor'de kendinizi yönetici yapın:

   ```sql
   update public.profiles set is_admin = true where email = 'sizin@adresiniz';
   ```

Anthropic API anahtarı yalnızca Supabase gizli değişkeni olarak tutulur. Depoya, `config.js` dosyasına ya da sayfaya yazılmaz.

#### Bilinen sınırlar

- Supabase ücretsiz planında bir Edge Function çağrısı yaklaşık 150 saniye ile sınırlıdır. Uzun makalelerde süre aşılırsa `ENKI_EFFORT=low` ayarı denenebilir ya da ücretli plana geçilebilir.
- Supabase'in yerleşik e-posta gönderimi saatlik düşük bir sınıra sahiptir. Gerçek kullanımda Authentication > SMTP Settings bölümünden kurumun e-posta sunucusu tanımlanmalıdır.
- KVKK aydınlatma ve onay metinleri taslaktır; kurumun hukuki metniyle karşılaştırılmalıdır.

### Veri

Hesap bilgileri, paket hakları, talepler ve değerlendirme sonuçları Mitranlil AI'in Supabase veritabanında tutulur. Makale metni değerlendirme için yapay zekâ hizmetine gönderilir, veritabanına kaydedilmez.

### Bilimsel temel

Cohen, J. (1960). A coefficient of agreement for nominal scales. *Educational and Psychological Measurement, 20*(1), 37–46. https://doi.org/10.1177/001316446002000104

Fırat, M. (2022). *Karma yöntem araştırmaları: Yöntembilimde açıklığın yükselişi*. Nobel Akademik Yayıncılık.

Hong, Q. N., Fàbregues, S., Bartlett, G., Boardman, F., Cargo, M., Dagenais, P., Gagnon, M.-P., Griffiths, F., Nicolau, B., O'Cathain, A., Rousseau, M.-C., Vedel, I., & Pluye, P. (2018). The Mixed Methods Appraisal Tool (MMAT) version 2018 for information professionals and researchers. *Education for Information, 34*(4), 285–291. https://doi.org/10.3233/EFI-180221

Hong, Q. N., Pluye, P., Fàbregues, S., Bartlett, G., Boardman, F., Cargo, M., Dagenais, P., Gagnon, M.-P., Griffiths, F., Nicolau, B., O'Cathain, A., Rousseau, M.-C., & Vedel, I. (2018). *Mixed Methods Appraisal Tool (MMAT), version 2018* (Registration of Copyright No. 1148552). Canadian Intellectual Property Office, Industry Canada.

Landis, J. R., & Koch, G. G. (1977). The measurement of observer agreement for categorical data. *Biometrics, 33*(1), 159–174. https://doi.org/10.2307/2529310

### Lisans ve iletişim

© 2026 Mitranlil Yapay Zekâ Entegrasyon Çözümleri A.Ş. Tüm hakları saklıdır. Bilgi: https://mitranlil.tr/
