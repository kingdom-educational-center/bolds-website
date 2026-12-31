# Bolds — tarjima agentligi sayti

Oddiy statik sayt: HTML, CSS va JavaScript. Build qadami va tashqi JS kutubxonalari yoʻq.

## Lokal ishga tushirish

```bash
python3 -m http.server 8000
# brauzerda: http://localhost:8000   (til: ?lang=ru yoki ?lang=en)
```

## Fayllar

```
index.html                 sahifa tuzilishi va SEO teglar
assets/css/style.css       dizayn (rang va shrift tokenlari fayl boshida)
assets/js/config.js        kontaktlar, raqamlar, fikrlar, tillar, narxlar, LEAD_ENDPOINT
assets/js/i18n.js          barcha matnlar (uz / ru / en)
assets/js/main.js          chizish, til almashtirish, kalkulyator, forma, JSON-LD
assets/fonts/              Onest (woff2)
assets/img/                logo.svg, logo-light.svg (toʻq fon), favicon.svg
robots.txt, sitemap.xml    domen aniqlangach toʻldiriladi
```

## Tahrirlash

`assets/js/config.js`:

- **Kontaktlar**: `contacts`. Boʻsh qiymat saytda koʻrsatilmaydi. JSON-LD ham shu yerdan avtomatik yigʻiladi.
- **Raqamlar, fikrlar, mijozlar**: `stats`, `reviews`, `clients`. Boʻsh boʻlsa, blok yashirin (hero ostidagi qatorda tillar soni, xizmatlar soni, notarial tasdiq, NDA va ish vaqti avtomatik chiqadi). Faqat haqiqiy va ruxsat olingan maʼlumot yozing.
- **Tillar**: `languages` (kod, narx guruhi, uch tildagi nom).
- **Xizmatlar**: `services` ga `id` qoʻshing va `i18n.js` da uch tilda `services.items` ni yozing.

Matnlar va FAQ: `assets/js/i18n.js` (uchala tilni birga oʻzgartiring). oʻ va gʻ uchun `ʻ` (U+02BB).

### Narxlar

`priceList` — sahifadagi "Narxlar" jadvali. `price: null` boʻlsa "Soʻrov boʻyicha"; soʻmdagi raqam yozilsa, narx chiqadi. Yangi qator uchun `id` qoʻshib, `i18n.js` da `priceList.items` ga uch tilda nom yozing.

`pricing.enabled: false` — kalkulyator boʻlimi va menyudagi "Narx" havolasi yashirin. Hozirgi raqamlar **namuna**. Haqiqiy narxlarni yozgach, `enabled: true` qiling.

Formula: `max(ikki tilning sahifa narxi) × hujjat koeffitsiyenti × sahifalar × shoshilinchlik + notarial toʻlov`, 1000 soʻmgacha yaxlitlanadi.

### Arizalar (`LEAD_ENDPOINT`)

`null` boʻlsa, forma hech narsa yubormaydi: telefon yoki Telegram boʻlsa, tayyor matnni nusxalash taklif qilinadi; ikkalasi ham boʻsh boʻlsa, keyinroq urinib koʻrish soʻraladi. **Saytni eʼlon qilishdan oldin kamida bittasini toʻldiring.**

Server manzili yozilsa, quyidagi JSON `POST` qilinadi (2xx — muvaffaqiyat):

```json
{"name":"","phone":"+998901234567","service":"written","from":"uz","to":"en","comment":"","lang":"uz","source":"website"}
```

Server boshqa domenda boʻlsa, CORS ruxsati kerak. Tekshiruv va spamdan himoyani serverda ham bajaring. Telegram bot tokenini hech qachon sayt kodiga yozmang.

## Brend qoidalari

- Uslub: toʻq siyoh `#0A0F1C`, yorqin toʻq sariq `#FF5A1F`, iliq krem `#F4EBDD`. Yuzani `.dark` / `.paper` klasslari belgilaydi.
- Kremda mayda toʻq sariq matn uchun `#A8370A` (kontrast). Toʻq sariq tugma matni toʻq.
- `assets/js/fx.js`: hero soʻzi, muhr animatsiyasi va jarayon sahnasi. Usiz ham sahifa toʻliq koʻrinadi.
- Shrift saytning oʻzida (`assets/fonts/`, OFL): Onest 400–800. Stok rasm ishlatilmaydi.
- Bitta forma: hero dagi "Narxini bilib oling" kartasi (`#order`). `href="#order"` havolalari formaga olib boradi, `data-service` xizmatni tanlab qoʻyadi. "Javobni qayerga beraylik" tanlovi `comment` maydoniga qoʻshib yuboriladi.
- 768px gacha pastda doimiy "Qoʻngʻiroq / Narxini bilish" paneli (Telegram toʻldirilsa, qoʻngʻiroq oʻrnida Telegram).

## Statik (zaxira) matn

`index.html` ichida oʻzbekcha matnlar va roʻyxatlar (xizmatlar, narxlar, tillar, qadamlar, FAQ, ishonch qatori, telefon) oldindan yozilgan: sahifa sakramaydi va JavaScriptsiz ham oʻqiladi. JavaScript ularni `i18n.js` va `config.js` dan qayta chizadi. Matn yoki telefonni oʻzgartirsangiz, `index.html` dagi nusxasini ham yangilang.

## Deploy

**GitHub Pages**: Settings → Pages → *Deploy from a branch*, `main` / `/ (root)`; oʻz domeningizni shu yerda kiriting. (Private repoda Pages pullik tarif talab qiladi.)

**nginx**:

```bash
rsync -av --delete --exclude .git ./ user@server:/var/www/bolds/
```

```nginx
server {
    listen 80;
    server_name example.com www.example.com;  # TODO: domen
    root /var/www/bolds;
    index index.html;
    location / { try_files $uri $uri/ =404; }
}
```

HTTPS: `sudo certbot --nginx -d example.com -d www.example.com`

## Toʻldirilishi kerak (TODO)

- [ ] Telefon(lar), Telegram / bot, Instagram, email
- [ ] Manzil, ish vaqti, xarita havolasi (3 tilda)
- [ ] Yuridik nom
- [ ] Haqiqiy narxlar: `priceList` (jadval) va `pricing` + `enabled: true` (kalkulyator)
- [ ] Xizmatlar roʻyxati va tillarni tasdiqlash (ayniqsa sinxron tarjima, apostil, yetkazib berish)
- [ ] FAQ va "Tashkilotlar uchun" matnlarini tasdiqlash (NDA, pul oʻtkazish, shaxsiy menejer)
- [ ] Raqamlar, fikrlar, mijozlar (ixtiyoriy, faqat haqiqiy)
- [ ] Domen: `sitemap.xml`, `robots.txt`, `og:url`, `og:image`, canonical
- [ ] `LEAD_ENDPOINT`
