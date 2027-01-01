// Gộp hai file cả ba núi Tiếng Anh cùng sửa, lúc đang merge dở: muc-luc.json và sổ từ tu-anh.json. Đứng ở gốc kho:
//   node cong-cu/nhieu-nui/gop-anh.mjs <mã commit gốc>
// Giữ nguyên bản của mình, thêm phần mới của bên kia. Hai bên ghi khác nhau một chữ thì in "CHẠM NHAU" và giữ bản của mình.
// Ghi xong đọc lại mà so, lệch thì dừng, không ghi.
import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const goc = process.argv[2]; if (!goc) throw new Error('thiếu mã commit gốc');
const lay = (r, f) => execFileSync('git', ['show', `${r}:${f}`], { encoding: 'utf8', maxBuffer: 1e8 }).replace(/\r\n/g, '\n');
const baBen = (f) => [goc, 'HEAD', 'MERGE_HEAD'].map((r) => lay(r, f)), s = JSON.stringify;

{ // Mục lục: bên kia thêm đúng một mạch ở cuối
  const f = 'noi-dung/anh/muc-luc.json', CUOI = '\n  ] } ] }', [B, O, T] = baBen(f).map((t) => t.trimEnd());
  const mach = (t) => Object.values(JSON.parse(t)).find((v) => Array.isArray(v) && v.some((x) => x?.chang));
  const cu = mach(B), ta = mach(O), moi = mach(T).filter((m) => !cu.some((x) => x.id === m.id));
  if (moi.length !== 1 || ta.some((m) => m.id === moi[0].id)) throw new Error('mục lục: cần đúng một mạch mới, đang thấy ' + moi.map((m) => m.id));
  if (!O.endsWith(CUOI) || !T.endsWith(CUOI)) throw new Error('mục lục: đuôi file lạ');
  const ra = O.slice(0, -CUOI.length) + '\n  ] },\n  ' + T.slice(T.indexOf(`{ "id": "${moi[0].id}"`)) + '\n';
  if (s(mach(ra)) !== s([...ta, moi[0]])) throw new Error('mục lục: gộp lệch');
  writeFileSync(f, ra); console.log(`mục lục: thêm ${moi[0].id}, cả thảy ${ta.length + 1} mạch`);
}

{ // Sổ từ: mỗi ngăn thêm những chữ bên kia mới có
  const f = 'cong-cu/tu-anh.json', [B, O, T] = baBen(f), [b, o, t] = [B, O, T].map((x) => JSON.parse(x)), dong = O.split('\n'), mong = JSON.parse(O);
  const so = (k) => +k.replace(/\D/g, '');
  const viet = (ngan, moi) => {   // chữ kèm phiên âm gom nhiều cặp một dòng, từ của chặng mỗi chặng một dòng
    const ra = []; let gom = '';
    for (const k of moi) {
      const v = t[ngan][k];
      if (typeof v === 'object') { ra.push(`"${k}": { ${Object.entries(v).map(([x, y]) => `${s(x)}: ${s(y)}`).join(', ')} }`); continue; }
      gom += (gom && ', ') + `${s(k)}: ${s(v)}`; if (gom.length > 130) { ra.push(gom); gom = ''; }
    }
    return gom ? [...ra, gom] : ra;
  };
  for (const ngan of Object.keys(b)) {
    for (const k of Object.keys(b[ngan])) if (!(k in t[ngan])) throw new Error(`sổ từ: bên kia gỡ mất ${ngan}/${k}`);
    const lech = Object.keys(t[ngan]).filter((k) => k in o[ngan] && s(o[ngan][k]) !== s(t[ngan][k]) && s(b[ngan][k]) !== s(t[ngan][k]));
    for (const k of lech) console.log('CHẠM NHAU', ngan, k, 'của mình', s(o[ngan][k]), 'bên kia', s(t[ngan][k]));
    const moi = Object.keys(t[ngan]).filter((k) => !(k in o[ngan])); if (!moi.length) continue;
    if (ngan === 'bai') moi.sort((x, y) => so(x) - so(y));
    for (const k of moi) mong[ngan][k] = t[ngan][k];
    const dau = dong.findIndex((x) => x.startsWith(`  "${ngan}": {`)), them = viet(ngan, moi).map((x) => '    ' + x + ',');
    dong.splice(dau + 1, 0, ...them); console.log(`sổ từ: ngăn ${ngan} thêm ${moi.length}`);
  }
  const ra = dong.join('\n'), r = JSON.parse(ra), xep = (x) => s(Object.entries(x).sort());
  for (const ngan of Object.keys(mong)) if (xep(mong[ngan]) !== xep(r[ngan])) throw new Error('sổ từ: gộp lệch ở ngăn ' + ngan);
  writeFileSync(f, ra);
}
