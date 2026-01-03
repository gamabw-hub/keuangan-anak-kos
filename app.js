const namaUser = document.getElementById("namaUser");
const fotoProfil = document.getElementById("fotoProfil");
const fotoInput = document.getElementById("fotoInput");

const tipe = document.getElementById("tipe");
const jumlah = document.getElementById("jumlah");
const ket = document.getElementById("keterangan");
const tanggal = document.getElementById("tanggal");

const riwayat = document.getElementById("riwayat");
const totalMasuk = document.getElementById("totalMasuk");
const totalKeluar = document.getElementById("totalKeluar");
const saldo = document.getElementById("saldo");

let data = JSON.parse(localStorage.getItem("keuangan")) || [];
let chartBulanan, chartHarian;

/* PROFILE */
namaUser.value = localStorage.getItem("namaUser") || "";
fotoProfil.src = localStorage.getItem("fotoProfil") || fotoProfil.src;

namaUser.oninput = () => localStorage.setItem("namaUser", namaUser.value);

fotoInput.onchange = () => {
  const r = new FileReader();
  r.onload = e => {
    fotoProfil.src = e.target.result;
    localStorage.setItem("fotoProfil", e.target.result);
  };
  r.readAsDataURL(fotoInput.files[0]);
};

function formatRp(n) {
  return "Rp " + n.toLocaleString("id-ID");
}

/* DATA */
function tambahData() {
  if (!jumlah.value || !tanggal.value) {
    alert("Lengkapi data!");
    return;
  }

  data.push({
    tipe: tipe.value,
    jumlah: Number(jumlah.value),
    ket: ket.value,
    tanggal: tanggal.value
  });

  localStorage.setItem("keuangan", JSON.stringify(data));
  jumlah.value = "";
  ket.value = "";
  render();
}

/* RENDER */
function render() {
  let masuk = 0, keluar = 0;
  riwayat.innerHTML = "";

  data.forEach(d => {
    d.tipe === "pemasukan" ? masuk += d.jumlah : keluar += d.jumlah;

    riwayat.innerHTML += `
      <li>
        <b>${d.tipe}</b><br>
        ${formatRp(d.jumlah)}<br>
        ${d.ket || "-"}<br>
        <small>${d.tanggal}</small>
      </li>`;
  });

  totalMasuk.textContent = formatRp(masuk);
  totalKeluar.textContent = formatRp(keluar);
  saldo.textContent = formatRp(masuk - keluar);

  renderBulanan();
  renderHarian();
}

/* GRAFIK BULANAN */
function renderBulanan() {
  const map = {};
  data.forEach(d => {
    const b = d.tanggal.slice(0,7);
    map[b] = (map[b] || 0) + (d.tipe === "pemasukan" ? d.jumlah : -d.jumlah);
  });

  if (chartBulanan) chartBulanan.destroy();
  chartBulanan = new Chart(chartBulananEl, {
    type: "line",
    data: {
      labels: Object.keys(map),
      datasets: [{
        label: "Saldo Bulanan",
        data: Object.values(map),
        borderColor: "#6366f1"
      }]
    }
  });
}

/* GRAFIK HARIAN */
function renderHarian() {
  const map = {};
  data.filter(d => d.tipe === "pengeluaran")
      .forEach(d => {
        map[d.tanggal] = (map[d.tanggal] || 0) + d.jumlah;
      });

  if (chartHarian) chartHarian.destroy();
  chartHarian = new Chart(chartHarianEl, {
    type: "bar",
    data: {
      labels: Object.keys(map),
      datasets: [{
        label: "Pengeluaran Harian",
        data: Object.values(map),
        backgroundColor: "#ef4444"
      }]
    }
  });
}

/* UTIL */
function clearData() {
  if (confirm("Hapus semua data?")) {
    localStorage.clear();
    location.reload();
  }
}

function toggleDark() {
  document.body.classList.toggle("dark");
}

const chartBulananEl = document.getElementById("chartBulanan");
const chartHarianEl = document.getElementById("chartHarian");

render();
