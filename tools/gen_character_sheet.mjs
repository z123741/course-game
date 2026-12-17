// tools/gen_character_sheet.mjs
// 用代码画像素角色，输出：
//   assets/art/character_sheet.png   6 帧精灵表（32x32 每帧，一行）
//   docs/preview_sheet.png           放大 8 倍的预览
//   docs/preview_scene.png           模拟游戏画面（白底 + 地面 + 角色）
//
// 改角色只要改这里的形状和调色板，然后：
//   node tools/gen_character_sheet.mjs

import fs from 'node:fs'
import zlib from 'node:zlib'

// ---------- 调色板 ----------
const OUTLINE = [26, 26, 40, 255]
const BASE    = [126, 226, 212, 255]   // 身体主色：薄荷绿
const LIGHT   = [204, 248, 240, 255]   // 高光
const SHADE   = [ 72, 178, 168, 255]   // 暗部：手脚
const EYE     = [ 28, 32, 52, 255]
const HILITE  = [255, 255, 255, 255]
const BLUSH   = [255, 154, 164, 255]

// ---------- 画布 ----------
function canvas(w, h) {
  return { w, h, d: new Uint8Array(w * h * 4) }
}
function px(c, x, y, col) {
  x |= 0; y |= 0
  if (x < 0 || y < 0 || x >= c.w || y >= c.h) return
  const i = (y * c.w + x) * 4
  c.d[i] = col[0]; c.d[i + 1] = col[1]; c.d[i + 2] = col[2]; c.d[i + 3] = col[3] ?? 255
}
function rect(c, x, y, w, h, col) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(c, x + i, y + j, col)
}
function ell(c, cx, cy, rx, ry, col) {
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      const v = (x * x) / (rx * rx) + (y * y) / (ry * ry)
      if (v <= 1.05) px(c, cx + x, cy + y, col)
    }
  }
}
function outline(c, col) {
  const snap = new Uint8Array(c.d)
  const solid = (x, y) => {
    if (x < 0 || y < 0 || x >= c.w || y >= c.h) return false
    return snap[(y * c.w + x) * 4 + 3] > 0
  }
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.w; x++) {
      if (snap[(y * c.w + x) * 4 + 3] > 0) continue
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
        px(c, x, y, col)
      }
    }
  }
}

// ---------- 角色本体 ----------
// o: 帧内左上角；dy: 整体上下浮动；sw: 走路相位（-1 后 / 0 中 / +1 前）
function drawCharacter(c, ox, dy, sw) {
  // 耳朵（贴着头顶，别飘成天线球）
  ell(c, ox + 10, 4 + dy, 2, 2, BASE)
  ell(c, ox + 22, 4 + dy, 2, 2, BASE)
  // 头
  ell(c, ox + 16, 10 + dy, 7, 6, BASE)
  // 头顶高光：只留左上缘一小条
  ell(c, ox + 14, 6 + dy, 3, 2, LIGHT)
  // 躯干（下沿停在 y=24，让腿露出来）
  ell(c, ox + 16, 19 + dy, 5, 5, BASE)
  // 手臂（走路时一长一短）
  rect(c, ox + 9, 16 + dy, 2, 7 + sw, SHADE)
  rect(c, ox + 21, 16 + dy, 2, 7 - sw, SHADE)
  // 腿：左右各 3 宽，中间留 3 像素空隙
  rect(c, ox + 12 + sw, 24 + dy, 3, 6 - sw, SHADE)
  rect(c, ox + 18 - sw, 24 + dy, 3, 6 + sw, SHADE)
  // 眼睛
  rect(c, ox + 12, 9 + dy, 2, 3, EYE)
  rect(c, ox + 18, 9 + dy, 2, 3, EYE)
  px(c, ox + 12, 9 + dy, HILITE)
  px(c, ox + 18, 9 + dy, HILITE)
  // 腮红
  rect(c, ox + 10, 12 + dy, 2, 1, BLUSH)
  rect(c, ox + 20, 12 + dy, 2, 1, BLUSH)
  // 嘴
  rect(c, ox + 15, 13 + dy, 2, 1, EYE)
}

const FRAME_DEFS = [
  { dy: 0, sw: 0 },  // 0 待机 A
  { dy: 1, sw: 0 },  // 1 待机 B（呼吸）
  { dy: 0, sw: 1 },  // 2 行走 1
  { dy: 1, sw: 0 },  // 3 行走 2
  { dy: 0, sw: -1 }, // 4 行走 3
  { dy: 1, sw: 0 },  // 5 行走 4
]

const FW = 32, FH = 32, COUNT = FRAME_DEFS.length
const sheet = canvas(FW * COUNT, FH)
FRAME_DEFS.forEach((f, i) => {
  drawCharacter(sheet, i * FW, f.dy, f.sw)
})
outline(sheet, OUTLINE)

