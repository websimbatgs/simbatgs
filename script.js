document.addEventListener("DOMContentLoaded", () => {

    // =========================
    // NAVBAR SCROLL EFFECT
    // =========================
    const nav = document.querySelector("nav");

    if (nav) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 50) {
                nav.classList.add("active");
            } else {
                nav.classList.remove("active");
            }
        });
    }

    // =========================
    // STATUS BENCANA 🟢🟡🔴
    // =========================
    function updateStatus(mag) {
        const status = document.getElementById("statusBencana");
        if (!status) return;

        if (mag >= 6.0) {
            status.style.background = "red";
            status.innerHTML = "🔴 STATUS: DARURAT GEMPA BESAR";
        } else if (mag >= 4.5) {
            status.style.background = "orange";
            status.innerHTML = "🟡 STATUS: WASPADA GEMPA";
        } else {
            status.style.background = "green";
            status.innerHTML = "🟢 STATUS: AMAN (REAL-TIME BMKG)";
        }
    }

    // =========================
    // 🚨 FUNGSI ALARM (FIX GLOBAL + TOMBOL WORK)
    // =========================
    let alarmLock = false;

    function bunyikanAlarm(pesan, lock = false) {

        if (lock && alarmLock) return;
        if (lock) alarmLock = true;

        // 🔊 suara alarm
        let alarm = new Audio("assets/alarm.mp3");
        alarm.play().catch(() => {
            console.log("Browser blokir audio (butuh klik dulu)");
        });

        // 📳 getar HP
        if (navigator.vibrate) {
            navigator.vibrate([500, 300, 500]);
        }

        // 🚨 popup full screen
        let div = document.createElement("div");
        div.innerHTML = `
            <div style="
                position:fixed;
                top:0;left:0;
                width:100%;
                height:100%;
                background:rgba(255,0,0,0.95);
                color:white;
                display:flex;
                justify-content:center;
                align-items:center;
                font-size:26px;
                font-weight:bold;
                z-index:99999;
                text-align:center;
                padding:20px;
            ">
                🚨 ${pesan}
            </div>
        `;

        document.body.appendChild(div);

        setTimeout(() => div.remove(), 5000);
    }

    // 🔥 WAJIB supaya tombol HTML bisa pakai
    window.bunyikanAlarm = bunyikanAlarm;

    // =========================
    // 🗺️ UPDATE PETA GEMPA
    // =========================
    function updateMap(lat, lon) {
        const map = document.getElementById("mapGempa");
        if (!map) return;

        map.src = `https://www.google.com/maps?q=${lat},${lon}&z=6&output=embed`;
    }

    // =========================
    // 🌍 AMBIL DATA BMKG REAL
    // =========================
    async function ambilDataGempa() {

        try {
            const response = await fetch("https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json");
            const data = await response.json();

            const g = data.Infogempa.gempa;

            let magnitude = parseFloat(g.Magnitude);
            let lokasi = g.Wilayah;
            let waktu = g.Tanggal + " " + g.Jam;

            console.log("BMKG:", g);

            // 🔄 update status
            updateStatus(magnitude);

            // 🗺️ update map
            updateMap(g.Lintang, g.Bujur);

            // 🚨 alarm darurat (BMKG only sekali)
            if (magnitude >= 6.0) {
                bunyikanAlarm(
                    "GEMPA BMKG TERDETEKSI!\n" +
                    lokasi +
                    "\nM " + magnitude +
                    "\n" + waktu,
                    true
                );
            }

        } catch (error) {
            console.log("BMKG error:", error);
        }
    }

    // =========================
    // ⏱ AUTO UPDATE BMKG
    // =========================
    ambilDataGempa();
    setInterval(ambilDataGempa, 60000);

});