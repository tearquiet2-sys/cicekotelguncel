# Çiçek Otel - Üretime Hazır Sürüm

## 🏨 Proje Hakkında

Çiçek Otel, React + Vite ile geliştirilmiş, MariaDB üzerinde çalışan gerçek rezervasyon sistemi ile entegre bir web uygulamasıdır. Frontend statik olarak barındırılır; backend, Node.js (Express) ile oluşturulmuş REST API üzerinden hosting.com'daki MariaDB veritabanına bağlanır.

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler

- Node.js (v18 veya üzeri)
- MariaDB (hosting.com) erişim bilgileri (phpMyAdmin üzerinden yönetiliyor)

### Backend (API)

1. Klasör: `cicek-otel-updated/server`
2. Veritabanı şemasını uygulayın:
   - `server/schema.sql` dosyasını MariaDB'ye (phpMyAdmin) çalıştırın
3. Ortam değişkenleri:
   - Aşağıdaki değişkenleri API barındırdığınız platformda ayarlayın:
     - `PORT` (varsayılan 8080)
     - `CORS_ORIGIN` (örn: `https://your-frontend-domain`)
     - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
     - `JWT_SECRET`
4. Çalıştırma:
   - Geliştirme: `npm install` (server dizininde) ve `npm run dev`
   - Üretim: `npm install` ve `npm start`

### Frontend

1. Klasör: `cicek-otel-updated/`
2. Ortam değişkeni ayarlayın:
   - `VITE_API_BASE_URL` = Backend API adresiniz (örn: `https://your-api.example.com`)
3. Çalıştırma:
   - Geliştirme: `npm install` ve `npm run dev`
   - Build: `npm run build` → `dist/` klasörünü hosting.com statik hosting'e yükleyin

## 🔗 Entegrasyon

- Frontend, `src/store/api.js` içinde gerçek API çağrılarını yapar (mock veriler kaldırıldı).
- Kimlik doğrulama JWT ile yapılır; token `localStorage`'da saklanır.
- Rezervasyon CRUD işlemleri MariaDB üzerinde çalışır.

## 📁 Proje Yapısı

```
cicek-otel-updated/
├── server/              # Node.js (Express) backend API
│   ├── src/
│   │   ├── index.js
│   │   ├── lib/
│   │   │   ├── auth.js
│   │   │   └── db.js
│   │   └── routes/
│   │       ├── auth.js
│   │       └── reservations.js
│   ├── package.json
│   └── schema.sql       # MariaDB şema dosyası
├── src/                 # React frontend
│   └── store/
│       └── api.js       # Gerçek backend çağrıları
├── vite.config.js
└── index.html
```

## 🌐 Kullanılan Teknolojiler

- Frontend: React 18, React Router 6, Vite 5
- Backend: Node.js (Express), mysql2, JWT, bcrypt, CORS, Helmet
- Veritabanı: MariaDB (hosting.com)

## 🛡️ Güvenlik Notları

- `JWT_SECRET` güçlü ve gizli tutulmalıdır.
- API sadece gerekli origin'e CORS ile açılmalıdır.
- MariaDB için uzak bağlantıya izin veriliyorsa IP beyaz listelemeyi kullanın.

## ✅ Yayına Alma Kontrol Listesi

- MariaDB şema yüklendi ve kullanıcı yetkileri verildi
- Backend bir Node.js platformunda çalışıyor ve veritabanına bağlanabiliyor
- Frontend `VITE_API_BASE_URL` doğru API adresine işaret ediyor
- `vite.config.js` `base: "./"` ile statik barındırmaya uygun
- `dist/` içeriği hosting.com'a yüklendi ve site sorunsuz açılıyor
