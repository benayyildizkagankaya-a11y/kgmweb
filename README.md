# KGM web  Uygulaması

KGM (Kamu Güvenliği Merkezi) web Uygulaması, vatandaşların ve ekiplerin afet yönetimi süreçlerine katılımını sağlayan kapsamlı bir mobil uygulamadır.

## 🚀 Özellikler

### 🔐 Kimlik Doğrulama
- Kullanıcı kaydı ve girişi
- Şifre sıfırlama
- Şifre değiştirme
- Güvenli oturum yönetimi

### 📱 Ana Ekranlar
- **Ana Sayfa**: Dashboard ve genel istatistikler
- **Bildirimler**: Acil durum bildirimleri ve mesajlar
- **Görevler**: Atanan görevler ve durum takibi
- **Harita**: Konum tabanlı varlık ve olay görüntüleme
- **Profil**: Kullanıcı bilgileri ve ayarlar

### 📊 Raporlar
- Genel istatistikler
- Risk haritası
- Performans raporları
- Finansal özet
- Varlık envanteri

### ⚙️ Ayarlar
- Bildirim tercihleri
- Tema seçenekleri (Açık/Koyu/Sistem)
- Dil seçenekleri (Türkçe/İngilizce)
- Güvenlik ayarları
- Biyometrik giriş

## 🛠️ Teknik Detaylar

### Teknolojiler
- **Framework**: Flutter 3.x
- **State Management**: Provider
- **Navigation**: Flutter Navigator 2.0
- **UI Components**: Material Design 3
- **Platform Support**: Android, iOS, Web

### Mimari
- **Models**: Veri modelleri
- **Providers**: State management
- **Screens**: UI ekranları
- **Widgets**: Yeniden kullanılabilir bileşenler
- **Services**: API ve socket servisleri
- **Utils**: Yardımcı fonksiyonlar

## 📱 Kurulum

### Gereksinimler
- Flutter SDK 3.0+
- Dart SDK 3.0+
- Android Studio / VS Code
- Git

### Adımlar
1. Projeyi klonlayın:
```bash
git clone [repository-url]
cd kgm_mobile
```

2. Bağımlılıkları yükleyin:
```bash
flutter pub get
```

3. Uygulamayı çalıştırın:
```bash
flutter run
```

## 🔧 Geliştirme

### Proje Yapısı
```
lib/
├── main.dart              # Ana uygulama girişi
├── models/                # Veri modelleri
├── providers/             # State management
├── screens/               # UI ekranları
├── services/              # API ve servisler
├── utils/                 # Yardımcı fonksiyonlar
└── widgets/               # Yeniden kullanılabilir bileşenler
```

### Test Çalıştırma
```bash
# Unit testler
flutter test

# Integration testler
flutter test integration_test/
```

## 📋 TODO

- [x] Temel UI ekranları
- [x] Kimlik doğrulama sistemi
- [x] Navigasyon yapısı
- [x] Profil yönetimi
- [x] Ayarlar ekranı
- [x] Raporlar ekranı
- [ ] API entegrasyonu
- [ ] Push bildirimleri
- [ ] Harita entegrasyonu
- [ ] Offline desteği
- [ ] Unit testler
- [ ] Integration testler

## �� Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.

## 📞 İletişim

- **Proje Yöneticisi**: [İsim]
- **Email**: [email@example.com]
- **Proje Linki**: [https://github.com/username/kgm_mobile]

---

**Not**: Bu uygulama geliştirme aşamasındadır. Üretim ortamında kullanmadan önce gerekli testleri yapın.
