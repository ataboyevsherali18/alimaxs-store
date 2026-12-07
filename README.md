# Alimaxs Online Store — ishlab chiqarish (production) versiyasi

Mijozlar buyurtmasi, mahsulotlar, ombor, to‘lov holati — hammasi **Supabase** bazasida saqlanadi.
Do‘kon va admin istalgan qurilmadan (iPhone, Android, iPad, kompyuter) bir xil ma’lumotni ko‘radi.

```
index.html          do‘kon (mijozlar)
admin/index.html    admin panel  →  saytingiz.netlify.app/admin
assets/config.js    ← Supabase manzili va kaliti shu yerga yoziladi
assets/*.js, *.css  kod va dizayn
supabase/schema.sql baza + xavfsizlik qoidalari (RLS)
supabase/seed.sql   demo mahsulotlar (ixtiyoriy)
```

## O‘rnatish (taxminan 15 daqiqa)

1. **supabase.com** → New project (Region: Frankfurt). Parolni saqlab qo‘ying.
2. **SQL Editor** → New query:
   - `supabase/schema.sql` ichidagi `SIZNING@EMAIL.COM` ni o‘z emailingizga almashtiring, hammasini nusxalab **Run** bosing.
   - Xato chiqsa, xato matnini menga yuboring.
   - (ixtiyoriy) `supabase/seed.sql` ni ham ishga tushiring — demo mahsulotlar qo‘shiladi.
3. **Authentication → Users → Add user**: o‘sha email va parol (Auto Confirm User ✔).
   **Authentication → Sign In / Providers → Email**: "Allow new users to sign up" ni **o‘chiring**.
4. **Project Settings → API**: `Project URL` va `anon public` kalitini `assets/config.js` ga yozing.
5. Papkadagi hamma narsani GitHub'ga yuklang → Netlify'da shu repository'ni ulang (build command bo‘sh).
6. `/admin` ga kiring (email + parol) → Sozlamalarda telefon, WhatsApp, Telegram, Instagram, **karta raqami** ni kiriting → Mahsulotlar → o‘zingiznikini qo‘shing (demo mahsulotlarni o‘chiring).

## Qanday ishlaydi
- Mijoz buyurtma berganda **narx va ombor serverda qayta tekshiriladi** (mijoz narxni o‘zgartira olmaydi, qoldiqdan ortiq sota olmaydi). Bir vaqtda ikki kishi oxirgi mahsulotni olsa, birinchisiga tushadi.
- Buyurtma ikki marta bosilsa ham bitta yaratiladi. Bitta telefondan soatiga 5 tadan ortiq buyurtma qabul qilinmaydi.
- Mijoz tanlagan chat (WhatsApp/Telegram/Instagram) sizning profilingiz bilan ochiladi, buyurtma matni (raqam, mahsulot, o‘lcham, summa, karta) tayyor holda.
- Mijoz kartaga to‘laydi, chekni chatga yuboradi. Pul tushganini ko‘rgach: Admin → Buyurtmalar → **Pul tushdi — tasdiqlash**.
- Mijozning "Buyurtmalarim" bo‘limi holatni serverdan oladi (har 30 soniyada yangilanadi).
- Admin yangi buyurtmani ~25 soniyada ko‘radi (tab sarlavhasida son chiqadi).

## Tekshiruv ro‘yxati (o‘rnatgach, 5 daqiqa)
- [ ] Do‘kon ochiladi, mahsulotlar ko‘rinadi (telefon va kompyuterda).
- [ ] Mahsulot → o‘lcham → savat → buyurtma berish → chat ochiladi.
- [ ] Admin → Buyurtmalarda shu buyurtma ko‘rinadi, "Pul tushdi" bosilsa mijozda holat o‘zgaradi.
- [ ] Admin → Mahsulotlar → rasm yuklash ishlaydi.
- [ ] Mijoz telefonidan `/admin` ga kirib bo‘lmaydi (parolsiz).

## Muhim
- `anon` kalit ochiq bo‘lishi normal — himoya bazadagi RLS qoidalarida (schema.sql).
- Admin ruxsati `admins` jadvalidagi emaillarga beriladi. Yangi admin: avval Authentication → Users da yarating, keyin Sozlamalar → Administratorlarga qo‘shing.
- Ko‘p mijoz: Supabase bepul tarifi boshlanishga yetadi. Kuniga yuzlab buyurtma va kuchli trafik bo‘lsa Pro tarifga o‘ting.
- Admin panel oxirgi 1000 ta buyurtmani ko‘rsatadi. Eskilari bazada saqlanadi.
- Ombor qoldig‘ini admin va mijozlar bir vaqtda o‘zgartirganda xavfsizlik uchun bekor qilish/ombor tugmalari serverda atomik ishlaydi; mahsulotni tahrirlashda esa saqlash tugmasi bosilgan paytdagi qoldiq yoziladi (tahrirlashdan oldin fresh yuklanadi).
