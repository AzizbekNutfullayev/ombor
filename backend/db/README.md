# Baza (PostgreSQL)

SQL har bir obyekt uchun alohida faylda. Fayl nomidagi raqam **ishga tushish tartibini** bildiradi
(masalan, `products` jadvali `categories` dan keyin yaratilishi kerak, chunki unga bog'langan).

```
db/
├── 00_drop.sql          eski jadval va view'larni o'chiradi
├── schema/              tuzilma
│   ├── 01_users.sql ... 09_sale_items.sql     jadvallar
│   ├── 10_indexes.sql                         indekslar
│   ├── 11_trigger_purchase.sql                kirimda qoldiq oshadi
│   ├── 12_trigger_sale.sql                    sotuvda qoldiq kamayadi
│   └── 13_ ... 16_view_*.sql                  hisobot view'lari
├── seeds/               test ma'lumotlar (har jadval uchun alohida)
├── init.sql             hammasini bog'laydi (psql uchun)
└── run.js               hammasini bog'laydi (Node uchun)
```

## Ishga tushirish (backend papkasida, `.env` da DATABASE_URL bo'lsin)

| Buyruq | Nima qiladi |
|---|---|
| `npm run db:setup` | hammasini o'chirib, qayta yaratadi va test ma'lumotlarni yuklaydi |
| `npm run db:schema` | faqat tuzilma (jadvallar, triggerlar, view'lar) |
| `npm run db:seed` | faqat test ma'lumotlar |
| `npm run db:reset` | hamma narsani o'chiradi |

psql bilan: `psql "DATABASE_URL" -f db/init.sql` (papka ichidan emas, `backend` papkasidan ishga tushiring).

Bitta fayl: `node db/run.js file db/schema/05_products.sql`
