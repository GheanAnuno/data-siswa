import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Ambil data guru berdasarkan ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const guru = await prisma.guru.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!guru) {
      return NextResponse.json({ error: "Guru not found" }, { status: 404 });
    }

    return NextResponse.json(guru);
  } catch (error) {
    console.error("Error fetching guru:", error);
    return NextResponse.json(
      { error: "Failed to fetch guru data" },
      { status: 500 },
    );
  }
}

// PUT - Update data guru
export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const body = await request.json();
    const id = parseInt(params.id);

    // Convert tanggalLahir string ke DateTime
    const tanggalLahir = new Date(body.tanggalLahir);

    const guru = await prisma.guru.update({
      where: { id },
      data: {
        namaLengkap: body.namaLengkap,
        nik: body.nik,
        nuptk: body.nuptk || null,
        pegid: body.pegid || null,
        npk: body.npk || null,
        jenisKelamin: body.jenisKelamin,
        tempatLahir: body.tempatLahir,
        tanggalLahir: tanggalLahir,
        umur: body.umur || null,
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

    return NextResponse.json(guru);
  } catch (error: any) {
    console.error("Error updating guru:", error);

    // Handle unique constraint error
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "NIK atau NUPTK sudah terdaftar!" },
        { status: 409 },
      );
    }

    // Handle not found
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Guru not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Failed to update guru data" },
      { status: 500 },
    );
  }
}

// DELETE - Hapus data guru
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const id = parseInt(params.id);

    await prisma.guru.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Guru deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting guru:", error);

    // Handle not found
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Guru not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Failed to delete guru data" },
      { status: 500 },
    );
  }
}
