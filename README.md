# Enki · MMAT 2018

[Enki’yi aç](https://firat707.github.io/Enki/) · [Yapay zekâ kurulumu](https://firat707.github.io/Enki/enki-kurulum.html) · [Önceki sürümün arşivi](yedek/ssat-2026/)

Prof. Dr. Mehmet Fırat · Mitranlil AI kurucusu · [ORCID](https://orcid.org/0000-0001-8707-5918) · mfirat@anadolu.edu.tr

**Örnek sonucu gör** ile giriş yapmadan kurgusal bir çalışmayı inceleyin. Kendi çalışmanız için PDF, DOCX veya TXT ekleyin ya da metni yapıştırın. Metin katmanı olmayan taramalar için önce OCR gerekir. Dosyalar tarayıcıda okunur.

## Değerlendirme

- Yapay zekâ incelemesi için giriş yapın ve gönderilecek metni kontrol edin. Otomatik önizleme 8.200 karakterle sınırlıdır. İçeriği 14.000 karaktere kadar düzenleyebilirsiniz. Sadece onaylanan metin ve varsa tür seçimi Supabase üzerinden Groq’a gider. Özellikle uzun çalışmalarda kapsamı doğrulayın.
- Model çalışma türünü gerekçelendirir ve MMAT ölçütlerini tek tek yanıtlar. Kesin bir yanıtın alıntısı kaynak metinde tek bir konumda bulunamazsa Enki yanıtı “Belirtilmemiş” olarak gösterir. Metin eşleşmesi bilimsel yorumu doğrulamaz. Son kararı araştırmacı verir.
- İlk sonucu koruyarak kendi kopyanızı düzenleyebilirsiniz. İki araştırmacı boş formdan başlayıp yanıtlarını ayrı sekme düğmelerinde kaydedebilir ve uzlaşı oluşturabilir. Roller aynı tarayıcıda birbirinin yanıtlarını görebilir. Uyum ve Cohen κ ortak yanıtlı yöntem ölçütleri üzerinden hesaplanır.
- Ön eleme soruları puana katılmaz. Enki her ikisi de “Evet” olduğunda ve ilgili tüm ölçütler yanıtlandığında beş üzerinden karşılanan ölçüt sayısını ve yüzdesini hesaplar. Karma yöntemde nitel, nicel ve karma yöntem grupları için ayrı sonuçlar ve en düşük grup puanı gösterilir. Yetersiz bilgi ile olumsuz yanıt ayrı raporlanır. Tek puana dayalı kalite sınıfı veya dışlama eşiği uygulanmaz.
- Sonuçları yazdırın, PDF olarak saklayın veya CSV indirin. Birden fazla çalışmayı tablo halinde karşılaştırabilirsiniz.

## Hesaplar ve uzman talepleri

Mevcut Supabase kurulumunda SQL değişikliği gerekmez. Yeni Edge Function adı `enki-mmat`. Kod [index.ts](supabase/functions/enki-mmat/index.ts) içindedir. `GROQ_API_KEY` yalnızca Supabase Secrets alanında tutulur. Mevcut kullanım kotası ortaktır.

Hesaba kaydedilen raporlar, seçilmiş alıntıları, notları ve yanıtları içerir. Tam dosya saklanmaz. Mevcut `public.ssat_reports` tablosunda Enki kayıtlarının `report.product` alanı `enki-mmat-2018` değerini taşır. Satır düzeyi güvenlik, kullanıcıların kendi kayıtlarını görmesini sağlar.

**1.000 TL** çalışma başına isteğe bağlı insan değerlendirmesi ücretidir. Kullanıcının onayı ile başlık, ad, e-posta, varsa not ve talep numarası saklanır. Yetkili ekip Supabase Table Editor içinde başlığı “Enki · Uzman talebi” ile başlayan satırları takip eder. Aşağıdaki sorgu yönetici içindir. Kullanıcı beyanlarını iletişim sırasında doğrulayın. Otomatik tahsilat, e-posta veya belge aktarımı yoktur.

```sql
select id, created_at, owner_id, report
from public.ssat_reports
where report->>'product' = 'enki-mmat-2018'
  and report->>'kind' = 'expert'
order by created_at desc;
```

## Bilimsel kaynaklar

Hong QN, Pluye P, Fàbregues S ve ark. (2018). [Mixed Methods Appraisal Tool, version 2018](https://mixedmethodsappraisaltoolpublic.pbworks.com/w/page/24607821/FrontPage). Canadian Intellectual Property Office, #1148552. [Türkçe çeviri](https://mixedmethodsappraisaltoolpublic.pbworks.com/w/page/127425674/Translations), Atike Nilay Kublashvili ve ark. (2020). [MMAT sonuçlarının raporlanması](https://mixedmethodsappraisaltoolpublic.pbworks.com/w/file/fetch/140056890/Reporting%20the%20results%20of%20the%20MMAT.pdf) (2020).

Enki bağımsız bir uygulamadır. MMAT eğitim ve araştırma amaçlı kullanıma ücretsiz sunulur. Yapay zekâ yorumları ve Enki’deki kısa açıklamalar MMAT yazarları tarafından onaylanmış değildir.

## Yerel kontrol

Node.js 24 ile `node --test mmat.test.mjs` ve ardından `python3 -m http.server 8080` çalıştırın. Sunucu yalnızca yayımlanmış GitHub Pages alanından gelen tarayıcı isteklerine izin verir. [Kütüphane lisansları](assets/NOTICE.txt).
