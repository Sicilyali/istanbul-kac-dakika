// Ortak yaşam alanı ve zaman maliyeti hesabı. Sayfadan ve şehirden bağımsızdır: yol ağı (Ag), toplu taşıma ağları ve
// aday yerler dışarıdan verilir. Kişi: { is: yer, arac: 'araba' | 'toplu', varis, cikis (saat), sinir (dakika, tek yön), gun (haftada), park (dakika) }
export const YOK = 1e6, // yol bulunamadı
  EN_AZ = 5; // araba yolculuğu en az 5 dakika sayılır: arabaya binmek, sokağa çıkmak (bizim varsayımımız)

export class Plan {
  // W, WY: ortalama ve kötü günün 24 saatlik parça süreleri; ileri, geri: Toplu (geri: ters: true)
  constructor({ ag, W, WY, ileri, geri }) {
    Object.assign(this, { ag, W, WY, ileri, geri });
  }
  // yerin yola bağlandığı noktalar: tek nokta, bölünmüş yolun ters şeridine düşüp süreyi dakikalarca uzatabilir
  kapi(y) {
    return (y.kapi ||= this.ag.yakinlar(y.x * 1000, y.y * 1000));
  }
  // bir kişinin her adaydan işe gidiş [0] ve işten dönüş [1] süresi; kötü: on günde bir yaşanan yavaş gün (yalnız araba)
  sureler(k, yerler, kotu = false) {
    const x = k.is.x * 1000,
      y = k.is.y * 1000;
    if (k.arac === 'toplu') {
      // toplu taşıma saat dilimiyle çalışır: 09:00’da varan yolcu 08 diliminde, 18:00’de çıkan 18 diliminde sayılır
      const G = this.geri.ulas(x, y, { saat: Math.floor((k.varis + 23.5) % 24), an: k.varis }),
        D = this.ileri.ulas(x, y, { saat: Math.floor(k.cikis % 24), an: k.cikis });
      return yerler.map(s =>
        [this.geri.var(G, s.x * 1000, s.y * 1000)[0], this.ileri.var(D, s.x * 1000, s.y * 1000)[0]].map(son),
      );
    }
    const W = kotu ? this.WY : this.W,
      B = this.kapi(k.is),
      G = this.ag.ulasTers(B, W, k.varis),
      D = this.ag.ulas(B, W, false, [k.cikis, 1]).T,
      en = (T, s) => this.kapi(s).reduce((m, [n, t]) => Math.min(m, T[n] + t), 1e9);
    return yerler.map(s => [en(G, s), en(D, s)].map(t => son(Math.max(EN_AZ, t) + (k.park || 0))));
  }
  // adayların ve kişilerin tamamı: her satır { yer, s: [[gidiş, dönüş], …] }
  satirlar(kisiler, yerler) {
    const S = kisiler.map(k => this.sureler(k, yerler));
    return yerler.map((yer, i) => ({ yer, s: S.map(q => q[i]) }));
  }
}
const son = t => (t > 1e5 ? YOK : t);
const enUzun = q => Math.max(...q); // kişinin iki yönünden uzunu
const gunluk = q => q[0] + q[1];

export const sigar = (r, kisiler) => r.s.every((q, i) => enUzun(q) <= kisiler[i].sinir);
export const haftalik = (r, kisiler) => r.s.reduce((t, q, i) => t + gunluk(q) * kisiler[i].gun, 0);
export const fark = r => (r.s.length < 2 ? 0 : Math.abs(gunluk(r.s[0]) - gunluk(r.s[1])) / 2); // tek yön ortalaması farkı

