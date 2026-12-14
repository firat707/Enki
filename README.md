# Enki | Karma Yöntem Değerlendirme Editörü

Enki, araştırmaların ve araştırma önerilerinin bilimsel ve yöntemsel değerlendirmesini Mixed Methods Appraisal Tool (MMAT) sürüm 2018 ölçütlerine göre ölçüt düzeyinde yapan bir web arayüzüdür. Enki bir MitrÆnlil ürünüdür.

## Özellikler

- PDF yükleme ya da metin yapıştırma ile çalışma ekleme. PDF metni tarayıcı içinde pdf.js ile çıkarılır.
- Yapay zekâ destekli kategori önerisi, S1 ve S2 tarama soruları ve her ölçüt için Yes, No ya da Can't tell önerisi. Her öneri bir gerekçe ve metinde doğrulanan bir alıntı ile verilir.
- Karma yöntem çalışmalarında 1, uygun nicel kategori (2, 3 ya da 4) ve 5 numaralı ölçütlerin birlikte uygulanması ve 5.5 ölçütü için uyarı.
- İki değerlendirici ve uzlaşı sütunları, yüzde uyum ve Cohen'in kappa katsayısı.
- Ölçüt bazındaki tablonun ve verilerin dışa aktarımı (HTML, CSV).
- Hesap başına bir ücretsiz deneme. İkinci denemede ücretli paketler (5 değerlendirme ya da 50.000 kelime, 10 değerlendirme ya da 100.000 kelime, sınırsız değerlendirme; isteğe bağlı insan editör değerlendirmesi) ve talep formu gösterilir. Talepler sayfa sahibinin görebildiği "Gelen talepler" bölümünde listelenir.

## Çalışma ortamı

`index.html` tek dosyalık bir sayfadır ve claude.ai artifact ortamında çalışacak biçimde yazılmıştır. Yapay zekâ çağrısı (`sample`), dosya indirme (`downloads`), kullanıcı kimliği (`user`) ve veri saklama (`db`) bu ortamın `window.claude.use()` arayüzü üzerinden sağlanır. Gerekli yetenek bildirimi `capabilities.json` dosyasındadır. Sayfa bu ortamın dışında açıldığında çalışma ekleme, elle değerlendirme, uyum hesabı ve dışa aktarma çalışır. Yapay zekâ önerisi, deneme hakkı ve talep kaydı ise çalışmaz.

## Bilimsel temel

Cohen, J. (1960). A coefficient of agreement for nominal scales. *Educational and Psychological Measurement, 20*(1), 37–46. https://doi.org/10.1177/001316446002000104

Fırat, M. (2022). *Karma yöntem araştırmaları: Yöntembilimde açıklığın yükselişi*. Nobel Akademik Yayıncılık.

Hong, Q. N., Fàbregues, S., Bartlett, G., Boardman, F., Cargo, M., Dagenais, P., Gagnon, M.-P., Griffiths, F., Nicolau, B., O'Cathain, A., Rousseau, M.-C., Vedel, I., & Pluye, P. (2018). The Mixed Methods Appraisal Tool (MMAT) version 2018 for information professionals and researchers. *Education for Information, 34*(4), 285–291. https://doi.org/10.3233/EFI-180221

Hong, Q. N., Pluye, P., Fàbregues, S., Bartlett, G., Boardman, F., Cargo, M., Dagenais, P., Gagnon, M.-P., Griffiths, F., Nicolau, B., O'Cathain, A., Rousseau, M.-C., & Vedel, I. (2018). *Mixed Methods Appraisal Tool (MMAT), version 2018* (Registration of Copyright No. 1148552). Canadian Intellectual Property Office, Industry Canada.

Landis, J. R., & Koch, G. G. (1977). The measurement of observer agreement for categorical data. *Biometrics, 33*(1), 159–174. https://doi.org/10.2307/2529310

## Lisans ve iletişim

© 2026 Mitranlil Yapay Zekâ Entegrasyon Çözümleri A.Ş. Tüm hakları saklıdır. Bilgi: https://mitranlil.tr/
