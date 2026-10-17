const { Jimp } = require('jimp');
const fs = require('fs');
const SRC = __dirname + '/简录-logo.jpg';
const RES = __dirname + '/../android-app/res';
const ASSETS = __dirname;

function roundMask(image, radiusRatio) {
  const W = image.bitmap.width, H = image.bitmap.height;
  const r = Math.min(W, H) * radiusRatio;
  image.scan(0, 0, W, H, function (x, y, idx) {
    const dx = Math.max(r - x, x - (W - 1 - r), 0);
    const dy = Math.max(r - y, y - (H - 1 - r), 0);
    if (dx === 0 && dy === 0) { this.bitmap.data[idx + 3] = 255; return; }
    const d = Math.sqrt(dx * dx + dy * dy) - r;
    this.bitmap.data[idx + 3] = d >= 0.5 ? 0 : (d <= -0.5 ? 255 : Math.round(255 * (0.5 - d)));
  });
}

(async () => {
  const img = await Jimp.read(SRC);
  img.crop({ x: 36, y: 23, w: 1229, h: 1229 });          // 裁到圆角方形内容区（内缩 2px，居中取正方）
  img.resize({ w: 1024, h: 1024 });                 // 主图
  roundMask(img, 0.224);                  // iOS 风格圆角方形遮罩
  await img.write(ASSETS + '/简录-icon-1024.png');

  const jobs = [
    [48, 'mipmap-mdpi'], [72, 'mipmap-hdpi'], [96, 'mipmap-xhdpi'],
    [144, 'mipmap-xxhdpi'], [192, 'mipmap-xxxhdpi']
  ];
  for (const [size, dir] of jobs) {
    const ic = img.clone().resize({ w: size, h: size });
    await ic.write(RES + '/' + dir + '/ic_launcher.png');
    console.log(dir, size, 'OK');
  }
  const fav = img.clone().resize({ w: 128, h: 128 });
  await fav.write(ASSETS + '/简录-favicon-128.png');
  const b64 = await fav.getBase64('image/png');
  fs.writeFileSync(ASSETS + '/favicon-base64.txt', b64);
  console.log('favicon base64 长度:', b64.length);
  const png512 = img.clone().resize({ w: 512, h: 512 });
  await png512.write(ASSETS + '/简录-icon-512.png');
  console.log('全部图标生成完成');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
