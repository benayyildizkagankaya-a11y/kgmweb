const { body, validationResult } = require('express-validator');

// Konum koordinatları validasyonu
const validateCoordinates = (latitude, longitude) => {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);
  
  if (isNaN(lat) || isNaN(lng)) {
    return false;
  }
  
  // Türkiye koordinatları sınırları
  const latMin = 35.8;
  const latMax = 42.3;
  const lngMin = 25.6;
  const lngMax = 44.8;
  
  return lat >= latMin && lat <= latMax && lng >= lngMin && lng <= lngMax;
};

// Türkiye il listesi
const turkishCities = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya', 'Ankara', 'Antalya', 'Artvin', 'Aydın', 'Balıkesir',
  'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum', 'Denizli',
  'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari',
  'Hatay', 'Isparta', 'Mersin', 'İstanbul', 'İzmir', 'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir',
  'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Kahramanmaraş', 'Mardin', 'Muğla', 'Muş', 'Nevşehir',
  'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Tekirdağ', 'Tokat',
  'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak', 'Van', 'Yozgat', 'Zonguldak', 'Aksaray', 'Bayburt', 'Karaman',
  'Kırıkkale', 'Batman', 'Şırnak', 'Bartın', 'Ardahan', 'Iğdır', 'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce'
];

// Bildirim validasyon kuralları
const notificationValidationRules = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Başlık 5-200 karakter arasında olmalıdır'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Açıklama en fazla 1000 karakter olabilir'),
  
  body('hazard_type')
    .isIn(['cukur', 'trafik_kazasi', 'yol_kapanmasi', 'kopru_hasari', 'diger'])
    .withMessage('Geçersiz tehlike türü'),
  
  body('severity')
    .isIn(['dusuk', 'orta', 'yuksek', 'kritik'])
    .withMessage('Geçersiz önem seviyesi'),
  
  body('il')
    .trim()
    .isIn(turkishCities)
    .withMessage('Geçersiz il adı'),
  
  body('ilce')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('İlçe adı 2-50 karakter arasında olmalıdır'),
  
  body('mahalle')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Mahalle adı 2-100 karakter arasında olmalıdır'),
  
  body('latitude')
    .optional()
    .isFloat({ min: 35.8, max: 42.3 })
    .withMessage('Geçersiz enlem değeri (35.8-42.3 arası)'),
  
  body('longitude')
    .optional()
    .isFloat({ min: 25.6, max: 44.8 })
    .withMessage('Geçersiz boylam değeri (25.6-44.8 arası)')
];

// Kullanıcı kayıt validasyon kuralları
const userRegistrationRules = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Kullanıcı adı 3-50 karakter, sadece harf, rakam ve alt çizgi'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Geçerli bir email adresi giriniz'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Şifre en az 6 karakter olmalıdır'),
  
  body('full_name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Ad soyad 2-100 karakter arasında olmalıdır'),
  
  body('phone')
    .optional()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Geçerli bir telefon numarası giriniz'),
  
  body('user_type')
    .isIn(['vatandas', 'ekip_lideri', 'yonetici', 'admin'])
    .withMessage('Geçersiz kullanıcı türü')
];

// Görev validasyon kuralları
const taskValidationRules = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Görev başlığı 5-200 karakter arasında olmalıdır'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Açıklama en fazla 1000 karakter olabilir'),
  
  body('priority')
    .isIn(['dusuk', 'orta', 'yuksek', 'acil'])
    .withMessage('Geçersiz öncelik seviyesi'),
  
  body('estimated_duration')
    .optional()
    .isInt({ min: 1, max: 168 })
    .withMessage('Tahmini süre 1-168 saat arasında olmalıdır')
];

// Validasyon sonuçlarını kontrol et
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validasyon hatası',
      details: errors.array()
    });
  }
  next();
};

module.exports = {
  validateCoordinates,
  turkishCities,
  notificationValidationRules,
  userRegistrationRules,
  taskValidationRules,
  validate
};
