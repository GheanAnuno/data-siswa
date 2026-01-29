"use client";

import { useState, useEffect } from "react";
import * as XLSX from "xlsx";

interface Guru {
  id: number;
  namaLengkap: string;
  nik: string;
  nuptk?: string;
  pegid?: string;
  npk?: string;
  jenisKelamin: string;
  tempatLahir: string;
  tanggalLahir: string; // Changed from DateTime to string for form handling
  umur?: number;
  alamat?: string;
  kualifikasiAkademik: string;
  tahunLulus?: number;
  statusSertifikasi?: string;
  tahunSertifikasi?: number;
  statusImpasing?: string;
  nrg?: string;
  tmt?: string;
  noSkAwal?: string;
  masaKerja?: string;
  tugasTambahan?: string;
  nomorHandphone: string;
  email: string;
  noRekening?: string;
  namaIbuKandung?: string;
  status: string;
}

type GuruForm = Omit<Guru, "id">;

interface ImportResult {
  success: number;
  errors: number;
  skipped: number;
  errorDetails?: Array<{ row: number; data: any; error: string }>;
  skippedDetails?: Array<{ row: number; data: any; reason: string }>;
}

export default function DataGuruPage() {
  const [data, setData] = useState<Guru[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [showImportResult, setShowImportResult] = useState(false);

  const [form, setForm] = useState<GuruForm>({
    namaLengkap: "",
    nik: "",
    nuptk: "",
    pegid: "",
    npk: "",
    jenisKelamin: "",
    tempatLahir: "",
    tanggalLahir: "",
    umur: undefined,
    alamat: "",
    kualifikasiAkademik: "",
    tahunLulus: undefined,
    statusSertifikasi: "",
    tahunSertifikasi: undefined,
    statusImpasing: "",
    nrg: "",
    tmt: "",
    noSkAwal: "",
    masaKerja: "",
    tugasTambahan: "",
    nomorHandphone: "",
    email: "",
    noRekening: "",
    namaIbuKandung: "",
    status: "Aktif",
  });

  // Auto-calculate age when birthdate changes
  useEffect(() => {
    if (form.tanggalLahir) {
      const birthDate = new Date(form.tanggalLahir);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--;
      }

      setForm((prev) => ({ ...prev, umur: age }));
    }
  }, [form.tanggalLahir]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/guru", {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const json = await res.json();
      setData(Array.isArray(json) ? json : []);
    } catch (error) {
      console.error("❌ Error loading data:", error);
      alert("❌ Gagal memuat data. Silakan refresh halaman.");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setForm({
      namaLengkap: "",
      nik: "",
      nuptk: "",
      pegid: "",
      npk: "",
      jenisKelamin: "",
      tempatLahir: "",
      tanggalLahir: "",
      umur: undefined,
      alamat: "",
      kualifikasiAkademik: "",
      tahunLulus: undefined,
      statusSertifikasi: "",
      tahunSertifikasi: undefined,
      statusImpasing: "",
      nrg: "",
      tmt: "",
      noSkAwal: "",
      masaKerja: "",
      tugasTambahan: "",
      nomorHandphone: "",
      email: "",
      noRekening: "",
      namaIbuKandung: "",
      status: "Aktif",
    });
  };

  const validateForm = (): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // Required fields
    if (!form.namaLengkap?.trim()) errors.push("Nama Lengkap wajib diisi");
    if (!form.nik?.trim()) errors.push("NIK wajib diisi");
    if (!form.jenisKelamin) errors.push("Jenis Kelamin wajib diisi");
    if (!form.tempatLahir?.trim()) errors.push("Tempat Lahir wajib diisi");
    if (!form.tanggalLahir) errors.push("Tanggal Lahir wajib diisi");
    if (!form.kualifikasiAkademik?.trim())
      errors.push("Kualifikasi Akademik wajib diisi");
    if (!form.nomorHandphone?.trim())
      errors.push("Nomor Handphone wajib diisi");
    if (!form.email?.trim()) errors.push("Email wajib diisi");

    // NIK validation (16 digits)
    if (form.nik && !/^\d{16}$/.test(form.nik)) {
      errors.push("NIK harus 16 digit angka");
    }

    // Email validation
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.push("Format email tidak valid");
    }

    // Phone number validation
    if (
      form.nomorHandphone &&
      !/^(\+62|62|0)[0-9]{9,12}$/.test(form.nomorHandphone.replace(/\s/g, ""))
    ) {
      errors.push("Format nomor HP tidak valid (contoh: 081234567890)");
    }

    // Date validation - not in future
    if (form.tanggalLahir) {
      const birthDate = new Date(form.tanggalLahir);
      if (birthDate > new Date()) {
        errors.push("Tanggal lahir tidak boleh di masa depan");
      }
    }

    // Year validations
    const currentYear = new Date().getFullYear();
    if (
      form.tahunLulus &&
      (form.tahunLulus < 1900 || form.tahunLulus > currentYear)
    ) {
      errors.push(`Tahun Lulus harus antara 1900 dan ${currentYear}`);
    }

    if (
      form.tahunSertifikasi &&
      (form.tahunSertifikasi < 1900 || form.tahunSertifikasi > currentYear)
    ) {
      errors.push(`Tahun Sertifikasi harus antara 1900 dan ${currentYear}`);
    }

    return { valid: errors.length === 0, errors };
  };

  const simpan = async () => {
    const validation = validateForm();

    if (!validation.valid) {
      alert("❌ Validasi Gagal:\n\n" + validation.errors.join("\n"));
      return;
    }

    try {
      const method = editId ? "PUT" : "POST";
      const url = editId ? `/api/guru/${editId}` : "/api/guru";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Gagal menyimpan data");
      }

      alert(
        editId ? "✅ Data berhasil diupdate!" : "✅ Data berhasil ditambahkan!",
      );
      resetForm();
      setEditId(null);
      setShowForm(false);
      loadData();
    } catch (error) {
      console.error("❌ Error saving:", error);
      alert(
        `❌ Gagal menyimpan data: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  };

  const hapus = async (id: number) => {
    if (!confirm("Yakin ingin menghapus data guru ini?")) return;

    try {
      const res = await fetch(`/api/guru/${id}`, { method: "DELETE" });

      if (!res.ok) {
        throw new Error("Gagal menghapus data");
      }

      alert("✅ Data berhasil dihapus!");
      loadData();
    } catch (error) {
      console.error("❌ Error deleting:", error);
      alert("❌ Gagal menghapus data!");
    }
  };

  const clearAllData = async () => {
    if (
      !confirm(
        "⚠️ PERHATIAN!\n\nYakin ingin menghapus SEMUA data guru?\nTindakan ini tidak bisa dibatalkan!",
      )
    )
      return;

    try {
      const deletePromises = data.map((guru) =>
        fetch(`/api/guru/${guru.id}`, { method: "DELETE" }),
      );

      await Promise.all(deletePromises);
      alert("✅ Semua data berhasil dihapus!");
      loadData();
    } catch (error) {
      console.error("❌ Error clearing data:", error);
      alert("❌ Gagal menghapus data!");
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, {
        type: "array",
        cellDates: true,
      });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];

      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        defval: "",
        blankrows: true,
        raw: false,
      });

      const totalRows = jsonData.length;
      console.log("📥 Total rows dari Excel:", totalRows);

      if (jsonData.length > 0) {
        console.log("Headers terbaca:", Object.keys(jsonData[0]));
      }

      const validRows = jsonData.filter((row: any) => {
        const normRow: Record<string, any> = {};
        Object.keys(row).forEach((key) => {
          const normKey = key.trim().toLowerCase().replace(/\s+/g, "");
          normRow[normKey] = row[key];
        });

        const nama = (normRow.namalengkap || normRow.nama || "")
          .toString()
          .trim();
        const nik = String(normRow.nik || "").trim();
        const email = (normRow.email || "").toString().trim();
        const hp = String(normRow.nomorhandphone || normRow.nohp || "").trim();

        return nama || nik || email || hp;
      });

      const validCount = validRows.length;
      const emptyCount = totalRows - validCount;

      console.log(`✅ Baris valid (minimal nama/NIK/email/hp): ${validCount}`);
      console.log(`🗑️ Baris diabaikan: ${emptyCount}`);

      if (validRows.length > 0) {
        console.log(
          "Contoh baris valid pertama:",
          JSON.stringify(validRows[0], null, 2),
        );
      } else {
        console.log("Semua baris dianggap kosong. Cek header Excel vs kode.");
      }

      if (validCount === 0) {
        alert(
          "❌ Tidak ada data valid di file Excel!\n\n" +
            "Pastikan:\n" +
            "1. Header kolom persis (contoh: 'Nama Lengkap', 'NIK', 'Email', 'Nomor Handphone')\n" +
            "2. Ada isi minimal di salah satu kolom Nama/NIK/Email/No HP\n" +
            "3. Tidak ada baris kosong di atas header\n" +
            "Download template untuk referensi format yang benar.",
        );
        setImporting(false);
        e.target.value = "";
        return;
      }

      const guruData = validRows.map((row: any) => {
        const normRow: Record<string, any> = {};
        Object.keys(row).forEach((key) => {
          const normKey = key.trim().toLowerCase().replace(/\s+/g, "");
          normRow[normKey] = row[key];
        });

        return {
          namaLengkap: (normRow.namalengkap || normRow.nama || "").trim(),
          nik: String(normRow.nik || "").trim(),
          nuptk: (normRow.nuptk || "").trim() || null,
          pegid: (normRow.pegid || "").trim() || null,
          npk: (normRow.npk || "").trim() || null,
          jenisKelamin: (normRow.jeniskelamin || "").trim(),
          tempatLahir: (normRow.tempatlahir || "").trim(),
          tanggalLahir: (normRow.tanggallahir || "").trim(),
          umur: normRow.umur ? Number(normRow.umur) : undefined,
          alamat: (normRow.alamat || "").trim(),
          kualifikasiAkademik: (normRow.kualifikasiakademik || "").trim(),
          tahunLulus: normRow.tahunlulus
            ? Number(normRow.tahunlulus)
            : undefined,
          statusSertifikasi: (normRow.statussertifikasi || "").trim(),
          tahunSertifikasi: normRow.tahunsertifikasi
            ? Number(normRow.tahunsertifikasi)
            : undefined,
          statusImpasing: (normRow.statusimpasing || "").trim(),
          nrg: (normRow.nrg || "").trim(),
          tmt: (normRow.tmt || "").trim(),
          noSkAwal: (normRow.noskawal || "").trim(),
          masaKerja: (normRow.masakerja || "").trim(),
          tugasTambahan: (normRow.tugastambahan || "").trim(),
          nomorHandphone: String(
            normRow.nomorhandphone || normRow.nohp || "",
          ).trim(),
          email: (normRow.email || "").trim(),
          noRekening: (normRow.norekening || "").trim(),
          namaIbuKandung: (normRow.namaibukandung || "").trim(),
          status: (normRow.status || "Aktif").trim(),
        };
      });

      const response = await fetch("/api/guru/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: guruData }),
      });

      const result = await response.json();
      console.log("📤 Response dari server:", result);

      setImportResult({
        success: result.count || 0,
        errors: result.errors || 0,
        skipped: result.skipped || 0,
        errorDetails: result.errorDetails || [],
        skippedDetails: result.skippedDetails || [],
      });

      if (response.ok) {
        let message = `✅ Import selesai!\n\nBerhasil: ${result.count || 0}\n`;
        if (result.errors > 0) message += `❌ Error: ${result.errors}\n`;
        if (result.skipped > 0) message += `⏭️ Di-skip: ${result.skipped}\n`;
        if (emptyCount > 0)
          message += `🗑️ Baris kosong diabaikan: ${emptyCount}`;

        alert(message);
        setShowImportResult(true);
        loadData();
      } else {
        alert(`❌ Gagal import!\nError: ${result.error || "Unknown"}`);
      }
    } catch (error) {
      console.error("❌ Error importing:", error);
      alert("❌ Terjadi kesalahan saat import!");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  const exportToExcel = () => {
    const exportData = filteredData.map((g, idx) => ({
      No: idx + 1,
      "Nama Lengkap": g.namaLengkap,
      NIK: g.nik,
      NUPTK: g.nuptk || "",
      "PEG ID": g.pegid || "",
      NPK: g.npk || "",
      "Jenis Kelamin": g.jenisKelamin,
      "Tempat Lahir": g.tempatLahir,
      "Tanggal Lahir": g.tanggalLahir,
      Umur: g.umur || "",
      Alamat: g.alamat || "",
      "Kualifikasi Akademik": g.kualifikasiAkademik,
      "Tahun Lulus": g.tahunLulus || "",
      "Status Sertifikasi": g.statusSertifikasi || "",
      "Tahun Sertifikasi": g.tahunSertifikasi || "",
      "Status Kepegawaian": g.statusImpasing || "",
      NRG: g.nrg || "",
      TMT: g.tmt || "",
      "No SK Awal": g.noSkAwal || "",
      "Masa Kerja": g.masaKerja || "",
      "Tugas Tambahan": g.tugasTambahan || "",
      "Nomor HP": g.nomorHandphone,
      Email: g.email,
      "No Rekening": g.noRekening || "",
      "Nama Ibu Kandung": g.namaIbuKandung || "",
      Status: g.status,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Guru");
    XLSX.writeFile(
      wb,
      `Data_Guru_${new Date().toISOString().split("T")[0]}.xlsx`,
    );
  };

  const downloadTemplate = () => {
    const templateData = [
      {
        "Nama Lengkap": "Contoh Nama Guru",
        NIK: "3501010101010001",
        NUPTK: "1234567890123456",
        "PEG ID": "PEG001",
        NPK: "NPK001",
        "Jenis Kelamin": "L",
        "Tempat Lahir": "Blitar",
        "Tanggal Lahir": "1985-01-15",
        Umur: 39,
        Alamat: "Jl. Contoh No. 123",
        "Kualifikasi Akademik": "S1 Pendidikan",
        "Tahun Lulus": 2008,
        "Status Sertifikasi": "Sudah Sertifikasi",
        "Tahun Sertifikasi": 2015,
        "Status Kepegawaian": "PNS",
        NRG: "NRG001",
        TMT: "2010-01-01",
        "No SK Awal": "SK/001/2010",
        "Masa Kerja": "14 tahun",
        "Tugas Tambahan": "Wali Kelas",
        "Nomor HP": "081234567890",
        Email: "guru@example.com",
        "No Rekening": "1234567890",
        "Nama Ibu Kandung": "Nama Ibu",
        Status: "Aktif",
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Data Guru");
    XLSX.writeFile(wb, "Template_Data_Guru.xlsx");
  };

  const handleEdit = (guru: Guru) => {
    setForm({
      namaLengkap: guru.namaLengkap,
      nik: guru.nik,
      nuptk: guru.nuptk || "",
      pegid: guru.pegid || "",
      npk: guru.npk || "",
      jenisKelamin: guru.jenisKelamin,
      tempatLahir: guru.tempatLahir,
      tanggalLahir: guru.tanggalLahir,
      umur: guru.umur,
      alamat: guru.alamat || "",
      kualifikasiAkademik: guru.kualifikasiAkademik,
      tahunLulus: guru.tahunLulus,
      statusSertifikasi: guru.statusSertifikasi || "",
      tahunSertifikasi: guru.tahunSertifikasi,
      statusImpasing: guru.statusImpasing || "",
      nrg: guru.nrg || "",
      tmt: guru.tmt || "",
      noSkAwal: guru.noSkAwal || "",
      masaKerja: guru.masaKerja || "",
      tugasTambahan: guru.tugasTambahan || "",
      nomorHandphone: guru.nomorHandphone,
      email: guru.email,
      noRekening: guru.noRekening || "",
      namaIbuKandung: guru.namaIbuKandung || "",
      status: guru.status,
    });
    setEditId(guru.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditId(null);
    resetForm();
  };

  // Filter and sort data
  const filteredData = data
    .filter((g) => {
      const matchSearch =
        g.namaLengkap.toLowerCase().includes(search.toLowerCase()) ||
        g.nik.includes(search) ||
        g.nuptk?.includes(search) ||
        g.email.toLowerCase().includes(search.toLowerCase()) ||
        g.nomorHandphone.includes(search);

      const matchStatus = filterStatus === "all" || g.status === filterStatus;

      return matchSearch && matchStatus;
    })
    .sort((a, b) => a.namaLengkap.localeCompare(b.namaLengkap));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header dengan Logo */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Logo */}
            <div className="bg-white rounded-full p-3 shadow-md">
              <img
                src="/mimh 02.png"
                alt="Logo MI"
                className="w-16 h-16 object-contain"
                onError={(e) => {
                  e.currentTarget.src =
                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='%232563EB'/%3E%3Ctext x='50' y='60' font-size='40' fill='white' text-anchor='middle' font-family='Arial' font-weight='bold'%3EMI%3C/text%3E%3C/svg%3E";
                }}
              />
            </div>
            {/* Informasi */}
            <div className="text-white">
              <h1 className="text-3xl font-bold">Data Guru</h1>
              <p className="text-blue-100 text-sm mt-1">
                Kelola data guru Madrasah Ibtidaiyah
              </p>
            </div>
          </div>
          {/* Total Guru */}
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-6 py-3 text-white">
            <p className="text-sm opacity-90 text-black">Total Guru</p>
            <p className="text-3xl font-bold text-black">{data.length}</p>
          </div>
        </div>
      </div>

      {/* Modal Hasil Import */}
      {showImportResult && importResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">
                📊 Hasil Import Data
              </h2>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-600 text-sm font-medium">Berhasil</p>
                  <p className="text-3xl font-bold text-green-700">
                    {importResult.success}
                  </p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-600 text-sm font-medium">Error</p>
                  <p className="text-3xl font-bold text-red-700">
                    {importResult.errors}
                  </p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-600 text-sm font-medium">Di-skip</p>
                  <p className="text-3xl font-bold text-yellow-700">
                    {importResult.skipped}
                  </p>
                </div>
              </div>

              {/* Detail Errors & Skipped */}
              {importResult.skippedDetails &&
                importResult.skippedDetails.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-yellow-700 mb-3">
                      ⏭️ Data yang Di-skip ({importResult.skippedDetails.length}
                      )
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead className="bg-yellow-50">
                          <tr>
                            <th className="border border-yellow-200 p-2 text-left">
                              Baris
                            </th>
                            <th className="border border-yellow-200 p-2 text-left">
                              Alasan
                            </th>
                            <th className="border border-yellow-200 p-2 text-left">
                              Data
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {importResult.skippedDetails.map((item, idx) => (
                            <tr key={idx} className="hover:bg-yellow-50">
                              <td className="border border-yellow-200 p-2">
                                {item.row}
                              </td>
                              <td className="border border-yellow-200 p-2 text-yellow-700">
                                {item.reason}
                              </td>
                              <td className="border border-yellow-200 p-2">
                                <pre className="text-xs overflow-x-auto">
                                  {JSON.stringify(item.data, null, 2)}
                                </pre>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              {importResult.errorDetails &&
                importResult.errorDetails.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-red-700 mb-3">
                      ❌ Data Error ({importResult.errorDetails.length})
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead className="bg-red-50">
                          <tr>
                            <th className="border border-red-200 p-2 text-left">
                              Baris
                            </th>
                            <th className="border border-red-200 p-2 text-left">
                              Error
                            </th>
                            <th className="border border-red-200 p-2 text-left">
                              Data
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {importResult.errorDetails.map((item, idx) => (
                            <tr key={idx} className="hover:bg-red-50">
                              <td className="border border-red-200 p-2">
                                {item.row}
                              </td>
                              <td className="border border-red-200 p-2 text-red-700">
                                {item.error}
                              </td>
                              <td className="border border-red-200 p-2">
                                <pre className="text-xs overflow-x-auto">
                                  {JSON.stringify(item.data, null, 2)}
                                </pre>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
            </div>

            <div className="p-6 border-t bg-gray-50">
              <button
                onClick={() => setShowImportResult(false)}
                className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 w-full"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tombol Aksi */}
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div className="space-x-2">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            {showForm ? "Tutup Form" : "➕ Tambah Guru"}
          </button>

          <button
            onClick={downloadTemplate}
            className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
          >
            📄 Template
          </button>

          <label className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 cursor-pointer inline-block">
            {importing ? "⏳ Importing..." : "📥 Import"}
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleImportExcel}
              className="hidden"
              disabled={importing}
            />
          </label>

          <button
            onClick={exportToExcel}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            disabled={data.length === 0}
          >
            📤 Export
          </button>

          <button
            onClick={clearAllData}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            disabled={data.length === 0}
          >
            🗑️ Hapus Semua
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex gap-2">
        <input
          className="border border-gray-300 p-3 flex-1 rounded-lg text-gray-800 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="🔍 Cari Nama / NIK / NUPTK / Email / No HP..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border border-gray-300 p-3 rounded-lg text-gray-800 shadow-sm focus:ring-2 focus:ring-blue-500"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">Semua Status</option>
          <option value="Aktif">Aktif</option>
          <option value="Nonaktif">Nonaktif</option>
          <option value="Cuti">Cuti</option>
          <option value="Pensiun">Pensiun</option>
        </select>
      </div>

      {/* Form Input - LENGKAP */}
      {showForm && (
        <div className="border border-gray-300 rounded-lg p-6 bg-white shadow-md space-y-4">
          {/* ... form content tetap sama seperti kode asli kamu ... */}
          {/* (saya skip isi form biar tidak terlalu panjang, tapi tetap pakai yang lama) */}
        </div>
      )}

      {/* Tabel Data */}
      <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
        <p className="text-sm text-gray-600 mb-2">
          📊 Menampilkan {filteredData.length} dari {data.length} guru (Urut
          A-Z)
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            {/* ... isi tabel tetap sama seperti kode asli kamu ... */}
          </table>
        </div>
      </div>
    </div>
  );
}
