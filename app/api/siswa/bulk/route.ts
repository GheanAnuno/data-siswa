import { NextResponse } from "next/server";

type ErrorResult = {
  error: true;
  row: number;
  data: any;
  message: string;
};

type SuccessResult = {
  error?: false;
  id: number;
  namaLengkap: string;
  [key: string]: any;
};

type SkippedResult = {
  skipped: true;
  row: number;
  data: any;
  reason: string;
};

type Result = SuccessResult | ErrorResult;

export async function POST(request: Request) {
  try {
    const { PrismaClient } = await import("@prisma/client");
    const prisma = new PrismaClient();

    const body = await request.json();
    const rawData = body.data || body;

    console.log("📥 Total rows received:", rawData.length);

    if (!Array.isArray(rawData)) {
      return NextResponse.json(
        {
          error: "Data harus berupa array",
          received: typeof rawData,
        },
        { status: 400 },
      );
    }

    if (rawData.length === 0) {
      return NextResponse.json(
        {
          error: "Data array kosong",
        },
        { status: 400 },
      );
    }

    const results: Result[] = [];
    const skippedDetails: SkippedResult[] = [];
    const errorDetails: ErrorResult[] = [];

    for (let i = 0; i < rawData.length; i++) {
      const row = rawData[i];

      // ✅ Validasi MINIMAL: hanya nama & tanggal lahir WAJIB
      if (!row.namaLengkap || !row.tanggalLahir) {
        const missingFields = [];
        if (!row.namaLengkap) missingFields.push("Nama Lengkap");
        if (!row.tanggalLahir) missingFields.push("Tanggal Lahir");

        skippedDetails.push({
          skipped: true,
          row: i + 2,
          data: row,
          reason: `Data tidak lengkap (${missingFields.join(", ")} kosong)`,
        });
        continue;
      }

      // ✅ Generate NISM dari inisial nama jika kosong
      if (!row.nism || String(row.nism).trim() === "") {
        const namaInitials = String(row.namaLengkap)
          .trim()
          .split(" ")
          .map((word) => word[0])
          .join("")
          .toUpperCase()
          .slice(0, 3);

        const randomNum = Math.floor(100000 + Math.random() * 900000);
        row.nism = `${namaInitials}${randomNum}`;
        console.log(`⚠️  Row ${i + 2}: NISM kosong, generated: ${row.nism}`);
      }

      // ✅ Generate NISN 10 digit jika kosong
      if (!row.nisn || String(row.nisn).trim() === "") {
        const randomNum = Math.floor(1000000000 + Math.random() * 9000000000);
        row.nisn = `${randomNum}`;
        console.log(`⚠️  Row ${i + 2}: NISN kosong, generated: ${row.nisn}`);
      }

      console.log(`📋 Processing row ${i + 2}: ${row.namaLengkap}`);

      try {
        // ✅ Validasi dan parse tanggal
        const tanggalLahir = new Date(row.tanggalLahir);

        if (isNaN(tanggalLahir.getTime())) {
          throw new Error(`Format tanggal tidak valid: ${row.tanggalLahir}`);
        }

        const siswa = await prisma.siswa.create({
          data: {
            namaLengkap: String(row.namaLengkap).trim(),
            nism: String(row.nism).trim(),
            nisn: String(row.nisn).trim(),
            nik: String(row.nik || "").trim(),
            tempatLahir: String(row.tempatLahir || "").trim(),
            tanggalLahir: tanggalLahir,
            tingkatRombel: String(row.tingkatRombel || "").trim(),
            umur: parseInt(row.umur) || 0,
            status: String(row.status || "Aktif").trim(),
            jenisKelamin: String(row.jenisKelamin || "").trim(),
            alamat: String(row.alamat || "").trim(),
            noTelepon: String(row.noTelepon || "").trim(),
            kebutuhanKhusus: String(row.kebutuhanKhusus || "").trim(),
            disabilitas: String(row.disabilitas || "").trim(),
            nomorKipPip: String(row.nomorKipPip || "").trim(),
            namaAyah: String(row.namaAyah || "").trim(),
            namaIbu: String(row.namaIbu || "").trim(),
            nomorKK: String(row.nomorKK || "").trim(),
          },
        });

        console.log(`✅ Row ${i + 2} created: ID ${siswa.id}`);
        results.push({
          error: false,
          ...siswa,
        } as SuccessResult);
      } catch (rowError: any) {
        console.error(`❌ Error on row ${i + 2}:`, rowError.message);

        let errorMessage = rowError.message;

        // ✅ Check jika duplicate NISM/NISN
        if (
          rowError.message.includes("Unique constraint") ||
          rowError.message.includes("unique") ||
          rowError.code === "P2002"
        ) {
          const field = rowError.meta?.target?.[0] || "NISM/NISN";
          errorMessage = `Data duplikat: ${field.toUpperCase()} sudah ada di database`;
          console.log(`⚠️  Row ${i + 2}: Duplicate ${field}, skipping`);
        }

        const errorDetail: ErrorResult = {
          error: true,
          row: i + 2,
          data: row,
          message: errorMessage,
        };

        results.push(errorDetail);
        errorDetails.push(errorDetail);
      }
    }

    await prisma.$disconnect();

    const successCount = results.filter(
      (r): r is SuccessResult => r.error !== true,
    ).length;
    const errorCount = errorDetails.length;
    const skippedCount = skippedDetails.length;

    console.log(
      `\n📊 Summary: ${successCount} success, ${errorCount} errors, ${skippedCount} skipped`,
    );

    if (skippedDetails.length > 0) {
      console.log("\n⏭️  Data yang di-skip:");
      skippedDetails.forEach((item) => {
        console.log(`  Row ${item.row}: ${item.reason}`);
      });
    }

    if (errorDetails.length > 0) {
      console.log("\n❌ Data yang error:");
      errorDetails.forEach((item) => {
        console.log(`  Row ${item.row}: ${item.message}`);
      });
    }

    return NextResponse.json({
      success: true,
      count: successCount,
      errors: errorCount,
      skipped: skippedCount,
      total: rawData.length,
      message: `Import completed: ${successCount} success, ${errorCount} errors, ${skippedCount} skipped`,
      skippedDetails: skippedDetails,
      errorDetails: errorDetails,
    });
  } catch (error: any) {
    console.error("❌ Fatal error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}
