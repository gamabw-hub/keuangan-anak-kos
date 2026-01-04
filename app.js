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

const chartBulananEl = document.getElementById("chartBulanan");
const chartHarianEl = document.getElementById("chartHarian");

let data = JSON.parse(localStorage.getItem("keuangan")) || [];
let chartBulanan, chartHarian;

/* ================= PROFILE ================= */
namaUser.value = localStorage.getItem("namaUser") || "";
fotoProfil.src = localStorage.getItem("fotoProfil") || fotoProfil.src;

namaUser.oninput = () => localStorage.setItem("namaUser", namaUser.value);

fotoInput.onchange = () => {
  if (fotoInput.files && fotoInput.files[0]) {
    const reader = new FileReader();
    reader.onload = e => {
      fotoProfil.src = e.target.result;
      localStorage.setItem("fotoProfil", e.target.result);
    };
    reader.readAsDataURL(fotoInput.files[0]);
  }
};

/* ================= FORMAT ================= */
function formatRp(n) {
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

/* ================= TAMBAH DATA ================= */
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

/* ================= RENDER ================= */
function render() {
  let masuk = 0, keluar = 0;
  riwayat.innerHTML = "";

  data.forEach(d => {
    d.tipe === "pemasukan" ? masuk += d.jumlah : keluar += d.jumlah;

    const color = d.tipe === "pemasukan" ? "#22c55e" : "#ef4444";

    riwayat.innerHTML += `
      <li style="border-left:4px solid ${color}">
        <b style="color:${color}">${d.tipe.toUpperCase()}</b><br>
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

/* ================= GRAFIK BULANAN ================= */
function renderBulanan() {
  const map = {};
  data.forEach(d => {
    const bulan = d.tanggal.slice(0,7); // YYYY-MM
    map[bulan] = (map[bulan] || 0) + (d.tipe === "pemasukan" ? d.jumlah : -d.jumlah);
  });

  if (chartBulanan) chartBulanan.destroy();
  chartBulanan = new Chart(chartBulananEl, {
    type: "line",
    data: {
      labels: Object.keys(map),
      datasets: [{
        label: "Saldo Bulanan",
        data: Object.values(map).map(v => Math.round(v)),
        borderColor: "#6366f1",
        backgroundColor: "rgba(99,102,241,0.2)",
        tension: 0.3,
        fill: true
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: true } },
      scales: { y: { beginAtZero: true } }
    }
  });
}

/* ================= GRAFIK HARIAN ================= */
function renderHarian() {
  const map = {};
  data.filter(d => d.tipe === "pengeluaran").forEach(d => {
    map[d.tanggal] = (map[d.tanggal] || 0) + d.jumlah;
  });

  if (chartHarian) chartHarian.destroy();
  chartHarian = new Chart(chartHarianEl, {
    type: "bar",
    data: {
      labels: Object.keys(map),
      datasets: [{
        label: "Pengeluaran Harian",
        data: Object.values(map).map(v => Math.round(v)),
        backgroundColor: "#ef4444"
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: true } },
      scales: { y: { beginAtZero: true } }
    }
  });
}

/* ================= UTIL ================= */
function clearData() {
  if (confirm("Hapus semua data?")) {
    localStorage.clear();
    location.reload();
  }
}

function toggleDark() {
  document.body.classList.toggle("dark");
}

/* ================= INITIAL RENDER ================= */
render();
