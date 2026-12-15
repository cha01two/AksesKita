import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import type { ScrollViewInstance, TextStyle, ViewStyle } from "react-native";
import { supabase } from "../../lib/supabase";

type Gedung = {
  id: number;
  nama_gedung: string;
  lokasi_zona: string;
  fasilitas: string;
  status: string;
  keterangan: string;
};

type Laporan = {
  id: number;
  kode_laporan: string;
  nama_gedung: string;
  jenis_fasilitas: string;
  kondisi: string;
  deskripsi: string;
  status_verifikasi: string;
};

const FILTER_GEDUNG = [
  "Semua",
  "Ramah Penuh",
  "Akses Sebagian",
  "Ada Perbaikan",
];

const FILTER_LAPORAN = ["Semua", "Menunggu", "Ditinjau", "Selesai"];

const OPSI_STATUS_GEDUNG = [
  "Ramah Penuh",
  "Akses Sebagian",
  "Ada Perbaikan",
];

const OPSI_STATUS_LAPORAN = ["Menunggu", "Ditinjau", "Selesai"];

const ambilSemuaData = async () => {
  const [resGedung, resLaporan] = await Promise.all([
    supabase
      .from("gedung_akses")
      .select("*")
      .order("id", { ascending: false }),

    supabase
      .from("laporan_kondisi")
      .select("*")
      .order("id", { ascending: false }),
  ]);

  return { resGedung, resLaporan };
};

