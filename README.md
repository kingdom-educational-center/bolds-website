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
assets/img/                logo.svg, logo-light.svg (toʻq fon), favicon.svg
robots.txt, sitemap.xml    domen aniqlangach toʻldiriladi
```

## Tahrirlash

`assets/js/config.js`:

- **Kontaktlar**: `contacts`. Boʻsh qiymat saytda koʻrsatilmaydi. JSON-LD ham shu yerdan avtomatik yigʻiladi.
- **Raqamlar, fikrlar, mijozlar**: `stats`, `testimonials`, `clients`. Boʻsh boʻlsa, blok yashirin. Faqat haqiqiy va ruxsat olingan maʼlumot yozing.
- **Tillar**: `languages` (kod, narx guruhi, uch tildagi nom).
- **Xizmatlar**: `services` ga `id` qoʻshing va `i18n.js` da uch tilda `services.items` ni yozing.

Matnlar va FAQ: `assets/js/i18n.js` (uchala tilni birga oʻzgartiring). oʻ va gʻ uchun `ʻ` (U+02BB).

### Narxlar

`pricing.enabled: false` — kalkulyator "Narx soʻrov boʻyicha" deb koʻrsatadi. Hozirgi raqamlar **namuna**. Haqiqiy narxlarni yozgach, `enabled: true` qiling.

Formula: `max(ikki tilning sahifa narxi) × hujjat koeffitsiyenti × sahifalar × shoshilinchlik + notarial toʻlov`, 1000 soʻmgacha yaxlitlanadi.

### Arizalar (`LEAD_ENDPOINT`)

`null` boʻlsa, forma hech narsa yubormaydi: telefon yoki Telegram boʻlsa, tayyor matnni nusxalash taklif qilinadi; ikkalasi ham boʻsh boʻlsa, keyinroq urinib koʻrish soʻraladi. **Saytni eʼlon qilishdan oldin kamida bittasini toʻldiring.**

Server manzili yozilsa, quyidagi JSON `POST` qilinadi (2xx — muvaffaqiyat):

```json
{"name":"","phone":"+998901234567","service":"written","from":"uz","to":"en","comment":"","lang":"uz","source":"website"}
```

Server boshqa domenda boʻlsa, CORS ruxsati kerak. Tekshiruv va spamdan himoyani serverda ham bajaring. Telegram bot tokenini hech qachon sayt kodiga yozmang.

## Brend qoidalari

- Ranglar: siyoh koʻk `#0B1B2B`, oq-krem `#F6F4EF`, signal toʻq sariq `#FF5A1F`, chiziqlar `#D9D5CC`.
- `#FF5A1F` kam ishlatiladi (tugma, urgʻu). Ochiq fonda matn uchun toʻqroq `#B23C0D` (kontrast AA). Tugma matni siyoh koʻk.
- Shriftlar (Google Fonts): Unbounded 600/700 (sarlavhalar), Manrope 400/500/700 (matn).
- Uslub: katta tipografika, ingichka chiziqlar, raqamlangan boʻlimlar, keskin burchaklar. Stok rasm ishlatilmaydi.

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
- [ ] Haqiqiy narxlar va `pricing.enabled: true`
- [ ] Xizmatlar roʻyxati va tillarni tasdiqlash (ayniqsa sinxron tarjima, apostil, yetkazib berish)
- [ ] FAQ va "Tashkilotlar uchun" matnlarini tasdiqlash (NDA, pul oʻtkazish, shaxsiy menejer)
- [ ] Raqamlar, fikrlar, mijozlar (ixtiyoriy, faqat haqiqiy)
- [ ] Domen: `sitemap.xml`, `robots.txt`, `og:url`, `og:image`, canonical
- [ ] `LEAD_ENDPOINT`
