
const GEO_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

// Ambil elemen halaman
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const weatherEl = document.getElementById("weather");

// Event klik tombol cari
searchBtn.addEventListener("click", () => {
    const kota = cityInput.value.trim();
    if (kota) ambilDataCuaca(kota);
});

// Event tekan Enter
cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        const kota = cityInput.value.trim();
        if (kota) ambilDataCuaca(kota);
    }
});

// Fungsi utama ambil data
async function ambilDataCuaca(kota) {
    tampilkanStatus("loading");

    try {
        const responLokasi = await fetch(
            `${GEO_API_URL}?name=${encodeURIComponent(kota)}&count=1&language=id&format=json`
        );

        if (!responLokasi.ok) {
            throw new Error("Gagal mengambil data lokasi");
        }

        const dataLokasi = await responLokasi.json();

        if (!dataLokasi.results || dataLokasi.results.length === 0) {
            throw new Error("Kota tidak ditemukan");
        }

        const lokasi = dataLokasi.results[0];
        const responCuaca = await fetch(
            `${WEATHER_API_URL}?latitude=${lokasi.latitude}&longitude=${lokasi.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility&wind_speed_unit=kmh&timezone=auto`
        );

        if (!responCuaca.ok) {
            throw new Error("Gagal mengambil data cuaca");
        }

        const dataCuaca = await responCuaca.json();
        tampilkanDataCuaca({
            name: lokasi.name,
            country: lokasi.country,
            current: dataCuaca.current
        });

    } catch (kesalahan) {
        tampilkanStatus("error", kesalahan.message);
    }
}

// Fungsi tampilkan data ke halaman
function tampilkanDataCuaca(data) {
    tampilkanStatus("weather");

    const cuacaSekarang = data.current;
    const infoCuaca = tentukanInfoCuaca(cuacaSekarang.weather_code);

    // Isi data
    document.getElementById("city").textContent = `${data.name}, ${data.country}`;
    document.getElementById("date").textContent = formatTanggal(new Date());
    document.getElementById("temp").textContent = `${Math.round(cuacaSekarang.temperature_2m)}°C`;
    document.getElementById("desc").textContent = infoCuaca.deskripsi;
    document.getElementById("icon").src = infoCuaca.iconUrl;
    document.getElementById("humidity").textContent = `${cuacaSekarang.relative_humidity_2m}%`;
    document.getElementById("wind").textContent = `${cuacaSekarang.wind_speed_10m.toFixed(1)} km/jam`;
    document.getElementById("feels").textContent = `${Math.round(cuacaSekarang.apparent_temperature)}°C`;
    document.getElementById("visibility").textContent = `${(cuacaSekarang.visibility / 1000).toFixed(1)} km`;

    // Ubah warna latar sesuai cuaca
    ubahLatar(infoCuaca.kondisi, infoCuaca.iconKode);
}

