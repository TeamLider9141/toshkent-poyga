// Kadr oralig‘ida bosilib, qo‘yib yuborilgan tugmalar ham fizikaga yetib boradi.
export class Tugmalar {
  constructor() {
    this.navbat = []
    this.bosilgan = new Map()
  }
  yoz(vaqt, kod, amal) {
    this.navbat.push({ vaqt, kod, amal })
  }
  tozala() {
    this.navbat.length = 0
    this.bosilgan.clear()
  }
  ol(vaqt, k, pad) {
    while (this.navbat.length && this.navbat[0].vaqt <= vaqt) {
      const { kod, amal } = this.navbat.shift()
      if (amal) this.bosilgan.set(kod, amal)
      else this.bosilgan.delete(kod)
    }
    let chap = false, ong = false
    k.gaz = pad.gaz
    k.tormoz = pad.tormoz
    k.qol = pad.qol
    for (const amal of this.bosilgan.values()) {
      if (amal === 'chap') chap = true
      else if (amal === 'ong') ong = true
      else k[amal] = 1
    }
    k.rul = chap || ong ? Number(chap) - Number(ong) : pad.rul
    return k
  }
}
