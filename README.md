# ALIMAXS — do‘kon + admin panel

- **Sayt:** `/` — mijozlar uchun (savat, o‘lcham/rang tanlash, chegirma, WhatsApp / Telegram / Instagram orqali buyurtma, "Buyurtmalarim")
- Mijoz buyurtmani boshqa telefonda ham **raqam + telefon** bilan topishi mumkin ("Buyurtmalarim" → qidirish)
- **Admin panel:** `/admin/` — login va parol bilan, istalgan telefon yoki kompyuterdan

Bu loyiha SEVENTY9 tuzilmasida: **Supabase kerak emas**. Buyurtma saytdan avtomatik admin panelga tushadi
(Netlify Functions + Netlify Blobs). Mahsulot, rasm, buyurtmalar Netlify'da saqlanadi.

Admin panelda: Statistika (daromad, foyda, to‘lovlar, ombor, kanallar), Buyurtmalar (holat, "Pul tushdi" tasdiqlash),
Mahsulotlar (tur, o‘lcham va har o‘lchamning qoldig‘i, rang/dizayn, rasm), Chegirma (foiz, promokod), Sozlamalar (telefon, kanallar, karta).
**Saqlash** bosilishi bilan sayt yangilanadi (mijozlarda ~20 soniyagacha kechikishi mumkin).

## 1. GitHub'ga yuklash
1. https://github.com/new da bo‘sh repo oching (masalan `alimaxs`)
2. Zipni oching, ichidagi fayl va papkalarni (`index.html`, `css`, `js`, `admin`, `data`, `netlify`, `netlify.toml`, `package.json` …) repoga yuklang:
   **Add file → Upload files**. (Kompyuterda: `git init`, `git add .`, `git commit`, `git push`.)

## 2. Netlify'ga ulash
1. https://app.netlify.com → **Add new site → Import an existing project → GitHub** → repoyni tanlang → **Deploy**
2. **Site configuration → Environment variables** ga 3 ta qiymat qo‘shing:

| Nomi | Qiymati |
|---|---|
| `ADMIN_USER` | login (masalan `admin`) |
| `ADMIN_PASSWORD` | kuchli parol |
| `SESSION_SECRET` | uzun tasodifiy matn (30+ belgi) |

3. **Deploys → Trigger deploy → Deploy site**. Tayyor: `https://SAYT.netlify.app/admin/`
4. Admin → **Sozlamalar**: telefon, WhatsApp raqam (998…), Telegram va Instagram nik, **karta raqami** va karta egasini kiriting.
5. **Mahsulotlar**: demo mahsulotlarni o‘zingiznikiga almashtiring (rasm yuklash telefondan ham ishlaydi).

## Buyurtma va to‘lov tartibi
1. Mijoz tovar, rang va o‘lchamni tanlab, tanlagan chat (WhatsApp / Telegram / Instagram) tugmasini bosadi.
2. Buyurtma **darhol admin panelga tushadi** (narx va ombor serverda tekshiriladi), keyin mijozning chat oynasi sizning profilingiz bilan ochiladi, buyurtma matni (raqam, tovarlar, o‘lcham, summa, karta) tayyor holda.
3. Mijoz kartaga to‘laydi va chekni chatga yuboradi. Pul tushganini ko‘rgach: Admin → Buyurtmalar → **Pul tushdi — tasdiqlash**.

## IDE / ko‘rish rejimi
Server (/api) bo‘lmagan joyda (masalan telefondagi IDE) sayt `data/seed.json` dagi namunaviy mahsulotlarni ko‘rsatadi. Buyurtma bunda ham chat (WhatsApp/Telegram/Instagram) orqali yuboriladi, lekin admin panelga yozilmaydi. Admin panel, rasm yuklash va to‘liq buyurtma faqat Netlify'da ishlaydi.

## Eslatmalar
- Parolni o‘zgartirish: Netlify'da `ADMIN_PASSWORD` ni o‘zgartirib, qayta deploy qiling.
- Tannarx (cost) mijozlarga ko‘rinmaydi — faqat adminga.
- Bir telefon raqamidan soatiga 5 tadan ortiq buyurtma qabul qilinmaydi (spamdan himoya).
- Admin panel oxirgi 300 ta buyurtmani ko‘rsatadi; eskilari saqlanadi.
- Netlify Blobs'da "tranzaksiya" yo‘q: bir vaqtda juda ko‘p buyurtma kelganda tizim qayta urinadi, lekin kuniga minglab buyurtma bo‘lsa, keyinroq Supabase kabi to‘laqonli bazaga o‘tish tavsiya etiladi.
- Mahalliy sinash: `npx netlify dev` va `.env` faylga `ADMIN_USER`, `ADMIN_PASSWORD`, `SESSION_SECRET` yozing.
