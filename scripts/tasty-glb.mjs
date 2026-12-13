// Делает модели из Meshy «вкусными»: сочнее и теплее цвет, шероховатость 0.4–0.9 вместо лакового блеска, без металла.
// Запуск (зависимости не в проекте): npm i --no-save @gltf-transform/core@4 @gltf-transform/extensions@4 sharp
//   node scripts/tasty-glb.mjs in.glb out.glb
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import sharp from "sharp";
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [src, out] = process.argv.slice(2);
const doc = await io.read(src);
for (const m of doc.getRoot().listMaterials()) {
  m.setMetallicFactor(0).setRoughnessFactor(1);
  const base = m.getBaseColorTexture();
  if (base) {
    const img = await sharp(Buffer.from(base.getImage()))
      // Нейтральный баланс белого, как на фото-рефе: рис белый, не жёлтый. Яркость чуть ниже, чтобы рис не упирался в 255.
      .modulate({ saturation: 1.15, brightness: 0.93 })
      .webp({ quality: 88 }).toBuffer();
    base.setImage(new Uint8Array(img)).setMimeType("image/webp");
  }
  const mr = m.getMetallicRoughnessTexture();
  // Без карты шероховатости строим её по яркости цвета: тёмное (котлета, соус, рыба) влажно блестит,
  // светлое (рис) почти матовое. Шероховатость 0.55–0.85.
  if (!mr && base) {
    const { data, info } = await sharp(Buffer.from(base.getImage())).resize(512, 512).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const out = Buffer.alloc(info.width * info.height * 3);
    for (let i = 0, o = 0; i < data.length; i += info.channels, o += 3) {
      const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      out[o] = 255;
      out[o + 1] = Math.round((0.55 + 0.3 * lum) * 255);
      out[o + 2] = 0;
    }
    const img = await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).webp({ quality: 85 }).toBuffer();
    const tex = doc.createTexture("roughness").setImage(new Uint8Array(img)).setMimeType("image/webp");
    m.setMetallicRoughnessTexture(tex).setRoughnessFactor(1);
  }
  if (mr) {
    const { data, info } = await sharp(Buffer.from(mr.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += info.channels) {
      const r = data[i + 1] / 255;
      data[i + 1] = Math.round(Math.min(0.9, 0.5 + 0.8 * r) * 255); // G: шероховатость ~0.55–0.9, как у моделей без карты
      data[i + 2] = 0; // B: металличность
    }
    const img = await sharp(data, { raw: info }).webp({ quality: 90 }).toBuffer();
    mr.setImage(new Uint8Array(img)).setMimeType("image/webp");
  }
}
await io.write(out, doc);
