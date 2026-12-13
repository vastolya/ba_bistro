// Генерирует окружение для 3D-мисок под фото-реф (IMG_4587): большой мягкий софтбокс спереди-слева чуть сверху,
// нейтрально-белый; заливка ~1:5, слабый контровой, тёмный низ.
// Ровное окружение model-viewer «neutral» светит со всех сторон, и еда выглядит плоской.
// HDR (Radiance .hdr), а не PNG: в PNG яркость упирается в 1, софтбоксу не хватает силы и модель выходит тёмной.
// Запуск: node scripts/food-env.mjs public/models/food-env.hdr
import { writeFileSync } from "node:fs";
const [out] = process.argv.slice(2);
const W = 256, H = 128; // свет размытый — больше разрешение не нужно
const data = Buffer.alloc(W * H * 4);
const dir = (lon, lat) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
const rad = (d) => (d * Math.PI) / 180;
const key = dir(rad(-45), rad(35)); // ключевой: спереди-слева, чуть сверху
const rim = dir(rad(160), rad(30)); // контровой
const blob = (d, l, w) => Math.exp(-((Math.acos(Math.max(-1, Math.min(1, d[0] * l[0] + d[1] * l[1] + d[2] * l[2]))) / w) ** 2));
for (let y = 0; y < H; y++) {
  const lat = (0.5 - y / H) * Math.PI;
  for (let x = 0; x < W; x++) {
    const d = dir((x / W - 0.5) * 2 * Math.PI, lat);
    const up = Math.max(0, d[1]);
    const ambient = d[1] > 0 ? 0.75 + 0.33 * up : 0.39; // заливка; снизу — отражённый от стола свет
    const k = blob(d, key, rad(32)) * 3.2, r = blob(d, rim, rad(20)) * 1.0; // большой софтбокс — широкие мягкие блики
    const rgb = [ambient + k + r, ambient + k * 0.97 + r, ambient + k * 0.93 + r]; // почти нейтральный белый
    const i = (y * W + x) * 4;
    const m = Math.max(...rgb);
    if (m < 1e-32) continue;
    const e = Math.ceil(Math.log2(m) + 1e-9); // RGBE: общая экспонента на пиксель
    const f = 256 / 2 ** e;
    data[i] = Math.min(255, Math.floor(rgb[0] * f));
    data[i + 1] = Math.min(255, Math.floor(rgb[1] * f));
    data[i + 2] = Math.min(255, Math.floor(rgb[2] * f));
    data[i + 3] = e + 128;
  }
}
const header = `#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${H} +X ${W}\n`;
writeFileSync(out, Buffer.concat([Buffer.from(header, "ascii"), data]));
