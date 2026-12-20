(() => {
  "use strict";
  const posts=window.buthakPosts, curve=window.buthakCurve;
  const last=posts.at(-1);
  const num=(n,d=0)=>n.toLocaleString("id-ID",{minimumFractionDigits:d,maximumFractionDigits:d});
  const km=m=>num(m/1000,2)+" km";
  const elev=e=>num(Math.round(e))+" mdpl";
  const title=p=>window.buthakPlaces.get(p.key)?.title || p.name;
  const page=document.createElement("article");
  page.id="printSheet";
  document.body.append(page);
  const home=!!document.querySelector("#profil");
  const head=(name,code)=>`<div class="sheetHead">
    <img src="assets/basecamp-kelor.png" alt="">
    <div><b>BASECAMP KUCUR &nbsp; / &nbsp; GUNUNG BUTHAK</b><h1>${name}</h1></div>
    <div class="reference">${code}</div></div>`;
  const contact='<div class="sheetFoot"><b>Basecamp Kucur · Malang, Jawa Timur</b><span>WhatsApp &nbsp; +62 856-4744-1450</span></div>';
  function profile(compact=false) {
    const bottom=compact?140:232, x=d=>56+674*d/last.distance;
    const y=e=>26+(3000-e)*(bottom-26)/2500;
    const line=curve.map(([d,e])=>x(d).toFixed(1)+","+y(e).toFixed(1)).join(" ");
    const grid=(compact?[500,1500,2500]:[500,1000,1500,2000,2500,3000]).map(e=>
      `<path d="M56 ${y(e)}H730" stroke="#c2c9c8" stroke-dasharray="3 4"/><text x="46" y="${y(e)+4}" text-anchor="end">${num(e)}</text>`).join("");
    const ticks=[0,2000,4000,6000,8000,10000,last.distance].map(d=>
      `<text x="${x(d)}" y="${bottom+20}" text-anchor="${d===last.distance?'end':'middle'}">${d===last.distance?km(d):d/1000+' km'}</text>`).join("");
    const points=posts.map(p=>{
      const main=/^(Basecamp|Pos [1-5]|Puncak)$/.test(p.key);
      const name=p.key==="Puncak"?"Puncak":p.key;
      const anchor=p===last?"end":p===posts[0]?"start":"middle";
      return `<circle cx="${x(p.distance)}" cy="${y(p.elevation)}" r="${main?4.5:3}" fill="#903d1a" stroke="white" stroke-width="1.25"/>`+
        (main?`<text font-weight="bold" x="${x(p.distance)}" y="${y(p.elevation)-12}" text-anchor="${anchor}">${name}</text>`:"");
    }).join("");
    return `<div class="paperGraph">
      <div class="paperBar"><b>Profil elevasi</b><span>${km(last.distance)} &nbsp; / &nbsp; ${elev(posts[0].elevation)} – ${elev(last.elevation)}</span></div>
      <svg viewBox="0 0 750 ${bottom+28}" aria-label="Elevasi dari Basecamp Kucur ke Puncak Buthak" role="img">
        <polygon points="56,${bottom} ${line} 730,${bottom}" fill="#f9e6c3"/>
        ${grid}${ticks}<polyline points="${line}" stroke="#803913" stroke-width="2.3" fill="none"/>${points}
      </svg></div>`;
  }
  if (home) {
    page.innerHTML=head("Jalur Buthak via Kucur","PANDUAN JALUR<br>"+posts.length+" titik acuan")+profile()+
      `<table><thead><tr><th>Titik jalur</th><th>Dari titik sebelumnya</th><th>Dari basecamp</th><th>Elevasi</th></tr></thead><tbody>`+
      posts.map((p,i)=>`<tr><td>${title(p)}</td><td>${i?km(p.distance-posts[i-1].distance):"—"}</td><td>${km(p.distance)}</td><td>${elev(p.elevation)}</td></tr>`).join("")+
      '</tbody></table><p>Jarak dihitung sepanjang jalur dari Basecamp Kucur. Elevasi di antara titik merupakan perkiraan. Periksa kondisi jalur dengan petugas sebelum berangkat.</p>'+contact;
    document.querySelector("#printProfile").onclick=()=>window.print();
    return;
  }
  const pair=(label,value)=>{
    const el=document.createElement("div");
    const dt=document.createElement("dt"),dd=document.createElement("dd");
    dt.textContent=label;
    dd.textContent=value;
    el.append(dt,dd);
    return el;
  };
  window.printRegistration=(row,phone)=>{
    page.replaceChildren();
    if(!row || !["online","offline"].includes(row.steps?.method) || !["pending","approved"].includes(row.status)) return;
    const {trip,labels,wasteRows}=window.pendakian;
    const group=row.steps.letter;
    const online=row.steps.method==="online";
    page.innerHTML=head(online?"Ringkasan pendaftaran":"Formulir pendaftaran pendakian","KODE PENGAJUAN<br><strong></strong>")+
      '<h2>Rencana pendakian</h2><dl class="paperGrid"></dl>'+
      (group?'<h2>Rombongan</h2><dl class="paperGrid party"></dl>':'<div class="qrPrint"><div><h2>Pembayaran QRIS</h2><p>Periksa penerima BASECAMP KELOR dan masukkan total rombongan. Jika sudah membayar, jangan bayar lagi.</p></div></div>')+
      '<h2>Logistik dan sampah</h2><dl class="paperGrid waste"></dl>'+
      profile(true)+
      '<div class="paperEnd"><p></p><div class="signLine"><div>Ketua rombongan<strong></strong></div><div>Petugas Basecamp Kucur<strong>Nama dan tanda tangan</strong></div></div>'+contact+'</div>';
    const find=s=>page.querySelector(s);
    find(".reference strong").textContent=row.code;
    find(".paperGrid").append(...[...trip(row),["Pembayaran",online?"QRIS":"Di basecamp"],["Status pengajuan",labels[row.status]],["Nomor HP",phone]].map(args=>pair(...args)));
    if(group) {
      find(".party").append(pair("Ketua",group.leader),pair("Kota asal",group.city),
        ...group.members.map((name,i)=>pair("Anggota "+(i+1),name)));
    }
    if (online) {
      const qr=document.querySelector("#saveQr");
      if (!document.querySelector("#onlineResult").hidden && qr.href.startsWith("data:image/png")) {
        const image=new Image();
        image.src=document.querySelector("#qr").toDataURL();
        image.alt="QRIS BASECAMP KELOR";
        find(".qrPrint").append(image);
      } else find(".qrPrint").remove();
    }
    find(".waste").append(...wasteRows(row.steps.checklist).map(args=>pair(...args)));
    find(".paperEnd p").textContent=(online?"Tunjukkan bukti transaksi QRIS kepada petugas. ":"Tunjukkan formulir ini saat membayar di basecamp. ")+
      "Formulir ini bukan bukti pelunasan atau izin mendaki. Kami menyatakan data sesuai dan akan membawa seluruh sampah kembali ke basecamp.";
    find(".signLine strong").textContent=group?.leader || "Nama dan tanda tangan";
  };
})();
