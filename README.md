# Nurbek 2 · Jarqo‘rg‘on

[Dashboard](https://uzb111.github.io/Nurbek-2-Jarqorgon/dashboard/) · [Dalalar xaritasi](https://uzb111.github.io/Nurbek-2-Jarqorgon/dashboard/?view=map)

Jarqo‘rg‘on bo‘yicha [2025](https://lex.uz/pdffile/7538612#page=36) va [2026](https://lex.uz/files/8162431.pdf) rasmiy suv limitlari, [FAO WaPOR](https://www.fao.org/in-action/remote-sensing-for-water-productivity/wapor-data/en) oylik AETI va [tuman statistikasi](mvp_data/jarqorgon_open_stats.json). Dalalar xaritasi, tuproq kesishmalari, kanallar va zovurlar avval tasdiqlangan tarkibda. Boshqa tuman qiymatlari panelda ishlatilmaydi.

- [2026-yil limit](mvp_data/official_water_limit_2026.json): 279 900 530 m³, qaror ilovalari 1–4 bo‘yicha yozilgan mavsumiy jamilar. Oylar o‘n kunlik ustunlardan yig‘ildi va mavsumiy jami bilan majburan tenglashtirilmadi.
- [WaPOR va ob-havo](mvp_data/jarqorgon_wapor_aeti.json): 2025 va 2026 aprel–sentabr, e’lon qilingan dala konturlari birlashmasi, 23 024,318 ha. Har rastr pikseldagi oylik AETI (mm) × kesishma maydoni (m²) / 1000. EPSG:6933 da maydon, NoData chiqarilgan. AETI taxminan 300 m pikselda modellashtiriladi, sug‘orishdan tashqari namlik manbalari ham kiradi. ERA5 (Open-Meteo) tuman ichidagi bitta nuqta; tuman o‘rtachasi yoki samarali yog‘in emas.
- Amalda yetkazilgan/ishlatilgan sug‘orish suvi, sizotning hajm hissasi va mahalliy ekin tavsiyasi tekshirilgan ochiq manbalardan topilmadi. Ular limit yoki AETI orqali almashtirilmaydi.
- [Chegara qarori, 11.09.2026](https://lex.uz/uz/docs/8525311): qamrov dastlabki dala konturlari bilan hisoblandi; yangi huquqiy chegaraga avtomatik moslashtirilmagan.

## Mahalliy ishga tushirish

Loyiha papkasida `node dashboard/server.mjs` buyrug‘ini ishlating va [mahalliy dashboardni](http://localhost:5174/dashboard/) oching. Umumiy tahlil va dala pasportida 2025 yoki 2026-yilni tanlash mumkin.

[Dala AETI qatori](mvp_data/field_wapor_aeti.json) 9 050 ta kontur uchun 12 oylik WaPOR model bahosini millimetrda beradi. Hisob har oy uchun rastr piksellari bilan dala kesishmalarining maydoniga vaznlangan. ~300 m piksel qo‘shni dalalarga bir xil qiymat berishi mumkin. [Hisoblash skripti](scripts/build_field_aeti.py) va JSON ichida 12 ta rastrning manzilini ko‘rish mumkin.
