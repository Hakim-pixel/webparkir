<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <title>Receipt - Parkir</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; }
        .ticket { border: 1px dashed #333; padding: 12px; }
        h2 { text-align: center; margin: 0 0 8px 0; }
        .meta { font-size: 12px; margin-bottom: 8px; }
        .line { display:flex; justify-content:space-between; margin:6px 0; }
        .total { font-weight: bold; font-size: 16px; }
        .small { font-size: 11px; color: #666; text-align:center; margin-top:12px }
    </style>
</head>
<body>
<div class="ticket">
    <h2>Struk Parkir</h2>
    <div class="meta">
        <div>ID: {{ $transaksi->id_parkir }}</div>
        <div>Area: {{ $transaksi->area->nama_area ?? '-' }}</div>
        <div>Operator: {{ $transaksi->user->nama_lengkap ?? '-' }}</div>
    </div>

    <div class="line"><span>Plat</span><span>{{ $transaksi->kendaraan->plat_nomor ?? '-' }}</span></div>
    <div class="line"><span>Masuk</span><span>{{ $transaksi->waktu_masuk }}</span></div>
    <div class="line"><span>Keluar</span><span>{{ $transaksi->waktu_keluar }}</span></div>
    <div class="line"><span>Tarif</span><span>Rp {{ number_format($transaksi->tarif->tarif_per_jam ?? 0) }}</span></div>
    <div class="line"><span>Durasi (jam)</span><span>{{ $transaksi->durasi_jam ?? '-' }}</span></div>
    <div class="line total"><span>Total</span><span>Rp {{ number_format($transaksi->biaya_total ?? 0) }}</span></div>

    <div class="small">Terima kasih telah menggunakan layanan parkir kami.</div>
</div>

<script>
    // Auto-print when opened
    window.print();
</script>
</body>
</html>
