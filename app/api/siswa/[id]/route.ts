import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }, // ✅ Ubah jadi Promise
) {
  try {
    const { id } = await params; // ✅ Await params dulu

    const siswa = await prisma.siswa.findUnique({
      where: { id: parseInt(id) },
    });

    if (!siswa) {
      return NextResponse.json(
        { error: "Siswa tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json(siswa);
  } catch (error: any) {
    console.error("❌ Error GET siswa:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }, // ✅ Ubah jadi Promise
) {
  try {
    const { id } = await params; // ✅ Await params dulu
    const body = await request.json();

    const siswa = await prisma.siswa.update({
      where: { id: parseInt(id) },
      data: {
        namaLengkap: body.namaLengkap,
        nism: body.nism,
        nisn: body.nisn,
        nik: body.nik,
        tempatLahir: body.tempatLahir,
        tanggalLahir: new Date(body.tanggalLahir),
        tingkatRombel: body.tingkatRombel,
        umur: parseInt(body.umur),
        status: body.status,
        jenisKelamin: body.jenisKelamin,
        alamat: body.alamat,
        noTelepon: body.noTelepon || "",
        kebutuhanKhusus: body.kebutuhanKhusus || "",
        disabilitas: body.disabilitas || "",
        nomorKipPip: body.nomorKipPip || "",
        namaAyah: body.namaAyah,
        namaIbu: body.namaIbu,
        nomorKK: body.nomorKK,
      },
    });

    console.log("✅ PUT /api/siswa - Updated ID:", siswa.id);

    return NextResponse.json(siswa);
  } catch (error: any) {
    console.error("❌ Error PUT siswa:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }, // ✅ Ubah jadi Promise
) {
  try {
    const { id } = await params; // ✅ Await params dulu

    await prisma.siswa.delete({
      where: { id: parseInt(id) },
    });

    console.log("✅ DELETE /api/siswa - Deleted ID:", id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("❌ Error DELETE siswa:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