// ---------- PNG 编码 ----------
let crcTableCache = null
function crcTable() {
  if (crcTableCache) return crcTableCache
  crcTableCache = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
    crcTableCache[n] = c
  }
  return crcTableCache
}
function crc32(buf) {
  const t = crcTable()
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const t = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])))
  return Buffer.concat([len, t, data, crc])
}
function encodePNG(w, h, rgba) {
  const stride = w * 4
  const raw = Buffer.alloc((stride + 1) * h)
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride)
      .copy(raw, y * (stride + 1) + 1)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// ---------- 放大 / 合成 ----------
function blit(dst, src, dx, dy, scale) {
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const si = (y * src.w + x) * 4
      const a = src.d[si + 3]
      if (a === 0) continue
      for (let j = 0; j < scale; j++) {
        for (let i = 0; i < scale; i++) {
          const tx = dx + x * scale + i
          const ty = dy + y * scale + j
          if (tx < 0 || ty < 0 || tx >= dst.w || ty >= dst.h) continue
          const di = (ty * dst.w + tx) * 4
          const af = a / 255
          dst.d[di] = Math.round(src.d[si] * af + dst.d[di] * (1 - af))
          dst.d[di + 1] = Math.round(src.d[si + 1] * af + dst.d[di + 1] * (1 - af))
          dst.d[di + 2] = Math.round(src.d[si + 2] * af + dst.d[di + 2] * (1 - af))
          dst.d[di + 3] = 255
        }
      }
    }
  }
}

// 精灵表预览：深色底 + 每帧分隔
const S = 8
const pad = 8
const sheetPrev = canvas(COUNT * FW * S + pad * (COUNT + 1), FH * S + pad * 2)
for (let i = 0; i < sheetPrev.w * sheetPrev.h; i++) {
  sheetPrev.d[i * 4] = 24; sheetPrev.d[i * 4 + 1] = 28; sheetPrev.d[i * 4 + 2] = 36; sheetPrev.d[i * 4 + 3] = 255
}
FRAME_DEFS.forEach((_, i) => {
  const one = canvas(FW, FH)
  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) {
      const si = (y * sheet.w + i * FW + x) * 4
      const di = (y * FW + x) * 4
      one.d[di] = sheet.d[si]; one.d[di + 1] = sheet.d[si + 1]
      one.d[di + 2] = sheet.d[si + 2]; one.d[di + 3] = sheet.d[si + 3]
    }
  }
  blit(sheetPrev, one, pad + i * (FW * S + pad), pad, S)
})

// 模拟游戏画面：白底 + 地面 + 角色（4 倍，和 Camera2D zoom=4 一致）
const MW = 1152, MH = 648, ZOOM = 4, GROUND_Y = 560
const scene = canvas(MW, MH)
for (let i = 0; i < scene.w * scene.h; i++) {
  scene.d[i * 4] = 255; scene.d[i * 4 + 1] = 255; scene.d[i * 4 + 2] = 255; scene.d[i * 4 + 3] = 255
}
// 地面
for (let y = GROUND_Y; y < MH; y++) {
  for (let x = 0; x < MW; x++) px(scene, x, y, y < GROUND_Y + 4 ? [200, 208, 220, 255] : [222, 228, 236, 255])
}
// 影子
for (let y = GROUND_Y - 8; y < GROUND_Y; y++) {
  for (let x = -70; x <= 70; x++) {
    const v = (x * x) / (70 * 70) + ((y - GROUND_Y) * (y - GROUND_Y)) / (8 * 8)
    if (v <= 1) {
      const i = (y * MW + (576 + x)) * 4
      scene.d[i] = 190; scene.d[i + 1] = 196; scene.d[i + 2] = 206
    }
  }
}
const one = canvas(FW, FH)
for (let y = 0; y < FH; y++) {
  for (let x = 0; x < FW; x++) {
    const si = (y * sheet.w + 2 * FW + x) * 4
    const di = (y * FW + x) * 4
    one.d[di] = sheet.d[si]; one.d[di + 1] = sheet.d[si + 1]
    one.d[di + 2] = sheet.d[si + 2]; one.d[di + 3] = sheet.d[si + 3]
  }
}
blit(scene, one, 576 - (FW * ZOOM) / 2, GROUND_Y - FH * ZOOM, ZOOM)

fs.writeFileSync('assets/art/character_sheet.png', encodePNG(sheet.w, sheet.h, sheet.d))
fs.writeFileSync('docs/preview_sheet.png', encodePNG(sheetPrev.w, sheetPrev.h, sheetPrev.d))
fs.writeFileSync('docs/preview_scene.png', encodePNG(scene.w, scene.h, scene.d))
console.log('sheet', sheet.w + 'x' + sheet.h)
console.log('ok')
