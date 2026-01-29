"use client";

import { useState, useEffect } from "react";
import * as XLSX from "xlsx";

interface Siswa {
  id: number;
  namaLengkap: string;
  nism: string;
  nisn: string;
  nik: string;
  tempatLahir: string;
  tanggalLahir: string;
  tingkatRombel: string;
  umur: number;
  status: string;
  jenisKelamin: string;
  alamat: string;
  noTelepon: string;
  kebutuhanKhusus: string;
  disabilitas: string;
  nomorKipPip: string;
  namaAyah: string;
  namaIbu: string;
  nomorKK: string;
}

type SiswaForm = Omit<Siswa, "id">;

interface ImportResult {
  success: number;
  errors: number;
  skipped: number;
  errorDetails?: Array<{ row: number; data: any; error: string }>;
  skippedDetails?: Array<{ row: number; data: any; reason: string }>;
}

export default function DataSiswaPage() {
  const [data, setData] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<SiswaForm>({
    namaLengkap: "",
    nism: "",
    nisn: "",
    nik: "",
    tempatLahir: "",
    tanggalLahir: "",
    tingkatRombel: "",
    umur: 0,
    status: "Aktif",
    jenisKelamin: "",
    alamat: "",
    noTelepon: "",
    kebutuhanKhusus: "",
    disabilitas: "",
    nomorKipPip: "",
    namaAyah: "",
    namaIbu: "",
    nomorKK: "",
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [showImportResult, setShowImportResult] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/siswa", {
        cache: "no-store",
      });
      const result = await res.json();

      console.log("📊 Response API:", result);

      if (Array.isArray(result)) {
        setData(result);
      } else {
        console.error("❌ Response bukan array:", result);
        setData([]);
      }
    } catch (error) {
      console.error("❌ Error loading data:", error);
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
      nism: "",
      nisn: "",
      nik: "",
      tempatLahir: "",
      tanggalLahir: "",
      tingkatRombel: "",
      umur: 0,
      status: "Aktif",
      jenisKelamin: "",
      alamat: "",
      noTelepon: "",
      kebutuhanKhusus: "",
      disabilitas: "",
      nomorKipPip: "",
      namaAyah: "",
      namaIbu: "",
      nomorKK: "",
    });
  };

  const simpan = async () => {
    try {
      if (!form.namaLengkap || !form.nism || !form.nisn) {
        alert("❌ Nama, NISM, dan NISN wajib diisi!");
        return;
      }

      if (editId) {
        await fetch(`/api/siswa/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        alert("✅ Data berhasil diupdate!");
      } else {
        await fetch("/api/siswa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        alert("✅ Data berhasil ditambahkan!");
      }

      resetForm();
      setEditId(null);
      setShowForm(false);
      loadData();
    } catch (error) {
      console.error("❌ Error saving data:", error);
      alert("❌ Gagal menyimpan data!");
    }
  };

  const hapus = async (id: number) => {
    if (confirm("Yakin ingin menghapus data ini?")) {
      try {
        await fetch(`/api/siswa/${id}`, { method: "DELETE" });
        alert("✅ Data berhasil dihapus!");
        loadData();
      } catch (error) {
        console.error("❌ Error deleting data:", error);
        alert("❌ Gagal menghapus data!");
      }
    }
  };

  const clearAllData = async () => {
    if (
      confirm(
        "⚠️ PERHATIAN!\n\nYakin ingin menghapus SEMUA data siswa?\nTindakan ini tidak bisa dibatalkan!",
      )
    ) {
      try {
        const deletePromises = data.map((siswa) =>
          fetch(`/api/siswa/${siswa.id}`, { method: "DELETE" }),
        );

        await Promise.all(deletePromises);
        alert("✅ Semua data berhasil dihapus!");
        loadData();
      } catch (error) {
        console.error("❌ Error clearing data:", error);
        alert("❌ Gagal menghapus data!");
      }
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];

      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        range: 1,
        raw: false,
        defval: "",
      });

      console.log("📥 Total rows from Excel:", jsonData.length);

      const siswaData = jsonData.map((row: any) => ({
        namaLengkap: row["Nama Lengkap"] || "",
        nism: String(row["NISM"] || ""),
        nisn: String(row["NISN"] || ""),
        nik: String(row["NIK"] || ""),
        tempatLahir: row["Tempat Lahir"] || "",
        tanggalLahir: row["Tanggal Lahir"] || "",
        tingkatRombel: row["Tingkat - Rombel"] || "",
        umur: parseInt(row["Umur"] || "0"),
        status: row["Status"] || "Aktif",
        jenisKelamin: row["Jenis Kelamin"] || row["JK"] || "",
        alamat: row["Alamat"] || "",
        noTelepon: String(row["No Telepon"] || ""),
        kebutuhanKhusus: row["Kebutuhan Khusus"] || "",
        disabilitas: row["Disabilitas"] || "",
        nomorKipPip: String(row["Nomor KIP/PIP"] || ""),
        namaAyah: row["Nama Ayah Kandung"] || row["Nama Ayah"] || "",
        namaIbu: row["Nama Ibu Kandung"] || row["Nama Ibu"] || "",
        nomorKK: String(row["Nomor KK"] || ""),
      }));

      const response = await fetch("/api/siswa/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: siswaData }),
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

      if (response.ok && result.success) {
        setShowImportResult(true);
        loadData();
      } else {
        alert(
          `❌ Gagal import data!\n\nError: ${result.error || "Unknown error"}`,
        );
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
    const exportData = hasil.map((d, idx) => ({
      No: idx + 1,
      "Nama Lengkap": d.namaLengkap,
      NISM: d.nism,
      NISN: d.nisn,
      NIK: d.nik,
      "Tempat Lahir": d.tempatLahir,
      "Tanggal Lahir": d.tanggalLahir,
      "Tingkat - Rombel": d.tingkatRombel,
      Umur: d.umur,
      Status: d.status,
      "Jenis Kelamin": d.jenisKelamin,
      Alamat: d.alamat,
      "No Telepon": d.noTelepon || "",
      "Kebutuhan Khusus": d.kebutuhanKhusus || "",
      Disabilitas: d.disabilitas || "",
      "Nomor KIP/PIP": d.nomorKipPip || "",
      "Nama Ayah Kandung": d.namaAyah,
      "Nama Ibu Kandung": d.namaIbu,
      "Nomor KK": d.nomorKK,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Siswa");
    XLSX.writeFile(
      wb,
      `Data_Siswa_${new Date().toISOString().split("T")[0]}.xlsx`,
    );
  };

  const downloadTemplate = () => {
    const templateData = [
      {
        "Nama Lengkap": "Contoh Nama",
        NISM: "2024001",
        NISN: "0012345678",
        NIK: "3501010101010001",
        "Tempat Lahir": "Blitar",
        "Tanggal Lahir": "2010-01-15",
        "Tingkat - Rombel": "X-1",
        Umur: 14,
        Status: "Aktif",
        "Jenis Kelamin": "L",
        Alamat: "Jl. Contoh No. 123",
        "No Telepon": "081234567890",
        "Kebutuhan Khusus": "",
        Disabilitas: "",
        "Nomor KIP/PIP": "",
        "Nama Ayah Kandung": "Nama Ayah",
        "Nama Ibu Kandung": "Nama Ibu",
        "Nomor KK": "3501012345678901",
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Data Siswa");
    XLSX.writeFile(wb, "Template_Data_Siswa.xlsx");
  };

  const hasil = Array.isArray(data)
    ? data
        .filter(
          (d) =>
            d.namaLengkap?.toLowerCase().includes(search.toLowerCase()) ||
            d.nisn?.includes(search) ||
            d.nism?.includes(search),
        )
        .sort((a, b) => {
          const kelasCompare = a.tingkatRombel.localeCompare(b.tingkatRombel);
          if (kelasCompare === 0) {
            return a.namaLengkap.localeCompare(b.namaLengkap);
          }
          return kelasCompare;
        })
    : [];

  const handleEdit = (siswa: Siswa) => {
    setForm({
      namaLengkap: siswa.namaLengkap,
      nism: siswa.nism,
      nisn: siswa.nisn,
      nik: siswa.nik,
      tempatLahir: siswa.tempatLahir,
      tanggalLahir: siswa.tanggalLahir,
      tingkatRombel: siswa.tingkatRombel,
      umur: siswa.umur,
      status: siswa.status,
      jenisKelamin: siswa.jenisKelamin,
      alamat: siswa.alamat,
      noTelepon: siswa.noTelepon || "",
      kebutuhanKhusus: siswa.kebutuhanKhusus || "",
      disabilitas: siswa.disabilitas || "",
      nomorKipPip: siswa.nomorKipPip || "",
      namaAyah: siswa.namaAyah,
      namaIbu: siswa.namaIbu,
      nomorKK: siswa.nomorKK,
    });
    setEditId(siswa.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditId(null);
    resetForm();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header dengan Logo MI */}
      <div className="bg-gradient-to-r from-green-600 to-blue-700 rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Logo MI */}
            <div className="bg-white rounded-full p-3 shadow-md">
              <img
                src="/mimh 02.png"
                alt="Logo MI"
                className="w-16 h-16 object-contain"
                onError={(e) => {
                  // Fallback jika gambar tidak ditemukan
                  e.currentTarget.src =
                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='%232563EB'/%3E%3Ctext x='50' y='60' font-size='40' fill='white' text-anchor='middle' font-family='Arial' font-weight='bold'%3EMI%3C/text%3E%3C/svg%3E";
                }}
              />
            </div>
            {/* Informasi Sekolah */}
            <div className="text-white">
              <h1 className="text-3xl font-bold">Data Siswa</h1>
              <p className="text-blue-100 text-sm mt-1">
                Kelola data siswa Madrasah Ibtidaiyah
              </p>
            </div>
          </div>
          {/* Total Siswa */}
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-6 py-3 text-white">
            <p className="text-sm opacity-90 text-black">Total Siswa</p>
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

              {/* Detail Data yang Di-skip */}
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

              {/* Detail Data Error */}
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
            {showForm ? "Tutup Form" : "➕ Tambah Siswa"}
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

      {/* Search Bar */}
      <input
        className="border border-gray-300 p-3 w-full rounded-lg text-gray-800 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="🔍 Cari Nama / NISN / NISM..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Form Input */}
      {showForm && (
        <div className="border border-gray-300 rounded-lg p-6 bg-white shadow-md space-y-3">
          <h2 className="text-xl font-bold mb-4 text-gray-800">
            {editId ? "✏️ Edit Data Siswa" : "➕ Tambah Data Siswa"}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Nama Lengkap *"
              value={form.namaLengkap}
              onChange={(e) =>
                setForm({ ...form, namaLengkap: e.target.value })
              }
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="NISM *"
              value={form.nism}
              onChange={(e) => setForm({ ...form, nism: e.target.value })}
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="NISN *"
              value={form.nisn}
              onChange={(e) => setForm({ ...form, nisn: e.target.value })}
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="NIK *"
              value={form.nik}
              onChange={(e) => setForm({ ...form, nik: e.target.value })}
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Tempat Lahir *"
              value={form.tempatLahir}
              onChange={(e) =>
                setForm({ ...form, tempatLahir: e.target.value })
              }
            />
            <input
              type="date"
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Tanggal Lahir *"
              value={form.tanggalLahir}
              onChange={(e) =>
                setForm({ ...form, tanggalLahir: e.target.value })
              }
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Tingkat - Rombel (X-1) *"
              value={form.tingkatRombel}
              onChange={(e) =>
                setForm({ ...form, tingkatRombel: e.target.value })
              }
            />
            <input
              type="number"
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Umur *"
              value={form.umur || ""}
              onChange={(e) =>
                setForm({ ...form, umur: parseInt(e.target.value) || 0 })
              }
            />
            <select
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
            <select
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              value={form.jenisKelamin}
              onChange={(e) =>
                setForm({ ...form, jenisKelamin: e.target.value })
              }
            >
              <option value="">Pilih Jenis Kelamin *</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="No Telepon"
              value={form.noTelepon}
              onChange={(e) => setForm({ ...form, noTelepon: e.target.value })}
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Kebutuhan Khusus"
              value={form.kebutuhanKhusus}
              onChange={(e) =>
                setForm({ ...form, kebutuhanKhusus: e.target.value })
              }
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Disabilitas"
              value={form.disabilitas}
              onChange={(e) =>
                setForm({ ...form, disabilitas: e.target.value })
              }
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Nomor KIP/PIP"
              value={form.nomorKipPip}
              onChange={(e) =>
                setForm({ ...form, nomorKipPip: e.target.value })
              }
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Nama Ayah Kandung *"
              value={form.namaAyah}
              onChange={(e) => setForm({ ...form, namaAyah: e.target.value })}
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Nama Ibu Kandung *"
              value={form.namaIbu}
              onChange={(e) => setForm({ ...form, namaIbu: e.target.value })}
            />
            <input
              className="border border-gray-300 p-2 rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
              placeholder="Nomor KK *"
              value={form.nomorKK}
              onChange={(e) => setForm({ ...form, nomorKK: e.target.value })}
            />
          </div>
          <textarea
            className="border border-gray-300 p-2 w-full rounded text-gray-800 focus:ring-2 focus:ring-blue-500"
            placeholder="Alamat Lengkap *"
            value={form.alamat}
            onChange={(e) => setForm({ ...form, alamat: e.target.value })}
            rows={3}
          />
          <div className="flex gap-2">
            <button
              onClick={simpan}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              {editId ? "💾 Update" : "💾 Simpan"}
            </button>
            <button
              onClick={handleCancel}
              className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
            >
              ❌ Batal
            </button>
          </div>
        </div>
      )}

      {/* Tabel Data */}
      <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
        <p className="text-sm text-gray-600 mb-2">
          📊 Menampilkan {hasil.length} dari {data.length} siswa (Urut A-Z per
          Kelas)
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-green-600 text-white">
              <tr>
                <th className="border border-gray-300 p-2">No</th>
                <th className="border border-gray-300 p-2">Nama Lengkap</th>
                <th className="border border-gray-300 p-2">NISN</th>
                <th className="border border-gray-300 p-2">Kelas</th>
                <th className="border border-gray-300 p-2">JK</th>
                <th className="border border-gray-300 p-2">Status</th>
                <th className="border border-gray-300 p-2">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {hasil.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="border border-gray-300 p-4 text-center text-gray-500"
                  >
                    📭 Tidak ada data siswa
                  </td>
                </tr>
              ) : (
                hasil.map((d, idx) => (
                  <tr key={d.id} className="hover:bg-gray-50">
                    <td className="border border-gray-300 p-2 text-center text-gray-800">
                      {idx + 1}
                    </td>
                    <td className="border border-gray-300 p-2 text-gray-800">
                      {d.namaLengkap}
                    </td>
                    <td className="border border-gray-300 p-2 text-gray-800">
                      {d.nisn}
                    </td>
                    <td className="border border-gray-300 p-2 text-gray-800">
                      {d.tingkatRombel}
                    </td>
                    <td className="border border-gray-300 p-2 text-center text-gray-800">
                      {d.jenisKelamin}
                    </td>
                    <td className="border border-gray-300 p-2 text-gray-800">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          d.status === "Aktif"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="border border-gray-300 p-2 text-center space-x-1">
                      <button
                        onClick={() => handleEdit(d)}
                        className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => hapus(d.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
                      >
                        🗑️ Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
