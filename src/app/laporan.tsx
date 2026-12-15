import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { supabase } from "../../lib/supabase";

type Laporan = {
  id: number;
  kode_laporan: string;
  nama_gedung: string;
  jenis_fasilitas: string;
  kondisi: string;
  deskripsi: string;
  status_verifikasi: string;
};

export default function LaporanScreen() {
  const [mode, setMode] = useState<"daftar" | "form" | "konfirmasi" | "detail">("daftar");
  const [daftarLaporan, setDaftarLaporan] = useState<Laporan[]>([]);
  const [filterTab, setFilterTab] = useState("Semua");
  const [memuat, setMemuat] = useState(true);
  const [laporanTerpilih, setLaporanTerpilih] = useState<Laporan | null>(null);

  const [editId, setEditId] = useState<number | null>(null);
  const [namaGedung, setNamaGedung] = useState("");
  const [jenisFasilitas, setJenisFasilitas] = useState("Ramp Kursi Roda");
  const [kondisi, setKondisi] = useState("Tidak Berfungsi/Rusak");
  const [deskripsi, setDeskripsi] = useState("");
  const [pesanError, setPesanError] = useState("");

  const muatLaporan = useCallback(async () => {
    setMemuat(true);
    const { data, error } = await supabase
      .from("laporan_kondisi")
      .select("*")
      .order("id", { ascending: false });
    if (!error && data) setDaftarLaporan(data as Laporan[]);
    setMemuat(false);
  }, []);

  useEffect(() => {
    muatLaporan();
  }, [muatLaporan]);

  const resetForm = () => {
    setEditId(null);
    setNamaGedung("");
    setJenisFasilitas("Ramp Kursi Roda");
    setKondisi("Tidak Berfungsi/Rusak");
    setDeskripsi("");
    setPesanError("");
  };

  const kirimLaporan = async () => {
    if (!namaGedung.trim() || deskripsi.trim().length < 10) {
      setPesanError("Nama gedung wajib diisi dan deskripsi minimal 10 karakter.");
      return;
    }

    const { data: userData } = await supabase.auth.getUser();
    const kodeAcak = `#LAP-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    if (editId === null) {
      const { data, error } = await supabase
        .from("laporan_kondisi")
        .insert({
          kode_laporan: kodeAcak,
          nama_gedung: namaGedung.trim(),
          jenis_fasilitas: jenisFasilitas,
          kondisi,
          deskripsi: deskripsi.trim(),
          status_verifikasi: "Menunggu",
          pelapor_email: userData.user?.email || "Mahasiswa",
        })
        .select()
        .single();

      if (error) {
        setPesanError("Gagal mengirim: " + error.message);
        return;
      }
      setLaporanTerpilih(data as Laporan);
      resetForm();
      muatLaporan();
      setMode("konfirmasi");
    } else {
      const { error } = await supabase
        .from("laporan_kondisi")
        .update({
          nama_gedung: namaGedung.trim(),
          jenis_fasilitas: jenisFasilitas,
          kondisi,
          deskripsi: deskripsi.trim(),
        })
        .eq("id", editId);

      if (error) {
        setPesanError("Gagal memperbarui: " + error.message);
        return;
      }
      resetForm();
      muatLaporan();
      setMode("daftar");
    }
  };

  const bukaEdit = (item: Laporan) => {
    setEditId(item.id);
    setNamaGedung(item.nama_gedung);
    setJenisFasilitas(item.jenis_fasilitas);
    setKondisi(item.kondisi);
    setDeskripsi(item.deskripsi);
    setMode("form");
  };

  const hapusLaporan = (item: Laporan) => {
    const proses = async () => {
      await supabase.from("laporan_kondisi").delete().eq("id", item.id);
      muatLaporan();
      if (mode === "detail") setMode("daftar");
    };
    if (Platform.OS === "web") {
      if (window.confirm(`Hapus laporan ${item.kode_laporan}?`)) proses();
    } else {
      Alert.alert("Hapus Laporan", `Hapus laporan ${item.kode_laporan}?`, [
        { text: "Batal", style: "cancel" },
        { text: "Hapus", style: "destructive", onPress: proses },
      ]);
    }
  };

  const dataTersaring = daftarLaporan.filter(
    (l) => filterTab === "Semua" || l.status_verifikasi === filterTab
  );

  if (mode === "form") {
    return (
      <SafeAreaView style={s.layar}>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={s.headerBar}>
            <Pressable onPress={() => { resetForm(); setMode("daftar"); }}>
              <Text style={s.linkKembali}>← Batal</Text>
            </Pressable>
            <Text style={s.judulHeader}>{editId ? "Ubah Laporan" : "Form Laporan Kondisi"}</Text>
            <View style={{ width: 40 }} />
          </View>
          {pesanError !== "" && <Text style={s.bannerError}>{pesanError}</Text>}
          <View style={s.kartu}>
            <Text style={s.label}>Lokasi Gedung Terkait *</Text>
            <TextInput style={s.input} placeholder="Contoh: Gedung Rektorat" value={namaGedung} onChangeText={setNamaGedung} />
            <Text style={s.label}>Jenis Fasilitas *</Text>
            <View style={s.gridPilihan}>
              {["Ramp Kursi Roda", "Lift Gedung", "Tangga & Railing", "Toilet Akses"].map((f) => (
                <Pressable key={f} style={[s.kotakPilihan, jenisFasilitas === f && s.kotakPilihanAktif]} onPress={() => setJenisFasilitas(f)}>
                  <Text style={[s.teksPilihan, jenisFasilitas === f && s.teksPutih]}>{f}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={s.label}>Kondisi Lapangan *</Text>
            {["Tersedia & Berfungsi Baik", "Tidak Berfungsi/Rusak", "Tidak Tersedia / Ditutup Total"].map((k) => (
              <Pressable key={k} style={[s.opsiKondisi, kondisi === k && s.opsiKondisiAktif]} onPress={() => setKondisi(k)}>
                <Text style={s.teksKondisi}>{kondisi === k ? "● " : "○ "}{k}</Text>
              </Pressable>
            ))}
            <Text style={s.label}>Deskripsi Detail (Min. 10 karakter) *</Text>
            <TextInput style={[s.input, { height: 80 }]} multiline placeholder="Uraikan kondisi fasilitas secara faktual..." value={deskripsi} onChangeText={setDeskripsi} />
            <Pressable style={s.tombolUtama} onPress={kirimLaporan}>
              <Text style={s.teksTombolUtama}>{editId ? "Simpan Perubahan" : "Kirim Laporan Fasilitas ▷"}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (mode === "konfirmasi" && laporanTerpilih) {
    return (
      <SafeAreaView style={s.layar}>
        <ScrollView contentContainerStyle={{ padding: 20, alignItems: "center" }}>
          <View style={s.ikonCentang}><Text style={{ color: "#fff", fontSize: 30, fontWeight: "bold" }}>✓</Text></View>
          <Text style={s.judulBesar}>Laporan Berhasil Dikirim!</Text>
          <Text style={s.badgeKode}>{laporanTerpilih.kode_laporan}</Text>
          <Text style={s.subTeksTengah}>Laporan Anda masuk antrean "Menunggu Peninjauan" oleh Admin Sarpras.</Text>
          <Pressable style={[s.tombolUtama, { width: "100%", marginTop: 20 }]} onPress={() => setMode("detail")}>
            <Text style={s.teksTombolUtama}>📋 Lihat Status Laporan</Text>
          </Pressable>
          <Pressable style={{ marginTop: 14 }} onPress={() => setMode("daftar")}>
            <Text style={s.linkKembali}>← Kembali ke Daftar Laporan</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (mode === "detail" && laporanTerpilih) {
    return (
      <SafeAreaView style={s.layar}>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={s.headerBar}>
            <Pressable onPress={() => setMode("daftar")}><Text style={s.linkKembali}>← Kembali</Text></Pressable>
            <Text style={s.judulHeader}>Detail Status Laporan</Text>
            <View style={{ width: 50 }} />
          </View>
          <View style={s.kartu}>
            <View style={s.barisAntara}>
              <Text style={s.kodeTeks}>{laporanTerpilih.kode_laporan}</Text>
              <View style={s.badgeStatus}><Text style={s.teksStatus}>{laporanTerpilih.status_verifikasi}</Text></View>
            </View>
            <Text style={s.judulKartu}>{laporanTerpilih.nama_gedung}</Text>
            <Text style={s.subInfo}>{laporanTerpilih.jenis_fasilitas} • {laporanTerpilih.kondisi}</Text>
            <Text style={s.deskripsiTeks}>"{laporanTerpilih.deskripsi}"</Text>
          </View>
          <View style={s.kartu}>
            <Text style={s.judulKartu}>Progres Verifikasi</Text>
            <Text style={s.stepAktif}>● Laporan Terkirim</Text>
            <Text style={s.stepAktif}>● Menunggu Peninjauan Sarpras</Text>
            <Text style={laporanTerpilih.status_verifikasi !== "Menunggu" ? s.stepAktif : s.stepPasif}>● Sedang Ditinjau & Inspeksi</Text>
            <Text style={laporanTerpilih.status_verifikasi === "Selesai" ? s.stepAktif : s.stepPasif}>● Selesai Diperbarui</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.layar}>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={dataTersaring}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View>
            <View style={s.headerBar}>
              <Text style={s.judulHeader}>Laporan Saya</Text>
              <Pressable style={s.tombolTambahKecil} onPress={() => { resetForm(); setMode("form"); }}>
                <Text style={s.teksPutih}>+ Buat Laporan</Text>
              </Pressable>
            </View>
            <View style={s.barisTab}>
              {["Semua", "Menunggu", "Ditinjau", "Selesai"].map((tab) => (
                <Pressable key={tab} style={[s.tab, filterTab === tab && s.tabAktif]} onPress={() => setFilterTab(tab)}>
                  <Text style={[s.teksTab, filterTab === tab && s.teksPutih]}>{tab}</Text>
                </Pressable>
              ))}
            </View>
            {memuat && <ActivityIndicator color="#006160" />}
          </View>
        }
        renderItem={({ item }) => (
          <View style={s.kartu}>
            <View style={s.barisAntara}>
              <Text style={s.kodeTeks}>{item.kode_laporan}</Text>
              <View style={s.badgeStatus}><Text style={s.teksStatus}>{item.status_verifikasi}</Text></View>
            </View>
            <Text style={s.judulKartu}>{item.jenis_fasilitas}</Text>
            <Text style={s.subInfo}>🏛️ {item.nama_gedung}</Text>
            <Text style={s.deskripsiTeks}>"{item.deskripsi}"</Text>
            <View style={s.barisAntara}>
              <Pressable onPress={() => { setLaporanTerpilih(item); setMode("detail"); }}>
                <Text style={s.linkDetail}>Lihat Detail →</Text>
              </Pressable>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Pressable style={s.btnKecilEdit} onPress={() => bukaEdit(item)}><Text style={s.teksPutih}>Ubah</Text></Pressable>
                <Pressable style={s.btnKecilHapus} onPress={() => hapusLaporan(item)}><Text style={s.teksPutih}>Hapus</Text></Pressable>
              </View>
            </View>
          </View>
        )}
      />

      {/* BOTTOM NAVIGATION BAR */}
      <View style={s.bottomNav}>
        <Pressable style={s.navItem} onPress={() => router.push("/")}>
          <Text style={s.navIkon}>🏠</Text>
          <Text style={s.navTeks}>Beranda</Text>
        </Pressable>
        <Pressable style={s.navItem} onPress={() => router.push("/jelajah")}>
          <Text style={s.navIkon}>🧭</Text>
          <Text style={s.navTeks}>Jelajah</Text>
        </Pressable>
        <Pressable style={s.navItem}>
          <Text style={[s.navIkon, { color: "#006160" }]}>📋</Text>
          <Text style={[s.navTeks, { color: "#006160", fontWeight: "bold" }]}>Laporan</Text>
        </Pressable>
        <Pressable style={s.navItem} onPress={() => router.push("/profil")}>
          <Text style={s.navIkon}>👤</Text>
          <Text style={s.navTeks}>Profil</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#F4F8F8" },
  headerBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  judulHeader: { fontSize: 18, fontWeight: "bold", color: "#0F2929" },
  linkKembali: { color: "#006160", fontWeight: "bold", fontSize: 14 },
  tombolTambahKecil: { backgroundColor: "#006160", paddingVertical: 7, paddingHorizontal: 12, borderRadius: 8 },
  barisTab: { flexDirection: "row", gap: 6, marginBottom: 12 },
  tab: { backgroundColor: "#E6F0F0", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
  tabAktif: { backgroundColor: "#006160" },
  teksTab: { color: "#006160", fontSize: 12, fontWeight: "600" },
  kartu: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#DCE8E8" },
  barisAntara: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  kodeTeks: { fontSize: 12, color: "#5C7373", fontWeight: "bold" },
  badgeStatus: { backgroundColor: "#FEF3C7", paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6 },
  teksStatus: { fontSize: 11, fontWeight: "bold", color: "#92400E" },
  judulKartu: { fontSize: 16, fontWeight: "bold", color: "#0F2929", marginBottom: 4 },
  subInfo: { fontSize: 12, color: "#006160", marginBottom: 6 },
  deskripsiTeks: { fontSize: 13, color: "#4A6666", fontStyle: "italic", marginBottom: 10 },
  linkDetail: { color: "#006160", fontWeight: "bold", fontSize: 13 },
  btnKecilEdit: { backgroundColor: "#006160", paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6 },
  btnKecilHapus: { backgroundColor: "#DC2626", paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6 },
  label: { fontSize: 13, fontWeight: "bold", color: "#1E3A3A", marginBottom: 6, marginTop: 8 },
  input: { borderWidth: 1, borderColor: "#CBDCDC", borderRadius: 10, padding: 10, backgroundColor: "#F9FCFC", marginBottom: 10 },
  gridPilihan: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  kotakPilihan: { width: "48%", padding: 10, borderRadius: 8, borderWidth: 1, borderColor: "#006160", alignItems: "center" },
  kotakPilihanAktif: { backgroundColor: "#006160" },
  teksPilihan: { fontSize: 12, color: "#006160", fontWeight: "600" },
  opsiKondisi: { padding: 10, borderRadius: 8, borderWidth: 1, borderColor: "#CBDCDC", marginBottom: 6 },
  opsiKondisiAktif: { borderColor: "#006160", backgroundColor: "#F0F7F7" },
  teksKondisi: { fontSize: 13, color: "#0F2929" },
  tombolUtama: { backgroundColor: "#006160", paddingVertical: 14, borderRadius: 10, alignItems: "center", marginTop: 10 },
  teksTombolUtama: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  bannerError: { backgroundColor: "#FEE2E2", color: "#991B1B", padding: 10, borderRadius: 8, marginBottom: 10 },
  ikonCentang: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#006160", alignItems: "center", justifyContent: "center", marginBottom: 14 },
  judulBesar: { fontSize: 20, fontWeight: "bold", color: "#0F2929" },
  badgeKode: { backgroundColor: "#E6F0F0", color: "#006160", fontWeight: "bold", paddingVertical: 4, paddingHorizontal: 12, borderRadius: 8, marginVertical: 8 },
  subTeksTengah: { textAlign: "center", color: "#5C7373", fontSize: 13 },
  stepAktif: { fontSize: 13, color: "#006160", fontWeight: "600", marginVertical: 4 },
  stepPasif: { fontSize: 13, color: "#94A3B8", marginVertical: 4 },
  teksPutih: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  bottomNav: { flexDirection: "row", backgroundColor: "#FFFFFF", borderTopWidth: 1, borderTopColor: "#DCE8E8", paddingVertical: 10 },
  navItem: { flex: 1, alignItems: "center" },
  navIkon: { fontSize: 18, color: "#64748B" },
  navTeks: { fontSize: 11, color: "#64748B", marginTop: 2 },
});