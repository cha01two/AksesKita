import { Session } from "@supabase/supabase-js";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { supabase } from "../../lib/supabase";
import AuthScreen from "./login";

type Gedung = {
  id: number;
  nama_gedung: string;
  lokasi_zona: string;
  fasilitas: string;
  status: string;
  keterangan: string;
};

const KATEGORI_FASILITAS = [
  { label: "Semua", ikon: "✨", kunci: "" },
  { label: "Ramp", ikon: "♿", kunci: "ramp" },
  { label: "Lift", ikon: "🛗", kunci: "lift" },
  { label: "Toilet", ikon: "🚻", kunci: "toilet" },
  { label: "Tangga", ikon: "🪜", kunci: "tangga" },
  { label: "Jalur Pemandu", ikon: "🦯", kunci: "jalur" },
];

const ambilGedung = async () => {
  const { data, error } = await supabase
    .from("gedung_akses")
    .select("*")
    .order("nama_gedung", { ascending: true });

  if (error) return [];
  return (data || []) as Gedung[];
};

export default function JelajahScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [cekSesi, setCekSesi] = useState(true);
  const [data, setData] = useState<Gedung[]>([]);
  const [cari, setCari] = useState("");
  const [kategoriAktif, setKategoriAktif] = useState("");
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCekSesi(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      },
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const muatData = useCallback(async () => {
    setMemuat(true);
    const hasil = await ambilGedung();
    setData(hasil);
    setMemuat(false);
  }, []);

  useEffect(() => {
    if (!session) return;

    let aktif = true;

    const muat = async () => {
      const hasil = await ambilGedung();
      if (!aktif) return;
      setData(hasil);
      setMemuat(false);
    };

    muat();

    return () => {
      aktif = false;
    };
  }, [session]);

  if (cekSesi) {
    return (
      <View style={s.tengah}>
        <ActivityIndicator size="large" color="#006160" />
      </View>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  const kataKunci = cari.trim().toLowerCase();
  const dataTersaring = data.filter((item) => {
    const cocokCari =
      kataKunci === "" ||
      (item.nama_gedung || "").toLowerCase().includes(kataKunci) ||
      (item.lokasi_zona || "").toLowerCase().includes(kataKunci);
    const cocokFasilitas =
      kategoriAktif === "" ||
      (item.fasilitas || "").toLowerCase().includes(kategoriAktif);
    return cocokCari && cocokFasilitas;
  });

  const adaFilter = kataKunci !== "" || kategoriAktif !== "";

  return (
    <SafeAreaView style={s.layar}>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={dataTersaring}
        keyExtractor={(item) => String(item.id)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={s.topBar}>
              <View style={s.logoRow}>
                <View style={s.ikonLogo}>
                  <Text style={s.ikonLogoTeks}>🧭</Text>
                </View>
                <View>
                  <Text style={s.brandTeks}>Jelajah</Text>
                  <Text style={s.brandSub}>AksesKita</Text>
                </View>
              </View>

              <Pressable style={s.tombolRefresh} onPress={muatData}>
                <Text style={s.teksRefresh}>↻ Muat Ulang</Text>
              </Pressable>
            </View>

            <Text style={s.judulHalaman}>Jelajah Fasilitas Kampus</Text>
            <Text style={s.subJudul}>
              Temukan gedung sesuai fasilitas aksesibilitas yang kamu
              butuhkan.
            </Text>

            <TextInput
              style={s.inputCari}
              placeholder="🔍 Cari nama gedung atau zona kampus..."
              placeholderTextColor="#8AA3A3"
              value={cari}
              onChangeText={setCari}
            />

            <Text style={s.labelBagian}>Pilih Jenis Fasilitas</Text>

            <View style={s.gridKategori}>
              {KATEGORI_FASILITAS.map((kat) => (
                <Pressable
                  key={kat.label}
                  style={[
                    s.kartuKategori,
                    kategoriAktif === kat.kunci && s.kartuKategoriAktif,
                  ]}
                  onPress={() => setKategoriAktif(kat.kunci)}
                >
                  <Text style={s.ikonKategori}>{kat.ikon}</Text>
                  <Text
                    style={[
                      s.teksKategori,
                      kategoriAktif === kat.kunci &&
                        s.teksKategoriAktif,
                    ]}
                  >
                    {kat.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={s.barisJudulHasil}>
              <Text style={s.judulHasil}>
                Hasil Jelajah ({dataTersaring.length})
              </Text>

              {adaFilter && (
                <Pressable
                  onPress={() => {
                    setCari("");
                    setKategoriAktif("");
                  }}
                >
                  <Text style={s.teksReset}>Reset Filter</Text>
                </Pressable>
              )}
            </View>

            {memuat && (
              <ActivityIndicator
                color="#006160"
                style={{ marginVertical: 12 }}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          !memuat ? (
            <View style={s.kartuKosong}>
              <Text style={s.ikonKosong}>🧭</Text>
              <Text style={s.judulKosong}>Belum ada hasil</Text>
              <Text style={s.isiKosong}>
                Coba pilih jenis fasilitas lain atau ubah kata kunci
                pencarian.
              </Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => {
          const daftarFasilitas = (item.fasilitas || "")
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean);

          return (
            <View style={s.kartuGedung}>
              <View style={s.headerKartu}>
                <Text style={s.namaGedung}>{item.nama_gedung}</Text>

                <View
                  style={[
                    s.badgeStatus,
                    item.status === "Ramah Penuh"
                      ? s.badgeHijau
                      : item.status === "Akses Sebagian"
                        ? s.badgeKuning
                        : s.badgeMerah,
                  ]}
                >
                  <Text style={s.teksBadge}>{item.status}</Text>
                </View>
              </View>

              <Text style={s.zonaTeks}>📍 {item.lokasi_zona}</Text>

              <View style={s.barisPilFasilitas}>
                {daftarFasilitas.length > 0 ? (
                  daftarFasilitas.map((fasilitas, index) => (
                    <View
                      key={`${item.id}-${index}`}
                      style={s.pilFasilitas}
                    >
                      <Text style={s.teksPilFasilitas}>
                        ♿ {fasilitas}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={s.teksTanpaFasilitas}>
                    Belum ada data fasilitas
                  </Text>
                )}
              </View>

              {item.keterangan ? (
                <Text style={s.ketTeks}>{item.keterangan}</Text>
              ) : null}
            </View>
          );
        }}
      />

      <View style={s.bottomNav}>
        <Pressable style={s.navItem} onPress={() => router.push("/")}>
          <Text style={s.navIkon}>🏠</Text>
          <Text style={s.navTeks}>Beranda</Text>
        </Pressable>

        <Pressable style={s.navItem}>
          <Text style={[s.navIkon, { color: "#006160" }]}>🧭</Text>
          <Text
            style={[
              s.navTeks,
              { color: "#006160", fontWeight: "bold" },
            ]}
          >
            Jelajah
          </Text>
        </Pressable>

        <Pressable
          style={s.navItem}
          onPress={() => router.push("/laporan")}
        >
          <Text style={s.navIkon}>📋</Text>
          <Text style={s.navTeks}>Laporan</Text>
        </Pressable>

        <Pressable
          style={s.navItem}
          onPress={() => router.push("/profil")}
        >
          <Text style={s.navIkon}>👤</Text>
          <Text style={s.navTeks}>Profil</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#F4F8F8" },
  tengah: { flex: 1, justifyContent: "center", alignItems: "center" },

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

  judulHalaman: { fontSize: 22, fontWeight: "bold", color: "#0F2929" },
  subJudul: { fontSize: 13, color: "#5C7373", marginBottom: 14 },

  inputCari: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBDCDC",
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    fontSize: 14,
    color: "#0F2929",
  },

  labelBagian: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1E3A3A",
    marginBottom: 8,
  },
  gridKategori: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  kartuKategori: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE8E8",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  kartuKategoriAktif: {
    backgroundColor: "#006160",
    borderColor: "#006160",
  },
  ikonKategori: { fontSize: 16 },
  teksKategori: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1E3A3A",
    flexShrink: 1,
  },
  teksKategoriAktif: { color: "#FFFFFF" },

  barisJudulHasil: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  judulHasil: { fontSize: 16, fontWeight: "bold", color: "#0F2929" },
  teksReset: { fontSize: 12, fontWeight: "bold", color: "#006160" },

  kartuGedung: {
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
  namaGedung: {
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
  teksBadge: { fontSize: 11, fontWeight: "bold", color: "#1F2937" },
  zonaTeks: { fontSize: 12, color: "#5C7373", marginBottom: 10 },

  barisPilFasilitas: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  pilFasilitas: {
    backgroundColor: "#F0F7F7",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D6E8E8",
  },
  teksPilFasilitas: {
    fontSize: 12,
    color: "#006160",
    fontWeight: "600",
  },
  teksTanpaFasilitas: { fontSize: 12, color: "#5C7373" },
  ketTeks: {
    fontSize: 12,
    color: "#4A6666",
    lineHeight: 17,
    fontStyle: "italic",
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
});
