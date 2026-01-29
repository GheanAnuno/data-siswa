import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { data } = await request.json();

    if (!Array.isArray(data)) {
      return NextResponse.json(
        { error: "Data harus berupa array" },
        { status: 400 },
      );
    }

    if (data.length === 0) {
      return NextResponse.json({ error: "Data array kosong" }, { status: 400 });
    }

    console.log(`[BULK GURU] Menerima ${data.length} baris`);

    const processedData = [];

    for (const [index, item] of data.entries()) {
      // Validasi minimal wajib di backend (hindari error Prisma)
      if (
        !item.namaLengkap?.trim() ||
        !item.nik?.trim() ||
        !item.jenisKelamin?.trim() ||
        !item.tempatLahir?.trim() ||
        !item.tanggalLahir ||
        !item.kualifikasiAkademik?.trim() ||
        !item.nomorHandphone?.trim() ||
        !item.email?.trim()
      ) {
        console.log(`[SKIP] Baris ${index + 2}: Field wajib kosong`);
        continue;
      }

      const tanggalLahir = new Date(item.tanggalLahir);
      if (isNaN(tanggalLahir.getTime())) {
        console.log(`[SKIP] Baris ${index + 2}: Tanggal Lahir invalid`);
        continue;
      }

      processedData.push({
        namaLengkap: item.namaLengkap.trim(),
        nik: item.nik.trim(),
        nuptk: item.nuptk?.trim() || null,
        pegid: item.pegid?.trim() || null,
        npk: item.npk?.trim() || null,
        jenisKelamin: item.jenisKelamin.trim(),
        tempatLahir: item.tempatLahir.trim(),
        tanggalLahir: tanggalLahir, // Date, bukan null
        umur: item.umur ? Number(item.umur) : null,
        alamat: item.alamat?.trim() || null,
        kualifikasiAkademik: item.kualifikasiAkademik.trim(),
        tahunLulus: item.tahunLulus ? Number(item.tahunLulus) : null,
        statusSertifikasi: item.statusSertifikasi?.trim() || null,
        tahunSertifikasi: item.tahunSertifikasi
          ? Number(item.tahunSertifikasi)
          : null,
        statusImpasing: item.statusImpasing?.trim() || null,
        nrg: item.nrg?.trim() || null,
        tmt: item.tmt?.trim() || null,
        noSkAwal: item.noSkAwal?.trim() || null,
        masaKerja: item.masaKerja?.trim() || null,
        tugasTambahan: item.tugasTambahan?.trim() || null,
        nomorHandphone: item.nomorHandphone.trim(),
        email: item.email.trim(),
        noRekening: item.noRekening?.trim() || null,
        namaIbuKandung: item.namaIbuKandung?.trim() || null,
        status: item.status?.trim() || "Aktif",
      });
    }

    if (processedData.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data valid setelah validasi" },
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
    });
  } catch (error: any) {
    console.error("Bulk import guru error:", error);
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
