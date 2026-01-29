import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const siswa = await prisma.siswa.findMany({
      orderBy: { id: 'desc' }
    });

    console.log('✅ GET /api/siswa - Mengirim', siswa.length, 'records');
    
    return NextResponse.json(siswa);
    
  } catch (error: any) {
    console.error('❌ Error GET /api/siswa:', error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const siswa = await prisma.siswa.create({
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
        noTelepon: body.noTelepon || '',
        kebutuhanKhusus: body.kebutuhanKhusus || '',
        disabilitas: body.disabilitas || '',
        nomorKipPip: body.nomorKipPip || '',
        namaAyah: body.namaAyah,
        namaIbu: body.namaIbu,
        nomorKK: body.nomorKK,
      }
    });
    
    console.log('✅ POST /api/siswa - Created ID:', siswa.id);
    
    return NextResponse.json(siswa);
  } catch (error: any) {
    console.error('❌ Error POST /api/siswa:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}