// ölçütler: küçük olan iyidir
export const OLCUT = {
  toplam: haftalik, // iki kişinin haftalık toplam süresi
  enuzun: (r, K) => Math.max(...r.s.map(enUzun)) + haftalik(r, K) / 1e4, // en uzun tek yolculuk; eşitlikte toplam
  // tek yön süreleri arasındaki fark + ikisinin ortalamasının dörtte biri: ikisine de eşit uzaklıktaki kötü yer öne geçmesin
  denge: r => fark(r) + r.s.reduce((t, q) => t + gunluk(q), 0) / 2 / r.s.length / 4,
};
// koşullara sığanlar, ölçüte göre sıralı
export const sirala = (satirlar, kisiler, olcut = 'toplam') =>
  satirlar
    .filter(r => sigar(r, kisiler))
    .map(r => [OLCUT[olcut](r, kisiler), r])
    .sort((p, q) => p[0] - q[0])
    .map(p => p[1]);
// listede yan yana mahalleler yer kaplamasın: birbirine km’den yakın olanlardan yalnız en iyisi
export function seyrelt(sirali, adet = 5, km = 1.5) {
  const L = [];
  for (const r of sirali) {
    if (L.every(q => Math.hypot(q.yer.x - r.yer.x, q.yer.y - r.yer.y) >= km)) L.push(r);
    if (L.length === adet) break;
  }
  return L;
}
// hiçbir yer sığmıyorsa: en az hangi değişiklikle en az bir yer sığar? Her öneri gerçekten denenmiştir
export function gevset(satirlar, kisiler, digerArac) {
  const o = [],
    yol = satirlar.filter(r => r.s.every(q => enUzun(q) < YOK)),
    dk = v => Math.ceil(v - 1e-9),
    az = (L, f) => L.reduce((m, r) => (f(r) < f(m) ? r : m), L[0]);
  kisiler.forEach((_, i) => {
    const L = yol.filter(r => r.s.every((q, j) => j === i || enUzun(q) <= kisiler[j].sinir));
    if (!L.length) return;
    const r = az(L, q => enUzun(q.s[i]));
    o.push({ tur: 'sinir', kisi: i, sinir: dk(enUzun(r.s[i])), yer: r.yer });
  });
  if (kisiler.length > 1 && yol.length) {
    const as = r => Math.max(...r.s.map((q, i) => enUzun(q) - kisiler[i].sinir)),
      r = az(yol, as);
    o.push({ tur: 'ikisi', ek: dk(as(r)), yer: r.yer });
  }
  // araç değişse sığar mı: digerArac[i], i. kişinin öteki araçla süreleri (satırlarla aynı sırada)
  digerArac?.forEach((S, i) => {
    const n = satirlar.filter((r, k) => sigar({ s: r.s.map((q, j) => (j === i ? S[k] : q)) }, kisiler)).length;
    if (n) o.push({ tur: 'arac', kisi: i, adet: n });
  });
  return o;
}
// zaman maliyeti: q = [gidiş, dönüş] dakika; hafta: yılda çalışılan hafta. Sonuç dakika, dakika, saat
export function zaman(q, gun, hafta) {
  const g = gunluk(q);
  return { gun: g, hafta: g * gun, yil: (g * gun * hafta) / 60 };
}
// iki süre arasındaki fark modelin hatasından küçükse “belirgin fark yok”: günde 5 dakika ya da uzun olanın %10’u (bizim eşiğimiz)
export const belirsiz = (a, b) => Math.abs(gunluk(a) - gunluk(b)) < Math.max(5, 0.1 * Math.max(gunluk(a), gunluk(b)));
// yavaşlamanın ölçüldüğü karede (ve komşularında) sabah hiç araç kaydı yoksa oranın hızı şehir ortalamasıyla doldurulmuştur
export function azOlcum(ag, { x, y }, gun = 0, saat = 8) {
  const { NX, NY, x0, y0, dx, dy } = ag.b,
    i = Math.floor((x * 1000 - x0) / dx),
    j = Math.floor((y * 1000 - y0) / dy);
  for (let a = Math.max(0, i - 1); a <= Math.min(NX - 1, i + 1); a++)
    for (let c = Math.max(0, j - 1); c <= Math.min(NY - 1, j + 1); c++)
      if (ag.d.arac[(gun * 24 + saat) * ag.hucre + c * NX + a]) return false;
  return true;
}