function tentukanInfoCuaca(kode) {
    const cuaca = {
        0: { deskripsi: "Cerah", kondisi: "Clear", iconKode: "01d", iconUrl: "https://openweathermap.org/img/wn/01d@4x.png" },
        1: { deskripsi: "Sebagian cerah", kondisi: "Clear", iconKode: "02d", iconUrl: "https://openweathermap.org/img/wn/02d@4x.png" },
        2: { deskripsi: "Berawan", kondisi: "Clouds", iconKode: "03d", iconUrl: "https://openweathermap.org/img/wn/03d@4x.png" },
        3: { deskripsi: "Berawan tebal", kondisi: "Clouds", iconKode: "04d", iconUrl: "https://openweathermap.org/img/wn/04d@4x.png" },
        45: { deskripsi: "Berkabut", kondisi: "Mist", iconKode: "50d", iconUrl: "https://openweathermap.org/img/wn/50d@4x.png" },
        48: { deskripsi: "Embun beku", kondisi: "Mist", iconKode: "50d", iconUrl: "https://openweathermap.org/img/wn/50d@4x.png" },
        51: { deskripsi: "Gerimis ringan", kondisi: "Drizzle", iconKode: "09d", iconUrl: "https://openweathermap.org/img/wn/09d@4x.png" },
        53: { deskripsi: "Gerimis", kondisi: "Drizzle", iconKode: "09d", iconUrl: "https://openweathermap.org/img/wn/09d@4x.png" },
        55: { deskripsi: "Gerimis lebat", kondisi: "Drizzle", iconKode: "09d", iconUrl: "https://openweathermap.org/img/wn/09d@4x.png" },
        61: { deskripsi: "Hujan ringan", kondisi: "Rain", iconKode: "10d", iconUrl: "https://openweathermap.org/img/wn/10d@4x.png" },
        63: { deskripsi: "Hujan", kondisi: "Rain", iconKode: "10d", iconUrl: "https://openweathermap.org/img/wn/10d@4x.png" },
        65: { deskripsi: "Hujan lebat", kondisi: "Rain", iconKode: "10d", iconUrl: "https://openweathermap.org/img/wn/10d@4x.png" },
        71: { deskripsi: "Salju ringan", kondisi: "Snow", iconKode: "13d", iconUrl: "https://openweathermap.org/img/wn/13d@4x.png" },
        73: { deskripsi: "Salju", kondisi: "Snow", iconKode: "13d", iconUrl: "https://openweathermap.org/img/wn/13d@4x.png" },
        75: { deskripsi: "Salju lebat", kondisi: "Snow", iconKode: "13d", iconUrl: "https://openweathermap.org/img/wn/13d@4x.png" },
        95: { deskripsi: "Badai", kondisi: "Thunderstorm", iconKode: "11d", iconUrl: "https://openweathermap.org/img/wn/11d@4x.png" },
        96: { deskripsi: "Badai hujan es", kondisi: "Thunderstorm", iconKode: "11d", iconUrl: "https://openweathermap.org/img/wn/11d@4x.png" },
        99: { deskripsi: "Badai hujan es berat", kondisi: "Thunderstorm", iconKode: "11d", iconUrl: "https://openweathermap.org/img/wn/11d@4x.png" }
    };

    return cuaca[kode] || cuaca[0];
}

// Format tanggal ke Bahasa Indonesia
function formatTanggal(tanggal) {
    const hari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return `${hari[tanggal.getDay()]}, ${tanggal.getDate()} ${bulan[tanggal.getMonth()]} ${tanggal.getFullYear()}`;
}

// Ubah warna latar belakang
function ubahLatar(kondisi, kodeIkon) {
    const malam = kodeIkon.includes("n");
    let gradien;

    if (malam) {
        gradien = "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)";
    } else {
        switch (kondisi) {
            case "Clear": gradien = "linear-gradient(135deg, #56CCF2 0%, #2F80ED 100%)"; break;
            case "Clouds": gradien = "linear-gradient(135deg, #757F9A 0%, #D7DDE8 100%)"; break;
            case "Rain": case "Drizzle": gradien = "linear-gradient(135deg, #4B79A1 0%, #283E51 100%)"; break;
            case "Thunderstorm": gradien = "linear-gradient(135deg, #232526 0%, #414345 100%)"; break;
            case "Snow": gradien = "linear-gradient(135deg, #E6DADA 0%, #274046 100%)"; break;
            default: gradien = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
        }
    }
    document.body.style.background = gradien;
}

// Atur tampilan status
function tampilkanStatus(jenis, pesan = "") {
    loadingEl.classList.remove("is-active");
    errorEl.classList.remove("is-active");
    weatherEl.classList.remove("is-active");

    if (jenis === "loading") loadingEl.classList.add("is-active");
    if (jenis === "error") {
        errorEl.classList.add("is-active");
        document.getElementById("pesanError").textContent = pesan;
    }
    if (jenis === "weather") weatherEl.classList.add("is-active");
}

// Muat data awal saat halaman dibuka
window.addEventListener("load", () => {
    ambilDataCuaca("Jakarta");
});