/*
  Warnings:

  - You are about to drop the `Siswa` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "Siswa";

-- CreateTable
CREATE TABLE "siswa" (
    "id" SERIAL NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "nism" TEXT NOT NULL,
    "nisn" TEXT NOT NULL,
    "nik" TEXT NOT NULL,
    "tempatLahir" TEXT NOT NULL,
    "tanggalLahir" TIMESTAMP(3) NOT NULL,
    "tingkatRombel" TEXT NOT NULL,
    "umur" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "jenisKelamin" TEXT NOT NULL,
    "alamat" TEXT NOT NULL,
    "noTelepon" TEXT NOT NULL,
    "kebutuhanKhusus" TEXT NOT NULL,
    "disabilitas" TEXT NOT NULL,
    "nomorKipPip" TEXT NOT NULL,
    "namaAyah" TEXT NOT NULL,
    "namaIbu" TEXT NOT NULL,
    "nomorKK" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "guru" (
    "id" SERIAL NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "nik" TEXT NOT NULL,
    "nuptk" TEXT,
    "pegid" TEXT,
    "npk" TEXT,
    "jenisKelamin" TEXT NOT NULL,
    "tempatLahir" TEXT NOT NULL,
    "tanggalLahir" TIMESTAMP(3) NOT NULL,
    "umur" INTEGER,
    "alamat" TEXT,
    "kualifikasiAkademik" TEXT NOT NULL,
    "tahunLulus" INTEGER,
    "statusSertifikasi" TEXT,
    "tahunSertifikasi" INTEGER,
    "statusImpasing" TEXT,
    "nrg" TEXT,
    "tmt" TEXT,
    "noSkAwal" TEXT,
    "masaKerja" TEXT,
    "tugasTambahan" TEXT,
    "nomorHandphone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "noRekening" TEXT,
    "namaIbuKandung" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Aktif',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "guru_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "siswa_nism_key" ON "siswa"("nism");

-- CreateIndex
CREATE UNIQUE INDEX "siswa_nisn_key" ON "siswa"("nisn");

-- CreateIndex
CREATE UNIQUE INDEX "guru_nik_key" ON "guru"("nik");

-- CreateIndex
CREATE UNIQUE INDEX "guru_nuptk_key" ON "guru"("nuptk");
