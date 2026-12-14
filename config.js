// Enki web sürümü yapılandırması. Supabase projesi oluşturulduktan sonra iki değeri doldurun.
// Değerler Supabase panelinde Project Settings > API sayfasındadır.
// "anon" anahtarı tarayıcıda kullanılmak üzere tasarlanmış genel bir anahtardır; erişim veritabanındaki güvenlik kurallarıyla (RLS) sınırlanır.
// service_role anahtarını ya da Anthropic API anahtarını bu dosyaya KESİNLİKLE yazmayın.
window.ENKI_CONFIG = {
  supabaseUrl: 'https://BURAYA-PROJE-KIMLIGI.supabase.co',
  supabaseAnonKey: 'BURAYA-ANON-ANAHTARI'
};
