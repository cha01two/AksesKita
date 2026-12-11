import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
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

export default function AdminScreen() {
  const [tabAktif, setTabAktif] = useState<"gedung" | "laporan">("gedung");
  const [daftarGedung, setDaftarGedung] = useState<Gedung[]>([]);
  const [daftarLaporan, setDaftarLaporan] = useState<Laporan[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [pesan, setPesan] = useState("");

  const [editId, setEditId] = useState<number | null>(null);
  const [namaGedung, setNamaGedung] = useState("");
  const [lokasiZona, setLokasiZona] = useState("");
  const [fasilitas, setFasilitas] = useState("");
  const [status, setStatus] = useState("Ramah Penuh");
  const [keterangan, setKeterangan] = useState("");

  const muatSemuaData = useCallback(async () => {
    setMemuat(true);

    try {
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
    } catch (error) {
      setPesan(
        "Terjadi kesalahan: " +
          (error instanceof Error ? error.message : "Tidak diketahui"),
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muatSemuaData();
  }, [muatSemuaData]);

  const resetForm = () => {
    setEditId(null);
    setNamaGedung("");
    setLokasiZona("");
    setFasilitas("");
    setStatus("Ramah Penuh");
    setKeterangan("");
  };

  const mulaiEditGedung = (item: Gedung) => {
    setEditId(item.id);
    setNamaGedung(item.nama_gedung || "");
    setLokasiZona(item.lokasi_zona || "");
    setFasilitas(item.fasilitas || "");
    setStatus(item.status || "Ramah Penuh");
    setKeterangan(item.keterangan || "");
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

  return (
    <SafeAreaView style={s.layar}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={s.topBar}>
          <View>
            <Text style={s.badgeAdmin}>PANEL ADMIN SARPRAS</Text>
            <Text style={s.judulUtama}>AksesKita Admin</Text>
          </View>
          <Pressable
            style={s.tombolKeluar}
            onPress={() => supabase.auth.signOut()}
          >
            <Text style={s.teksKeluar}>Keluar</Text>
          </Pressable>
        </View>

        <View style={s.barisTab}>
          <Pressable
            style={[s.tab, tabAktif === "gedung" && s.tabAktif]}
            onPress={() => setTabAktif("gedung")}
          >
            <Text style={[s.teksTab, tabAktif === "gedung" && s.teksPutih]}>
              🏛️ Data Gedung ({daftarGedung.length})
            </Text>
          </Pressable>
          <Pressable
            style={[s.tab, tabAktif === "laporan" && s.tabAktif]}
            onPress={() => setTabAktif("laporan")}
          >
            <Text style={[s.teksTab, tabAktif === "laporan" && s.teksPutih]}>
              📋 Verifikasi ({daftarLaporan.length})
            </Text>
          </Pressable>
        </View>

        {pesan !== "" && <Text style={s.kotakPesan}>{pesan}</Text>}
        {memuat && (
          <ActivityIndicator color="#006160" style={{ marginVertical: 10 }} />
        )}

        {tabAktif === "gedung" && (
          <View>
            <View style={s.kartuForm}>
              <Text style={s.judulKartu}>
                {editId === null
                  ? "Input Informasi Gedung Baru"
                  : "Edit Informasi Gedung"}
              </Text>
              <Text style={s.label}>Nama Gedung / Fakultas *</Text>
              <TextInput
                style={s.input}
                placeholder="Contoh: Gedung Fakultas Teknik"
                value={namaGedung}
                onChangeText={setNamaGedung}
              />
              <Text style={s.label}>Zona / Lokasi Detail *</Text>
              <TextInput
                style={s.input}
                placeholder="Contoh: Zona Timur Kampus"
                value={lokasiZona}
                onChangeText={setLokasiZona}
              />
              <Text style={s.label}>Fasilitas Aksesibilitas *</Text>
              <TextInput
                style={s.input}
                placeholder="Contoh: Ramp, Lift, Toilet Aksesibel"
                value={fasilitas}
                onChangeText={setFasilitas}
              />
              <Text style={s.label}>Status Aksesibilitas *</Text>
              <View style={s.barisChip}>
                {["Ramah Penuh", "Akses Sebagian", "Ada Perbaikan"].map(
                  (st) => (
                    <Pressable
                      key={st}
                      style={[s.chip, status === st && s.chipAktif]}
                      onPress={() => setStatus(st)}
                    >
                      <Text style={[s.teksChip, status === st && s.teksPutih]}>
                        {st}
                      </Text>
                    </Pressable>
                  ),
                )}
              </View>
              <Text style={s.label}>Spesifikasi / Keterangan Teknis</Text>
              <TextInput
                style={[s.input, { height: 70 }]}
                placeholder="Detail kemiringan ramp, lokasi lift, dll."
                multiline
                value={keterangan}
                onChangeText={setKeterangan}
              />
              <View style={s.barisAksi}>
                <Pressable style={s.tombolSimpan} onPress={simpanGedung}>
                  <Text style={s.teksPutih}>
                    {editId === null
                      ? "Simpan ke Supabase"
                      : "Simpan Perubahan"}
                  </Text>
                </Pressable>
                {editId !== null && (
                  <Pressable style={s.tombolBatal} onPress={resetForm}>
                    <Text style={s.teksPutih}>Batal</Text>
                  </Pressable>
                )}
              </View>
            </View>

            {daftarGedung.map((item) => (
              <View key={item.id} style={s.kartuItem}>
                <View style={s.barisAntara}>
                  <Text style={s.namaItem}>{item.nama_gedung}</Text>
                  <Text style={s.badgeStatus}>{item.status}</Text>
                </View>
                <Text style={s.zonaItem}>📍 {item.lokasi_zona}</Text>
                <Text style={s.fasilitasItem}>♿ {item.fasilitas}</Text>
                <View style={s.barisAksi}>
                  <Pressable
                    style={s.btnEdit}
                    onPress={() => mulaiEditGedung(item)}
                  >
                    <Text style={s.teksPutih}>Ubah</Text>
                  </Pressable>
                  <Pressable
                    style={s.btnHapus}
                    onPress={() => hapusGedung(item)}
                  >
                    <Text style={s.teksPutih}>Hapus</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {tabAktif === "laporan" && (
          <View>
            {daftarLaporan.map((lap) => (
              <View key={lap.id} style={s.kartuItem}>
                <View style={s.barisAntara}>
                  <Text style={s.kodeLap}>{lap.kode_laporan}</Text>
                  <Text style={s.badgeStatus}>{lap.status_verifikasi}</Text>
                </View>
                <Text style={s.namaItem}>{lap.nama_gedung}</Text>
                <Text style={s.fasilitasItem}>
                  {lap.jenis_fasilitas} • {lap.kondisi}
                </Text>
                <Text style={s.ketItem}>"{lap.deskripsi}"</Text>
                <View style={s.barisChip}>
                  {["Menunggu", "Ditinjau", "Selesai"].map((st) => (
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
                          lap.status_verifikasi === st && s.teksPutih,
                        ]}
                      >
                        {st}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#F4F8F8" },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  badgeAdmin: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#006160",
    backgroundColor: "#D1FAE5",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
  },
  judulUtama: { fontSize: 22, fontWeight: "bold", color: "#0F2929" },
  tombolKeluar: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  teksKeluar: { color: "#991B1B", fontWeight: "bold", fontSize: 13 },
  barisTab: { flexDirection: "row", gap: 8, marginBottom: 14 },
  tab: {
    flex: 1,
    backgroundColor: "#E6F0F0",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  tabAktif: { backgroundColor: "#006160" },
  teksTab: { fontSize: 12, fontWeight: "bold", color: "#006160" },
  kotakPesan: {
    backgroundColor: "#D1FAE5",
    color: "#065F46",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 13,
    fontWeight: "600",
  },
  kartuForm: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "#006160",
    marginBottom: 18,
  },
  judulKartu: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#006160",
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1E3A3A",
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBDCDC",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#F9FCFC",
    marginBottom: 8,
  },
  barisChip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  chip: {
    backgroundColor: "#E6F0F0",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  chipAktif: { backgroundColor: "#006160" },
  teksChip: { fontSize: 12, color: "#006160", fontWeight: "600" },
  barisAksi: { flexDirection: "row", gap: 8, marginTop: 8 },
  tombolSimpan: {
    flex: 1,
    backgroundColor: "#006160",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  tombolBatal: {
    backgroundColor: "#64748B",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  kartuItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#DCE8E8",
  },
  barisAntara: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  namaItem: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F2929",
    marginVertical: 2,
  },
  kodeLap: { fontSize: 12, fontWeight: "bold", color: "#5C7373" },
  badgeStatus: {
    fontSize: 11,
    fontWeight: "bold",
    backgroundColor: "#FEF3C7",
    color: "#92400E",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  zonaItem: { fontSize: 12, color: "#5C7373", marginBottom: 4 },
  fasilitasItem: {
    fontSize: 13,
    color: "#006160",
    fontWeight: "600",
    marginBottom: 4,
  },
  ketItem: { fontSize: 12, color: "#4A6666", marginBottom: 6 },
  btnEdit: {
    backgroundColor: "#006160",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnHapus: {
    backgroundColor: "#DC2626",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  teksPutih: { color: "#FFFFFF", fontWeight: "bold", fontSize: 12 },
});