export default function AdminScreen() {
  const scrollRef = useRef<ScrollViewInstance>(null);

  const [tabAktif, setTabAktif] = useState<
    "gedung" | "laporan" | "profil"
  >("gedung");
  const [daftarGedung, setDaftarGedung] = useState<Gedung[]>([]);
  const [daftarLaporan, setDaftarLaporan] = useState<Laporan[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [pesan, setPesan] = useState("");

  const [namaAdmin, setNamaAdmin] = useState("Admin Sarpras");
  const [emailAdmin, setEmailAdmin] = useState("admin@akseskita.ac.id");
  const [teksBesar, setTeksBesar] = useState(false);

  const [cariGedung, setCariGedung] = useState("");
  const [filterStatusGedung, setFilterStatusGedung] = useState("Semua");
  const [filterLaporan, setFilterLaporan] = useState("Semua");
  const [formTerbuka, setFormTerbuka] = useState(false);

  const [editId, setEditId] = useState<number | null>(null);
  const [namaGedung, setNamaGedung] = useState("");
  const [lokasiZona, setLokasiZona] = useState("");
  const [fasilitas, setFasilitas] = useState("");
  const [status, setStatus] = useState("Ramah Penuh");
  const [keterangan, setKeterangan] = useState("");

  const terapkanHasil = useCallback(
    (hasil: Awaited<ReturnType<typeof ambilSemuaData>>) => {
      const { resGedung, resLaporan } = hasil;

      if (resGedung.error) {
        setPesan("Gagal memuat data gedung: " + resGedung.error.message);
      } else {
        setDaftarGedung((resGedung.data || []) as Gedung[]);
      }

      if (resLaporan.error) {
        setPesan("Gagal memuat laporan: " + resLaporan.error.message);
      } else {
        setDaftarLaporan((resLaporan.data || []) as Laporan[]);
      }
    },
    [],
  );

  const muatSemuaData = useCallback(async () => {
    setMemuat(true);

    try {
      const hasil = await ambilSemuaData();
      terapkanHasil(hasil);
    } catch (error) {
      setPesan(
        "Terjadi kesalahan: " +
          (error instanceof Error ? error.message : "Tidak diketahui"),
      );
    } finally {
      setMemuat(false);
    }
  }, [terapkanHasil]);

  useEffect(() => {
    let aktif = true;

    const muatAwal = async () => {
      try {
        const hasil = await ambilSemuaData();
        if (!aktif) return;
        terapkanHasil(hasil);
      } catch (error) {
        if (!aktif) return;
        setPesan(
          "Terjadi kesalahan: " +
            (error instanceof Error ? error.message : "Tidak diketahui"),
        );
      } finally {
        if (aktif) setMemuat(false);
      }
    };

    muatAwal();

    return () => {
      aktif = false;
    };
  }, [terapkanHasil]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setEmailAdmin(data.user.email || "admin@akseskita.ac.id");
        const metaNama = data.user.user_metadata?.nama_lengkap;
        if (metaNama) setNamaAdmin(metaNama);
      }
    });
  }, []);

  const pindahTab = (tab: "gedung" | "laporan" | "profil") => {
    setTabAktif(tab);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const resetForm = () => {
    setEditId(null);
    setNamaGedung("");
    setLokasiZona("");
    setFasilitas("");
    setStatus("Ramah Penuh");
    setKeterangan("");
  };

  const bukaFormTambah = () => {
    resetForm();
    setTabAktif("gedung");
    setFormTerbuka(true);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const tutupForm = () => {
    resetForm();
    setFormTerbuka(false);
  };

  const mulaiEditGedung = (item: Gedung) => {
    setEditId(item.id);
    setNamaGedung(item.nama_gedung || "");
    setLokasiZona(item.lokasi_zona || "");
    setFasilitas(item.fasilitas || "");
    setStatus(item.status || "Ramah Penuh");
    setKeterangan(item.keterangan || "");
    setTabAktif("gedung");
    setFormTerbuka(true);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const simpanGedung = async () => {
    if (!namaGedung.trim() || !lokasiZona.trim() || !fasilitas.trim()) {
      setPesan("Nama gedung, lokasi zona, dan daftar fasilitas wajib diisi.");
      return;
    }

    const payload = {
      nama_gedung: namaGedung.trim(),
      lokasi_zona: lokasiZona.trim(),
      fasilitas: fasilitas.trim(),
      status,
      keterangan: keterangan.trim(),
    };

    try {
      const { error } =
        editId === null
          ? await supabase.from("gedung_akses").insert(payload)
          : await supabase
              .from("gedung_akses")
              .update(payload)
              .eq("id", editId);

      if (error) {
        setPesan("Gagal menyimpan: " + error.message);
        return;
      }

      setPesan(
        editId === null
          ? "Data gedung berhasil masuk ke Supabase!"
          : "Data gedung berhasil diperbarui.",
      );

      resetForm();
      setFormTerbuka(false);
      await muatSemuaData();
    } catch (error) {
      setPesan(
        "Terjadi kesalahan: " +
          (error instanceof Error ? error.message : "Tidak diketahui"),
      );
    }
  };

  const hapusGedung = (item: Gedung) => {
    const eksekusi = async () => {
      try {
        const { error } = await supabase
          .from("gedung_akses")
          .delete()
          .eq("id", item.id);

        if (error) {
          setPesan("Gagal menghapus gedung: " + error.message);
          return;
        }

        setPesan("Data gedung berhasil dihapus.");
        await muatSemuaData();
      } catch (error) {
        setPesan(
          "Terjadi kesalahan: " +
            (error instanceof Error ? error.message : "Tidak diketahui"),
        );
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm(`Hapus ${item.nama_gedung}?`)) {
        eksekusi();
      }
    } else {
      Alert.alert("Konfirmasi", `Hapus ${item.nama_gedung}?`, [
        { text: "Batal", style: "cancel" },
        { text: "Hapus", style: "destructive", onPress: eksekusi },
      ]);
    }
  };

  const ubahStatusLaporan = async (id: number, statusBaru: string) => {
    try {
      const { error } = await supabase
        .from("laporan_kondisi")
        .update({ status_verifikasi: statusBaru })
        .eq("id", id);

      if (error) {
        setPesan("Gagal mengubah status laporan: " + error.message);
        return;
      }

      setPesan(`Status laporan berhasil diubah menjadi "${statusBaru}".`);
      await muatSemuaData();
    } catch (error) {
      setPesan(
        "Terjadi kesalahan: " +
          (error instanceof Error ? error.message : "Tidak diketahui"),
      );
    }
  };

  const konfirmasiKeluar = () => {
    const keluar = async () => {
      await supabase.auth.signOut();
    };

    if (Platform.OS === "web") {
      if (window.confirm("Keluar dari akun Admin Sarpras?")) keluar();
    } else {
      Alert.alert(
        "Keluar Akun",
        "Yakin ingin keluar dari akun Admin Sarpras?",
        [
          { text: "Batal", style: "cancel" },
          { text: "Keluar", style: "destructive", onPress: keluar },
        ],
      );
    }
  };

  const daftarGedungTersaring = daftarGedung.filter((item) => {
    const kataKunci = cariGedung.trim().toLowerCase();
    const cocokCari =
      kataKunci === "" ||
      (item.nama_gedung || "").toLowerCase().includes(kataKunci) ||
      (item.fasilitas || "").toLowerCase().includes(kataKunci) ||
      (item.lokasi_zona || "").toLowerCase().includes(kataKunci);
    const cocokStatus =
      filterStatusGedung === "Semua" || item.status === filterStatusGedung;
    return cocokCari && cocokStatus;
  });

  const daftarLaporanTersaring = daftarLaporan.filter(
    (lap) =>
      filterLaporan === "Semua" || lap.status_verifikasi === filterLaporan,
  );

  const jumlahRamahPenuh = daftarGedung.filter(
    (g) => g.status === "Ramah Penuh",
  ).length;
  const jumlahMenunggu = daftarLaporan.filter(
    (l) => l.status_verifikasi === "Menunggu",
  ).length;

  const pesanGagal =
    pesan.startsWith("Gagal") ||
    pesan.startsWith("Terjadi") ||
    pesan.includes("wajib");

  const inisialAdmin = namaAdmin
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const gayaBadgeGedung = (
    statusGedung: string,
  ): { wadah: ViewStyle; teks: TextStyle } => {
    if (statusGedung === "Ramah Penuh") {
      return { wadah: s.badgeHijau, teks: s.teksHijau };
    }
    if (statusGedung === "Akses Sebagian") {
      return { wadah: s.badgeKuning, teks: s.teksKuning };
    }
    return { wadah: s.badgeMerah, teks: s.teksMerah };
  };

  const gayaBadgeLaporan = (
    statusLaporan: string,
  ): { wadah: ViewStyle; teks: TextStyle } => {
    if (statusLaporan === "Selesai") {
      return { wadah: s.badgeHijau, teks: s.teksHijau };
    }
    if (statusLaporan === "Ditinjau") {
      return { wadah: s.badgeBiru, teks: s.teksBiru };
    }
    return { wadah: s.badgeKuning, teks: s.teksKuning };
  };

  return (
    <SafeAreaView style={s.layar}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.topBar}>
          <View style={s.logoRow}>
            <View style={s.ikonLogo}>
              <Text style={s.ikonLogoTeks}>♿</Text>
            </View>
            <View>
              <Text style={s.brandTeks}>AksesKita</Text>
              <Text style={s.brandSub}>Panel Admin Sarpras</Text>
            </View>
          </View>

          <Pressable style={s.tombolRefresh} onPress={muatSemuaData}>
            <Text style={s.teksRefresh}>↻ Muat Ulang</Text>
          </Pressable>
        </View>

        {tabAktif === "profil" ? (
          <View>
            <Text style={s.judulHalaman}>Profil Admin</Text>

            <View style={s.kartuProfil}>
              <View style={s.barisProfil}>
                <View style={s.avatar}>
                  <Text style={s.teksAvatar}>{inisialAdmin || "AK"}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[s.namaProfil, teksBesar && { fontSize: 21 }]}
                  >
                    {namaAdmin}
                  </Text>
                  <Text
                    style={[s.emailProfil, teksBesar && { fontSize: 15 }]}
                  >
                    {emailAdmin}
                  </Text>
                  <View style={s.badgeVerif}>
                    <Text style={s.teksVerif}>✓ Admin Sarpras</Text>
                  </View>
                </View>
              </View>

              <View style={s.kotakInfo}>
                <Text style={s.teksInfo}>
                  🛡️ Akses Admin: Kelola data gedung dan verifikasi laporan
                  mahasiswa. Keluar dari akun setelah selesai menggunakan
                  perangkat bersama.
                </Text>
              </View>
            </View>

            <View style={s.kartuSetelan}>
              <View style={s.barisAntara}>
                <View style={{ flex: 1 }}>
                  <Text style={s.judulProfilKartu}>Tt Teks Ramah Baca</Text>
                  <Text style={s.subInfoSetelan}>
                    Perbesar ukuran font tampilan secara langsung
                  </Text>
                </View>
                <Switch
                  value={teksBesar}
                  onValueChange={setTeksBesar}
                  trackColor={{ true: "#006160", false: "#CBDCDC" }}
                />
              </View>
            </View>

            <Text style={s.subJudulSection}>LAYANAN & PENGATURAN</Text>

            <View style={s.kartuMenu}>
              <Pressable
                style={s.itemMenu}
                onPress={() => pindahTab("gedung")}
              >
                <View style={{ flex: 1 }}>
                  <Text style={s.judulMenu}>🏛️ Kelola Data Gedung</Text>
                  <Text style={s.subInfoSetelan}>
                    Tambah, ubah, atau hapus informasi gedung
                  </Text>
                </View>
                <Text style={s.panah}>›</Text>
              </Pressable>

              <View style={s.garisMenu} />

              <Pressable
                style={s.itemMenu}
                onPress={() => pindahTab("laporan")}
              >
                <View style={{ flex: 1 }}>
                  <Text style={s.judulMenu}>📋 Verifikasi Laporan</Text>
                  <Text style={s.subInfoSetelan}>
                    Tinjau dan ubah status laporan mahasiswa
                  </Text>
                </View>
                <Text style={s.panah}>›</Text>
              </Pressable>
            </View>

            <Pressable style={s.tombolLogout} onPress={konfirmasiKeluar}>
              <Text style={s.teksLogout}>🚪 Keluar dari Akun</Text>
            </Pressable>
          </View>
        ) : (
          <>
        <Text style={s.sapaan}>Halo, {namaAdmin} 👋</Text>
        <Text style={s.subSapaan}>
          Kelola informasi gedung dan verifikasi laporan kondisi fasilitas
          kampus.
        </Text>

        <View style={s.barisStat}>
          <View style={[s.kartuStat, s.statTeal]}>
            <Text style={s.ikonStat}>🏛️</Text>
            <Text style={[s.angkaStat, { color: "#006160" }]}>
              {daftarGedung.length}
            </Text>
            <Text style={s.labelStat}>Total Gedung</Text>
          </View>

          <View style={[s.kartuStat, s.statHijau]}>
            <Text style={s.ikonStat}>✅</Text>
            <Text style={[s.angkaStat, { color: "#065F46" }]}>
              {jumlahRamahPenuh}
            </Text>
            <Text style={s.labelStat}>Ramah Penuh</Text>
          </View>

          <View style={[s.kartuStat, s.statKuning]}>
            <Text style={s.ikonStat}>⏳</Text>
            <Text style={[s.angkaStat, { color: "#92400E" }]}>
              {jumlahMenunggu}
            </Text>
            <Text style={s.labelStat}>Menunggu</Text>
          </View>
        </View>

        {pesan !== "" && (
          <View
            style={[
              s.kotakPesan,
              pesanGagal ? s.pesanError : s.pesanSukses,
            ]}
          >
            <Text
              style={pesanGagal ? s.teksPesanError : s.teksPesanSukses}
            >
              {pesan}
            </Text>
          </View>
        )}

        <View style={s.bannerAdmin}>
          <View style={{ flex: 1 }}>
            <Text style={s.judulBanner}>
              {tabAktif === "gedung"
                ? "Perbarui Data Aksesibilitas?"
                : "Tinjau Laporan Mahasiswa"}
            </Text>
            <Text style={s.isiBanner}>
              {tabAktif === "gedung"
                ? "Tambahkan gedung baru atau sesuaikan fasilitas agar informasi selalu akurat."
                : jumlahMenunggu > 0
                  ? `${jumlahMenunggu} laporan menunggu peninjauan Admin Sarpras.`
                  : "Semua laporan sudah ditinjau. Terima kasih atas kerja kerasnya!"}
            </Text>
          </View>

          {tabAktif === "gedung" ? (
            <Pressable
              style={s.tombolBanner}
              onPress={
                formTerbuka && editId === null ? tutupForm : bukaFormTambah
              }
            >
              <Text style={s.teksTombolBanner}>
                {formTerbuka && editId === null ? "Tutup" : "+ Tambah"}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              style={s.tombolBanner}
              onPress={() => setFilterLaporan("Menunggu")}
            >
              <Text style={s.teksTombolBanner}>Lihat</Text>
            </Pressable>
          )}
        </View>

        <View style={s.barisTab}>
          <Pressable
            style={[s.tab, tabAktif === "gedung" && s.tabAktif]}
            onPress={() => pindahTab("gedung")}
          >
            <Text
              style={[s.teksTab, tabAktif === "gedung" && s.teksTabAktif]}
            >
              🏛️ Data Gedung ({daftarGedung.length})
            </Text>
          </Pressable>

          <Pressable
            style={[s.tab, tabAktif === "laporan" && s.tabAktif]}
            onPress={() => pindahTab("laporan")}
          >
            <Text
              style={[s.teksTab, tabAktif === "laporan" && s.teksTabAktif]}
            >
              📋 Verifikasi ({daftarLaporan.length})
            </Text>
          </Pressable>
        </View>

        {memuat && (
          <ActivityIndicator
            size="large"
            color="#006160"
            style={{ marginVertical: 14 }}
          />
        )}

        {tabAktif === "gedung" && (
          <View>
            {formTerbuka && (
              <View style={s.kartuForm}>
                <View style={s.barisAntara}>
                  <Text style={s.judulKartu}>
                    {editId === null
                      ? "🏛️ Tambah Gedung Baru"
                      : "✏️ Edit Informasi Gedung"}
                  </Text>
                  <Text style={s.badgeKode}>
                    {editId === null ? "Baru" : `ID ${editId}`}
                  </Text>
                </View>
                <Text style={s.subInfoKartu}>
                  Lengkapi informasi aksesibilitas gedung di bawah ini.
                </Text>

                <Text style={s.label}>Nama Gedung / Fakultas *</Text>
                <TextInput
                  style={s.input}
                  placeholder="Contoh: Gedung Fakultas Teknik"
                  placeholderTextColor="#8AA3A3"
                  value={namaGedung}
                  onChangeText={setNamaGedung}
                />

                <Text style={s.label}>Zona / Lokasi Detail *</Text>
                <TextInput
                  style={s.input}
                  placeholder="Contoh: Zona Timur Kampus"
                  placeholderTextColor="#8AA3A3"
                  value={lokasiZona}
                  onChangeText={setLokasiZona}
                />

                <Text style={s.label}>Fasilitas Aksesibilitas *</Text>
                <TextInput
                  style={s.input}
                  placeholder="Contoh: Ramp, Lift, Toilet Aksesibel"
                  placeholderTextColor="#8AA3A3"
                  value={fasilitas}
                  onChangeText={setFasilitas}
                />

                <Text style={s.label}>Status Aksesibilitas *</Text>
                {OPSI_STATUS_GEDUNG.map((st) => (
                  <Pressable
                    key={st}
                    style={[
                      s.opsiStatus,
                      status === st && s.opsiStatusAktif,
                    ]}
                    onPress={() => setStatus(st)}
                  >
                    <Text
                      style={[
                        s.teksOpsi,
                        status === st && s.teksOpsiAktif,
                      ]}
                    >
                      {status === st ? "● " : "○ "}
                      {st}
                    </Text>
                  </Pressable>
                ))}

                <Text style={s.label}>Spesifikasi / Keterangan Teknis</Text>
                <TextInput
                  style={[s.input, { height: 76, textAlignVertical: "top" }]}
                  placeholder="Detail kemiringan ramp, lokasi lift, dll."
                  placeholderTextColor="#8AA3A3"
                  multiline
                  value={keterangan}
                  onChangeText={setKeterangan}
                />

                <View style={s.barisAksiForm}>
                  <Pressable style={s.tombolBatal} onPress={tutupForm}>
                    <Text style={s.teksBatal}>Batal</Text>
                  </Pressable>
                  <Pressable style={s.tombolSimpan} onPress={simpanGedung}>
                    <Text style={s.teksTombolPrimer}>
                      {editId === null
                        ? "Simpan Gedung"
                        : "Simpan Perubahan"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            <TextInput
              style={s.inputCari}
              placeholder="🔍 Cari gedung, zona, atau fasilitas..."
              placeholderTextColor="#8AA3A3"
              value={cariGedung}
              onChangeText={setCariGedung}
            />

            <View style={s.barisFilter}>
              {FILTER_GEDUNG.map((st) => (
                <Pressable
                  key={st}
                  style={[
                    s.chip,
                    filterStatusGedung === st && s.chipAktif,
                  ]}
                  onPress={() => setFilterStatusGedung(st)}
                >
                  <Text
                    style={[
                      s.teksChip,
                      filterStatusGedung === st && s.teksChipAktif,
                    ]}
                  >
                    {st}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.judulSection}>
              Daftar Gedung ({daftarGedungTersaring.length})
            </Text>

            {daftarGedungTersaring.length === 0 && !memuat && (
              <View style={s.kartuKosong}>
                <Text style={s.ikonKosong}>🏛️</Text>
                <Text style={s.judulKosong}>
                  {daftarGedung.length === 0
                    ? "Belum ada data gedung"
                    : "Tidak ada gedung yang cocok"}
                </Text>
                <Text style={s.isiKosong}>
                  {daftarGedung.length === 0
                    ? "Tekan tombol + Tambah untuk memasukkan informasi gedung pertama."
                    : "Coba ubah kata kunci pencarian atau filter status."}
                </Text>
              </View>
            )}

            {daftarGedungTersaring.map((item) => {
              const badge = gayaBadgeGedung(item.status);
              return (
                <View key={item.id} style={s.kartuItem}>
                  <View style={s.headerKartu}>
                    <Text style={s.namaItem}>{item.nama_gedung}</Text>
                    <View style={[s.badgeStatus, badge.wadah]}>
                      <Text style={[s.teksBadge, badge.teks]}>
                        {item.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={s.zonaItem}>📍 {item.lokasi_zona}</Text>

                  <View style={s.kotakFasilitas}>
                    <Text style={s.fasilitasItem}>
                      ♿ Fasilitas: {item.fasilitas}
                    </Text>
                  </View>

                  {item.keterangan ? (
                    <Text style={s.ketItem}>{item.keterangan}</Text>
                  ) : null}

                  <View style={s.barisAksiKartu}>
                    <Pressable
                      style={s.btnKecilEdit}
                      onPress={() => mulaiEditGedung(item)}
                    >
                      <Text style={s.teksTombolKecil}>Ubah</Text>
                    </Pressable>
                    <Pressable
                      style={s.btnKecilHapus}
                      onPress={() => hapusGedung(item)}
                    >
                      <Text style={s.teksTombolKecil}>Hapus</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {tabAktif === "laporan" && (
          <View>
            <View style={s.barisFilter}>
              {FILTER_LAPORAN.map((st) => (
                <Pressable
                  key={st}
                  style={[s.chip, filterLaporan === st && s.chipAktif]}
                  onPress={() => setFilterLaporan(st)}
                >
                  <Text
                    style={[
                      s.teksChip,
                      filterLaporan === st && s.teksChipAktif,
                    ]}
                  >
                    {st}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.judulSection}>
              Daftar Laporan ({daftarLaporanTersaring.length})
            </Text>

            {daftarLaporanTersaring.length === 0 && !memuat && (
              <View style={s.kartuKosong}>
                <Text style={s.ikonKosong}>📋</Text>
                <Text style={s.judulKosong}>
                  {daftarLaporan.length === 0
                    ? "Belum ada laporan masuk"
                    : "Tidak ada laporan pada filter ini"}
                </Text>
                <Text style={s.isiKosong}>
                  {daftarLaporan.length === 0
                    ? "Laporan kondisi fasilitas dari mahasiswa akan muncul di sini."
                    : "Pilih filter status lain untuk melihat laporan lainnya."}
                </Text>
              </View>
            )}

            {daftarLaporanTersaring.map((lap) => {
              const badge = gayaBadgeLaporan(lap.status_verifikasi);
              return (
                <View key={lap.id} style={s.kartuItem}>
                  <View style={s.headerKartu}>
                    <Text style={s.kodeLap}>{lap.kode_laporan}</Text>
                    <View style={[s.badgeStatus, badge.wadah]}>
                      <Text style={[s.teksBadge, badge.teks]}>
                        {lap.status_verifikasi}
                      </Text>
                    </View>
                  </View>

                  <Text style={s.namaItem}>{lap.nama_gedung}</Text>
                  <Text style={s.subLaporan}>
                    ♿ {lap.jenis_fasilitas} • {lap.kondisi}
                  </Text>
                  <Text style={s.ketItem}>
                    {`"${lap.deskripsi}"`}
                  </Text>

                  <View style={s.garisKartu} />
                  <Text style={s.labelAksi}>Tandai status verifikasi:</Text>

                  <View style={s.barisChipKartu}>
                    {OPSI_STATUS_LAPORAN.map((st) => (
                      <Pressable
                        key={st}
                        style={[
                          s.chip,
                          lap.status_verifikasi === st && s.chipAktif,
                        ]}
                        onPress={() => ubahStatusLaporan(lap.id, st)}
                      >
                        <Text
                          style={[
                            s.teksChip,
                            lap.status_verifikasi === st &&
                              s.teksChipAktif,
                          ]}
                        >
                          {st}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
          </>
        )}
      </ScrollView>

      <View style={s.bottomNav}>
        <Pressable style={s.navItem} onPress={() => pindahTab("gedung")}>
          <Text
            style={[s.navIkon, tabAktif === "gedung" && s.navAktif]}
          >
            🏛️
          </Text>
          <Text
            style={[
              s.navTeks,
              tabAktif === "gedung" && s.navTeksAktif,
            ]}
          >
            Gedung
          </Text>
        </Pressable>

        <Pressable style={s.navItem} onPress={() => pindahTab("laporan")}>
          <Text
            style={[s.navIkon, tabAktif === "laporan" && s.navAktif]}
          >
            📋
          </Text>
          <Text
            style={[
              s.navTeks,
              tabAktif === "laporan" && s.navTeksAktif,
            ]}
          >
            Verifikasi
          </Text>
        </Pressable>

        <Pressable style={s.navItem} onPress={() => pindahTab("profil")}>
          <Text
            style={[s.navIkon, tabAktif === "profil" && s.navAktif]}
          >
            👤
          </Text>
          <Text
            style={[
              s.navTeks,
              tabAktif === "profil" && s.navTeksAktif,
            ]}
          >
            Profil
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#F4F8F8" },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  ikonLogo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#006160",
    alignItems: "center",
    justifyContent: "center",
  },
  ikonLogoTeks: { color: "#FFFFFF", fontSize: 16 },
  brandTeks: { fontSize: 18, fontWeight: "bold", color: "#006160" },
  brandSub: { fontSize: 10, fontWeight: "600", color: "#5C7373" },
  tombolRefresh: {
    backgroundColor: "#E6F0F0",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  teksRefresh: { color: "#006160", fontWeight: "bold", fontSize: 12 },

  sapaan: { fontSize: 22, fontWeight: "bold", color: "#0F2929" },
  subSapaan: { fontSize: 13, color: "#5C7373", marginBottom: 14 },

  barisStat: { flexDirection: "row", gap: 8, marginBottom: 12 },
  kartuStat: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: "center",
  },
  statTeal: { backgroundColor: "#E6F0F0" },
  statHijau: { backgroundColor: "#D1FAE5" },
  statKuning: { backgroundColor: "#FEF3C7" },
  ikonStat: { fontSize: 16, marginBottom: 2 },
  angkaStat: { fontSize: 20, fontWeight: "bold" },
  labelStat: {
    fontSize: 10,
    fontWeight: "600",
    color: "#5C7373",
    textAlign: "center",
  },

  kotakPesan: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
  },
  pesanError: { backgroundColor: "#FEE2E2", borderColor: "#FCA5A5" },
  pesanSukses: { backgroundColor: "#D1FAE5", borderColor: "#6EE7B7" },
  teksPesanError: { color: "#991B1B", fontSize: 13, fontWeight: "600" },
  teksPesanSukses: { color: "#065F46", fontSize: 13, fontWeight: "600" },

  bannerAdmin: {
    backgroundColor: "#006160",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  judulBanner: { color: "#FFFFFF", fontWeight: "bold", fontSize: 15 },
  isiBanner: {
    color: "#D1ECEC",
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  tombolBanner: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  teksTombolBanner: {
    color: "#006160",
    fontWeight: "bold",
    fontSize: 12,
  },

  barisTab: { flexDirection: "row", gap: 8, marginBottom: 14 },
  tab: {
    flex: 1,
    backgroundColor: "#E6F0F0",
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
  },
  tabAktif: { backgroundColor: "#006160" },
  teksTab: { fontSize: 12, fontWeight: "bold", color: "#006160" },
  teksTabAktif: { color: "#FFFFFF" },

  kartuForm: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#DCE8E8",
  },
  barisAntara: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  judulKartu: { fontSize: 16, fontWeight: "bold", color: "#0F2929" },
  badgeKode: {
    backgroundColor: "#E6F0F0",
    color: "#006160",
    fontSize: 11,
    fontWeight: "bold",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    overflow: "hidden",
  },
  subInfoKartu: { fontSize: 12, color: "#5C7373", marginTop: 2 },

  label: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1E3A3A",
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBDCDC",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#F9FCFC",
    marginBottom: 10,
    fontSize: 14,
    color: "#0F2929",
  },
  opsiStatus: {
    borderWidth: 1,
    borderColor: "#CBDCDC",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#FFFFFF",
    marginBottom: 6,
  },
  opsiStatusAktif: {
    borderColor: "#006160",
    backgroundColor: "#F0F7F7",
  },
  teksOpsi: { fontSize: 13, color: "#0F2929", fontWeight: "500" },
  teksOpsiAktif: { color: "#006160", fontWeight: "700" },

  barisAksiForm: { flexDirection: "row", gap: 8, marginTop: 8 },
  tombolBatal: {
    backgroundColor: "#E6F0F0",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: "center",
  },
  teksBatal: { color: "#006160", fontWeight: "bold", fontSize: 14 },
  tombolSimpan: {
    flex: 1,
    backgroundColor: "#006160",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  teksTombolPrimer: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },

  inputCari: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBDCDC",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    fontSize: 14,
    color: "#0F2929",
  },
  barisFilter: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  chip: {
    backgroundColor: "#E6F0F0",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  chipAktif: { backgroundColor: "#006160" },
  teksChip: { fontSize: 12, color: "#006160", fontWeight: "600" },
  teksChipAktif: { color: "#FFFFFF" },

  judulSection: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F2929",
    marginBottom: 10,
  },

  kartuKosong: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DCE8E8",
    marginBottom: 12,
  },
  ikonKosong: { fontSize: 30, marginBottom: 6 },
  judulKosong: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#0F2929",
    marginBottom: 4,
    textAlign: "center",
  },
  isiKosong: {
    fontSize: 12,
    color: "#5C7373",
    textAlign: "center",
    lineHeight: 18,
  },

  kartuItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#DCE8E8",
  },
  headerKartu: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 6,
  },
  namaItem: {
    flex: 1,
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F2929",
  },
  badgeStatus: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  badgeHijau: { backgroundColor: "#D1FAE5" },
  badgeKuning: { backgroundColor: "#FEF3C7" },
  badgeMerah: { backgroundColor: "#FEE2E2" },
  badgeBiru: { backgroundColor: "#DBEAFE" },
  teksBadge: { fontSize: 11, fontWeight: "bold" },
  teksHijau: { color: "#065F46" },
  teksKuning: { color: "#92400E" },
  teksMerah: { color: "#991B1B" },
  teksBiru: { color: "#1E40AF" },

  zonaItem: { fontSize: 12, color: "#5C7373", marginBottom: 8 },
  kotakFasilitas: {
    backgroundColor: "#F0F7F7",
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  fasilitasItem: { fontSize: 13, color: "#006160", fontWeight: "600" },
  ketItem: {
    fontSize: 12,
    color: "#4A6666",
    lineHeight: 17,
    fontStyle: "italic",
    marginBottom: 2,
  },
  kodeLap: { fontSize: 12, fontWeight: "bold", color: "#5C7373" },
  subLaporan: {
    fontSize: 12,
    color: "#006160",
    fontWeight: "600",
    marginBottom: 8,
  },

  garisKartu: {
    height: 1,
    backgroundColor: "#E6F0F0",
    marginTop: 8,
    marginBottom: 10,
  },
  labelAksi: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#5C7373",
    marginBottom: 6,
  },
  barisChipKartu: { flexDirection: "row", flexWrap: "wrap", gap: 6 },

  barisAksiKartu: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E6F0F0",
  },
  btnKecilEdit: {
    backgroundColor: "#006160",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  btnKecilHapus: {
    backgroundColor: "#DC2626",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  teksTombolKecil: { color: "#FFFFFF", fontWeight: "bold", fontSize: 12 },

  judulHalaman: { fontSize: 20, fontWeight: "bold", color: "#0F2929" },
  kartuProfil: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginTop: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#DCE8E8",
  },
  barisProfil: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#006160",
    alignItems: "center",
    justifyContent: "center",
  },
  teksAvatar: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  namaProfil: { fontSize: 18, fontWeight: "bold", color: "#0F2929" },
  emailProfil: { fontSize: 13, color: "#5C7373", marginVertical: 2 },
  badgeVerif: {
    alignSelf: "flex-start",
    backgroundColor: "#D1FAE5",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  teksVerif: { fontSize: 11, color: "#065F46", fontWeight: "bold" },
  kotakInfo: { backgroundColor: "#F0F7F7", padding: 10, borderRadius: 8 },
  teksInfo: { fontSize: 12, color: "#334E4E", lineHeight: 17 },
  kartuSetelan: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#DCE8E8",
  },
  judulProfilKartu: { fontSize: 15, fontWeight: "bold", color: "#0F2929" },
  subInfoSetelan: { fontSize: 12, color: "#5C7373", marginTop: 2 },
  subJudulSection: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#5C7373",
    marginTop: 8,
    marginBottom: 8,
  },
  kartuMenu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DCE8E8",
    marginBottom: 16,
  },
  itemMenu: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  judulMenu: { fontSize: 15, fontWeight: "bold", color: "#0F2929" },
  panah: { fontSize: 20, color: "#006160", fontWeight: "bold" },
  garisMenu: { height: 1, backgroundColor: "#E6F0F0", marginHorizontal: 16 },
  tombolLogout: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    marginBottom: 24,
  },
  teksLogout: { color: "#991B1B", fontWeight: "bold", fontSize: 14 },

  bottomNav: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#DCE8E8",
    paddingVertical: 10,
  },
  navItem: { flex: 1, alignItems: "center" },
  navIkon: { fontSize: 18, color: "#64748B" },
  navTeks: { fontSize: 11, color: "#64748B", marginTop: 2 },
  navAktif: { color: "#006160" },
  navTeksAktif: { color: "#006160", fontWeight: "bold" },
});
