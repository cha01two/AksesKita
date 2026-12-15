import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";
import { supabase } from "../../lib/supabase";

export default function ProfilScreen() {
  const [modePanduan, setModePanduan] = useState(false);
  const [namaUser, setNamaUser] = useState("Mahasiswa Kampus");
  const [emailUser, setEmailUser] = useState("mahasiswa@kampus.ac.id");
  const [teksBesar, setTeksBesar] = useState(false);

  const [cek1, setCek1] = useState(false);
  const [cek2, setCek2] = useState(false);
  const [cek3, setCek3] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setEmailUser(data.user.email || "");
        const metaNama = data.user.user_metadata?.nama_lengkap;
        if (metaNama) setNamaUser(metaNama);
      }
    });
  }, []);

  const handleLogout = async () => {
    const keluar = async () => {
      await supabase.auth.signOut();
      router.replace("/" as never);
    };

    if (Platform.OS === "web") {
      if (window.confirm("Keluar dari akun AksesKita?")) keluar();
    } else {
      Alert.alert("Keluar Akun", "Yakin ingin keluar dari akun AksesKita?", [
        { text: "Batal", style: "cancel" },
        { text: "Keluar", style: "destructive", onPress: keluar },
      ]);
    }
  };

  const inisial = namaUser
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  if (modePanduan) {
    const jumlahCek = [cek1, cek2, cek3].filter(Boolean).length;

    return (
      <SafeAreaView style={s.layar}>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={s.headerBar}>
            <Pressable onPress={() => setModePanduan(false)}>
              <Text style={s.linkKembali}>← Profil</Text>
            </Pressable>
            <Text style={s.judulHeader}>Panduan Aksesibilitas</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={s.bannerPanduan}>
            <Text style={s.badgeKecil}>♿ Edukasi Inklusi Kampus</Text>
            <Text style={s.judulBanner}>Panduan Aksesibilitas</Text>
            <Text style={s.isiBanner}>
              Panduan memahami status fasilitas & pengiriman laporan yang
              bertanggung jawab untuk kampus ramah semua.
            </Text>
          </View>

          <Text style={s.subJudulSection}>Arti Status Fasilitas Kampus</Text>

          <View style={s.kartuStatus}>
            <Text style={[s.judulStatus, { color: "#065F46" }]}>
              ● Tersedia (Siap Pakai)
            </Text>
            <Text style={s.ketStatus}>
              Fasilitas tercatat ada, aktif, dan dapat digunakan secara optimal
              sesuai standar aksesibilitas.
            </Text>
          </View>

          <View style={s.kartuStatus}>
            <Text style={[s.judulStatus, { color: "#991B1B" }]}>
              ● Tidak Tersedia (Non-Fasilitas)
            </Text>
            <Text style={s.ketStatus}>
              Fasilitas memang belum dibangun atau tidak tersedia di titik
              gedung tersebut.
            </Text>
          </View>

          <View style={s.kartuStatus}>
            <Text style={[s.judulStatus, { color: "#92400E" }]}>
              ● Tidak Berfungsi (Perbaikan)
            </Text>
            <Text style={s.ketStatus}>
              Fasilitas secara fisik ada (misal lift atau pintu otomatis), namun
              sedang mengalami kendala teknis.
            </Text>
          </View>

          <View style={s.kartuStatus}>
            <Text style={[s.judulStatus, { color: "#1E40AF" }]}>
              ● Belum Diketahui (Menunggu Survei)
            </Text>
            <Text style={s.ketStatus}>
              Informasi data fasilitas belum selesai disurvei dan sedang
              menunggu validasi tim relawan kampus.
            </Text>
          </View>

          <Text style={s.subJudulSection}>
            Panduan Pelaporan yang Bertanggung Jawab
          </Text>
          <View style={s.kartu}>
            <Text style={s.poinEtika}>
              1. Spesifikasikan Lokasi Gedung (lantai, sayap timur/barat, atau
              pintu masuk).
            </Text>
            <Text style={s.poinEtika}>
              2. Foto Jelas & Jaga Privasi (fokus pada fasilitas, tidak
              menampilkan wajah orang lain).
            </Text>
            <Text style={s.poinEtika}>
              3. Deskripsi Faktual & Objektif tanpa dugaan berlebihan.
            </Text>
            <Text style={s.poinEtika}>
              4. Peninjauan Tim Verifikator sebelum status publik diperbarui.
            </Text>
          </View>

          <View style={s.kartu}>
            <View style={s.barisAntara}>
              <Text style={s.judulKartu}>Cek Kesiapan Anda</Text>
              <Text style={s.badgeKode}>{jumlahCek}/3 Terpenuhi</Text>
            </View>

            <Pressable style={s.barisCek} onPress={() => setCek1(!cek1)}>
              <Text style={s.kotakCek}>{cek1 ? "☑" : "☐"}</Text>
              <Text style={s.teksCek}>
                Saya berada di lokasi atau mengingat persis letak fasilitas
              </Text>
            </Pressable>

            <Pressable style={s.barisCek} onPress={() => setCek2(!cek2)}>
              <Text style={s.kotakCek}>{cek2 ? "☑" : "☐"}</Text>
              <Text style={s.teksCek}>
                Foto pendukung tidak melanggar privasi orang lain
              </Text>
            </Pressable>

            <Pressable style={s.barisCek} onPress={() => setCek3(!cek3)}>
              <Text style={s.kotakCek}>{cek3 ? "☑" : "☐"}</Text>
              <Text style={s.teksCek}>
                Uraian laporan ditulis santun, netral, dan faktual
              </Text>
            </Pressable>

            <Pressable
              style={s.tombolUtama}
              onPress={() => {
                setModePanduan(false);
                router.push("/laporan" as never);
              }}
            >
              <Text style={s.teksPutih}>📋 Mulai Buat Laporan</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.layar}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={s.judulHeader}>Profil</Text>

        <View style={[s.kartu, { marginTop: 12 }]}>
          <View style={s.barisProfil}>
            <View style={s.avatar}>
              <Text style={s.teksAvatar}>{inisial || "AK"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.namaProfil, teksBesar && { fontSize: 21 }]}>
                {namaUser}
              </Text>
              <Text style={s.emailProfil}>{emailUser}</Text>
              <View style={s.badgeVerif}>
                <Text style={s.teksVerif}>✓ Mahasiswa Terverifikasi</Text>
              </View>
            </View>
          </View>

          <View style={s.kotakPrivasi}>
            <Text style={s.teksPrivasi}>
              🔒 Komitmen Privasi: Kita menjaga kerahasiaan aktivitas Anda dan
              tidak mengumpulkan riwayat medis.
            </Text>
          </View>
        </View>

        <View style={s.kartu}>
          <View style={s.barisAntara}>
            <View style={{ flex: 1 }}>
              <Text style={s.judulKartu}>Tt Teks Ramah Baca</Text>
              <Text style={s.subInfo}>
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

        <Text style={s.subJudulSection}>LAYANAN & PANDUAN</Text>
        <View style={s.kartuMenu}>
          <Pressable
            style={s.itemMenu}
            onPress={() => router.push("/laporan" as never)}
          >
            <View>
              <Text style={s.judulMenu}>📋 Laporan Saya</Text>
              <Text style={s.subInfo}>
                Pantau status pelaporan fasilitas Anda
              </Text>
            </View>
            <Text style={s.panah}>›</Text>
          </Pressable>

          <View style={s.garis} />

          <Pressable style={s.itemMenu} onPress={() => setModePanduan(true)}>
            <View>
              <Text style={s.judulMenu}>📖 Panduan Aksesibilitas</Text>
              <Text style={s.subInfo}>
                Arti simbol status & etika pelaporan kampus
              </Text>
            </View>
            <Text style={s.panah}>›</Text>
          </Pressable>
        </View>

        <Pressable style={s.tombolLogout} onPress={handleLogout}>
          <Text style={s.teksLogout}>🚪 Keluar dari Akun</Text>
        </Pressable>
      </ScrollView>

      <View style={s.bottomNav}>
        <Pressable style={s.navItem} onPress={() => router.push("/" as never)}>
          <Text style={s.navIkon}>🏠</Text>
          <Text style={s.navTeks}>Beranda</Text>
        </Pressable>
        <Pressable
          style={s.navItem}
          onPress={() => router.push("/jelajah" as never)}
        >
          <Text style={s.navIkon}>🧭</Text>
          <Text style={s.navTeks}>Jelajah</Text>
        </Pressable>
        <Pressable
          style={s.navItem}
          onPress={() => router.push("/laporan" as never)}
        >
          <Text style={s.navIkon}>📋</Text>
          <Text style={s.navTeks}>Laporan</Text>
        </Pressable>
        <Pressable style={s.navItem}>
          <Text style={[s.navIkon, { color: "#006160" }]}>👤</Text>
          <Text style={[s.navTeks, { color: "#006160", fontWeight: "bold" }]}>
            Profil
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#F4F8F8" },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  judulHeader: { fontSize: 18, fontWeight: "bold", color: "#0F2929" },
  linkKembali: { color: "#006160", fontWeight: "bold", fontSize: 14 },
  kartu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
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
  kotakPrivasi: { backgroundColor: "#F0F7F7", padding: 10, borderRadius: 8 },
  teksPrivasi: { fontSize: 12, color: "#334E4E", lineHeight: 17 },
  barisAntara: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  judulKartu: { fontSize: 15, fontWeight: "bold", color: "#0F2929" },
  subInfo: { fontSize: 12, color: "#5C7373", marginTop: 2 },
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
  garis: { height: 1, backgroundColor: "#E6F0F0", marginHorizontal: 16 },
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
  bannerPanduan: {
    backgroundColor: "#006160",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  badgeKecil: {
    color: "#A7F3D0",
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 4,
  },
  judulBanner: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  isiBanner: { color: "#D1ECEC", fontSize: 12, marginTop: 4, lineHeight: 18 },
  kartuStatus: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#DCE8E8",
  },
  judulStatus: { fontSize: 14, fontWeight: "bold", marginBottom: 4 },
  ketStatus: { fontSize: 12, color: "#4A6666", lineHeight: 17 },
  poinEtika: {
    fontSize: 13,
    color: "#1E3A3A",
    marginBottom: 8,
    lineHeight: 18,
  },
  badgeKode: {
    backgroundColor: "#E6F0F0",
    color: "#006160",
    fontSize: 11,
    fontWeight: "bold",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  barisCek: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  kotakCek: { fontSize: 18, color: "#006160" },
  teksCek: { flex: 1, fontSize: 12, color: "#334E4E" },
  tombolUtama: {
    backgroundColor: "#006160",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },
  teksPutih: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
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
