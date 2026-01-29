import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =======================
   GET /api/guru
======================= */
export async function GET() {
  try {
    const guru = await prisma.guru.findMany({
      orderBy: { id: "desc" },
    });

    console.log("✅ GET /api/guru - Mengirim", guru.length, "records");

    return NextResponse.json(guru);
  } catch (error: any) {
    console.error("❌ Error GET /api/guru:", error);
    return NextResponse.json([], { status: 500 });
  }
}

/* =======================
   POST /api/guru
======================= */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const guru = await prisma.guru.create({
      data: {
        namaLengkap: body.namaLengkap,
        nik: body.nik,
        nuptk: body.nuptk || null,
        pegid: body.pegid || null,
        npk: body.npk || null,
        jenisKelamin: body.jenisKelamin,
        tempatLahir: body.tempatLahir,
        tanggalLahir: new Date(body.tanggalLahir),
        umur: body.umur ? parseInt(body.umur) : null,
        alamat: body.alamat || null,
        kualifikasiAkademik: body.kualifikasiAkademik,
        tahunLulus: body.tahunLulus ? parseInt(body.tahunLulus) : null,
        statusSertifikasi: body.statusSertifikasi || null,
        tahunSertifikasi: body.tahunSertifikasi
          ? parseInt(body.tahunSertifikasi)
          : null,
        statusImpasing: body.statusImpasing || null,
        nrg: body.nrg || null,
        tmt: body.tmt || null,
        noSkAwal: body.noSkAwal || null,
        masaKerja: body.masaKerja || null,
        tugasTambahan: body.tugasTambahan || null,
        nomorHandphone: body.nomorHandphone,
        email: body.email,
        noRekening: body.noRekening || null,
        namaIbuKandung: body.namaIbuKandung || null,
        status: body.status || "Aktif",
      },
    });

    console.log("✅ POST /api/guru - Created ID:", guru.id);

    return NextResponse.json(guru);
  } catch (error: any) {
    console.error("❌ Error POST /api/guru:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
