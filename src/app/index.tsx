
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
import AdminScreen from "./admin";
import AuthScreen from "./login";

type Gedung = {
  id: number;
  nama_gedung: string;
  lokasi_zona: string;
  fasilitas: string;
  status: string;
  keterangan: string;
};

export default function Index() {
  const [session, setSession] = useState<Session | null>(null);
  const [cekSesi, setCekSesi] = useState(true);
  const [data, setData] = useState<Gedung[]>([]);
  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCekSesi(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const muatData = useCallback(async () => {
    if (!session) return;

    setMemuat(true);

    const { data, error } = await supabase
      .from("gedung_akses")
      .select("*")
      .order("id", { ascending: false });

    if (!error && data) {
      setData(data as Gedung[]);
    }

    setMemuat(false);
  }, [session]);

  useEffect(() => {
    if (session) muatData();
  }, [session, muatData]);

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

  // PEMISAH HALAMAN ADMIN VS USER
  if (session.user.email === "admin@akseskita.ac.id") {
    return <AdminScreen />;
  }

  const dataTersaring = data.filter((item) => {
    const cocokCari =
      item.nama_gedung.toLowerCase().includes(cari.toLowerCase()) ||
      item.fasilitas.toLowerCase().includes(cari.toLowerCase()) ||
      item.lokasi_zona.toLowerCase().includes(cari.toLowerCase());

    const cocokStatus =
      filterStatus === "Semua" || item.status === filterStatus;

    return cocokCari && cocokStatus;
  });

  return (
    <SafeAreaView style={s.layar}>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={dataTersaring}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View>
            <View style={s.topBar}>
              <View style={s.logoRow}>
                <View style={s.ikonLogo}>
                  <Text style={{ color: "#fff" }}>♿</Text>
                </View>
                <Text style={s.brandTeks}>AksesKita</Text>
              </View>

              <Pressable style={s.tombolRefresh} onPress={muatData}>
                <Text style={s.teksRefresh}>↻ Muat Ulang</Text>
              </Pressable>
            </View>

            <Text style={s.sapaan}>Halo, Mahasiswa Kampus 👋</Text>
            <Text style={s.subSapaan}>
              Jelajahi informasi aksesibilitas gedung kampus yang terverifikasi.
            </Text>

            <TextInput
              style={s.inputCari}
              placeholder="🔍 Cari gedung atau fasilitas (Ramp, Lift, Toilet)..."
              value={cari}
              onChangeText={setCari}
            />

            <View style={s.barisFilter}>
              {["Semua", "Ramah Penuh", "Akses Sebagian", "Ada Perbaikan"].map(
                (st) => (
                  <Pressable
                    key={st}
                    style={[
                      s.chip,
                      filterStatus === st && s.chipAktif,
                    ]}
                    onPress={() => setFilterStatus(st)}
                  >
                    <Text
                      style={[
                        s.teksChip,
                        filterStatus === st && s.teksChipAktif,
                      ]}
                    >
                      {st}
                    </Text>
                  </Pressable>
                )
              )}
            </View>

            <View style={s.bannerLapor}>
              <View style={{ flex: 1 }}>
                <Text style={s.judulBanner}>
                  Menemukan Fasilitas Rusak?
                </Text>
                <Text style={s.isiBanner}>
                  Laporkan kondisi lapangan agar segera ditinjau Admin Sarpras.
                </Text>
              </View>

              <Pressable
                style={s.tombolLapor}
                onPress={() => router.push("/laporan")}
              >
                <Text style={s.teksTombolLapor}>+ Laporkan</Text>
              </Pressable>
            </View>

            <Text style={s.judulDaftar}>
              Info Gedung Kampus ({dataTersaring.length})
            </Text>

            {memuat && (
              <ActivityIndicator
                color="#006160"
                style={{ marginVertical: 12 }}
              />
            )}
          </View>
        }
        renderItem={({ item }) => (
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

            <View style={s.kotakFasilitas}>
              <Text style={s.teksFasilitas}>
                ♿ Fasilitas: {item.fasilitas}
              </Text>
            </View>

            {item.keterangan ? (
              <Text style={s.ketTeks}>{item.keterangan}</Text>
            ) : null}
          </View>
        )}
      />

      {/* BOTTOM NAVIGATION BAR */}
      <View style={s.bottomNav}>
        <Pressable style={s.navItem}>
          <Text style={[s.navIkon, { color: "#006160" }]}>🏠</Text>
          <Text style={[s.navTeks, { color: "#006160", fontWeight: "bold" }]}>
            Beranda
          </Text>
        </Pressable>

        <Pressable
          style={s.navItem}
          onPress={() => router.push("/jelajah")}
        >
          <Text style={s.navIkon}>🧭</Text>
          <Text style={s.navTeks}>Jelajah</Text>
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
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#006160",
    alignItems: "center",
    justifyContent: "center",
  },
  brandTeks: { fontSize: 18, fontWeight: "bold", color: "#006160" },
  tombolRefresh: {
    backgroundColor: "#E6F0F0",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  teksRefresh: { color: "#006160", fontWeight: "bold", fontSize: 12 },
  sapaan: { fontSize: 22, fontWeight: "bold", color: "#0F2929" },
  subSapaan: { fontSize: 13, color: "#5C7373", marginBottom: 14 },
  inputCari: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBDCDC",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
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
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  chipAktif: { backgroundColor: "#006160" },
  teksChip: { fontSize: 12, color: "#006160", fontWeight: "600" },
  teksChipAktif: { color: "#FFFFFF" },
  bannerLapor: {
    backgroundColor: "#006160",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  judulBanner: { color: "#FFFFFF", fontWeight: "bold", fontSize: 15 },
  isiBanner: { color: "#D1ECEC", fontSize: 12, marginTop: 2 },
  tombolLapor: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  teksTombolLapor: { color: "#006160", fontWeight: "bold", fontSize: 12 },
  judulDaftar: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F2929",
    marginBottom: 10,
  },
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
  namaGedung: { flex: 1, fontSize: 16, fontWeight: "bold", color: "#0F2929" },
  badgeStatus: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6 },
  badgeHijau: { backgroundColor: "#D1FAE5" },
  badgeKuning: { backgroundColor: "#FEF3C7" },
  badgeMerah: { backgroundColor: "#FEE2E2" },
  teksBadge: { fontSize: 11, fontWeight: "bold", color: "#1F2937" },
  zonaTeks: { fontSize: 12, color: "#5C7373", marginBottom: 8 },
  kotakFasilitas: {
    backgroundColor: "#F0F7F7",
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  teksFasilitas: { fontSize: 13, color: "#006160", fontWeight: "600" },
  ketTeks: { fontSize: 12, color: "#4A6666" },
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
