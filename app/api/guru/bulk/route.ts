import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = body.data || body; // support body.data atau langsung array

    console.log("[BULK GURU] API dipanggil");
    console.log(
      "[BULK GURU] Jumlah baris diterima:",
      data?.length || "TIDAK ADA",
    );

    if (!Array.isArray(data)) {
      return NextResponse.json(
        { error: "Data harus berupa array", receivedType: typeof data },
        { status: 400 },
      );
    }

    if (data.length === 0) {
      return NextResponse.json({ error: "Data array kosong" }, { status: 400 });
    }

    // Log contoh baris pertama supaya tahu struktur data dari frontend
    if (data.length > 0) {
      console.log(
        "[BULK GURU] Contoh baris pertama:",
        JSON.stringify(data[0], null, 2),
      );
    }

    const processedData = [];

    for (const [index, item] of data.entries()) {
      const rowNumber = index + 2;

      // Ambil dan bersihkan field wajib
      const namaLengkap = (item.namaLengkap || "").toString().trim();
      const nik = (item.nik || "").toString().trim().replace(/^'+/, "");
      const email = (item.email || "").toString().trim();
      const jenisKelamin = (item.jenisKelamin || "").toString().trim();
      const tempatLahir = (item.tempatLahir || "").toString().trim();
      const tanggalLahirStr = (item.tanggalLahir || "").toString().trim();
      const kualifikasiAkademik = (item.kualifikasiAkademik || "")
        .toString()
        .trim();
      const nomorHandphone = (item.nomorHandphone || item.nohp || "")
        .toString()
        .trim()
        .replace(/^'+/, "");

      // Validasi minimal (hanya wajib yang benar-benar penting)
      const missing: string[] = [];
      if (!namaLengkap) missing.push("namaLengkap");
      if (!nik || nik.length !== 16 || !/^\d{16}$/.test(nik))
        missing.push("nik");
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        missing.push("email");
      if (!jenisKelamin) missing.push("jenisKelamin");
      if (!tempatLahir) missing.push("tempatLahir");
      if (!tanggalLahirStr) missing.push("tanggalLahir");
      if (!kualifikasiAkademik) missing.push("kualifikasiAkademik");
      if (!nomorHandphone) missing.push("nomorHandphone");

      if (missing.length > 0) {
        console.log(
          `[SKIP Baris ${rowNumber}] Missing/invalid: ${missing.join(", ")}`,
        );
        continue;
      }

      // Parse tanggal lahir
      const tanggalLahir = new Date(tanggalLahirStr);
      if (isNaN(tanggalLahir.getTime())) {
        console.log(
          `[SKIP Baris ${rowNumber}] Tanggal Lahir invalid: ${tanggalLahirStr}`,
        );
        continue;
      }

      // Default 0 untuk field numerik
      const umur = item.umur ? Number(item.umur) : 0;
      const tahunLulus = item.tahunLulus ? Number(item.tahunLulus) : 0;
      const tahunSertifikasi = item.tahunSertifikasi
        ? Number(item.tahunSertifikasi)
        : 0;

      processedData.push({
        namaLengkap,
        nik,
        nuptk: (item.nuptk || "").toString().trim() || null,
        pegid: (item.pegid || "").toString().trim() || null,
        npk: (item.npk || "").toString().trim() || null,
        jenisKelamin,
        tempatLahir,
        tanggalLahir, // Date (wajib, sudah divalidasi)
        umur, // default 0
        alamat: (item.alamat || "").toString().trim() || null,
        kualifikasiAkademik,
        tahunLulus, // default 0
        statusSertifikasi:
          (item.statusSertifikasi || "").toString().trim() || null,
        tahunSertifikasi, // default 0
        statusImpasing: (item.statusImpasing || "").toString().trim() || null,
        nrg: (item.nrg || "").toString().trim() || null,
        tmt: (item.tmt || "").toString().trim() || null,
        noSkAwal: (item.noSkAwal || "").toString().trim() || null,
        masaKerja: (item.masaKerja || "").toString().trim() || null,
        tugasTambahan: (item.tugasTambahan || "").toString().trim() || null,
        nomorHandphone,
        email,
        noRekening: (item.noRekening || "").toString().trim() || null,
        namaIbuKandung: (item.namaIbuKandung || "").toString().trim() || null,
        status: (item.status || "Aktif").toString().trim(),
      });
    }

    if (processedData.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada baris data yang valid setelah validasi" },
        { status: 400 },
      );
    }

    const result = await prisma.guru.createMany({
      data: processedData,
      skipDuplicates: true,
    });

    return NextResponse.json({
      success: true,
      count: result.count,
      processed: processedData.length,
      message: `${result.count} guru berhasil diimport (dari ${processedData.length} baris valid)`,
    });
  } catch (error: any) {
    console.error("[BULK GURU ERROR]:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: error.meta ? JSON.stringify(error.meta) : null,
      },
      { status: 500 },
    );
  }
}
