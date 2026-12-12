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
      router.replace("/");
    };
    if (Platform.OS === "web") {
      if (window.confirm("Keluar dari akun AksesKita?")) keluar();
    } else {
      Alert.alert("Keluar Akun", "Yakin ingin keluar?", [
        { text: "Batal", style: "cancel" },
        { text: "Keluar", style: "destructive", onPress: keluar },
      ]);
    }
  };

  if (modePanduan) {
    return (
      <SafeAreaView style={s.layar}>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={s.headerBar}>
            <Pressable onPress={() => setModePanduan(false)}><Text style={s.linkKembali}>← Profil</Text></Pressable>
            <Text style={s.judulHeader}>Panduan Aksesibilitas</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={s.bannerPanduan}>
            <Text style={s.judulBanner}>Arti Indikator Status Kampus</Text>
            <Text style={s.isiBanner}>Pahami arti label sebelum merencanakan mobilitas kampus.</Text>
          </View>
          <View style={s.kartu}><Text style={[s.judulKartu, { color: "#065F46" }]}>● Ramah Penuh</Text><Text style={s.subInfo}>Seluruh akses utama seperti ramp, lift, dan toilet aksesibel aktif dan sesuai standar.</Text></View>
          <View style={s.kartu}><Text style={[s.judulKartu, { color: "#92400E" }]}>● Akses Sebagian</Text><Text style={s.subInfo}>Sebagian fasilitas tersedia, namun ada bagian tertentu yang masih terbatas.</Text></View>
          <View style={s.kartu}><Text style={[s.judulKartu, { color: "#991B1B" }]}>● Ada Perbaikan</Text><Text style={s.subInfo}>Fasilitas sedang mengalami kendala teknis atau dalam tahap pemeliharaan.</Text></View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.layar}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={s.judulHeader}>Profil</Text>
        <View style={[s.kartu, { marginTop: 12 }]}>
          <Text style={[s.namaProfil, teksBesar && { fontSize: 22 }]}>{namaUser}</Text>
          <Text style={s.emailProfil}>{emailUser}</Text>
          <View style={s.badgeVerif}><Text style={s.teksVerif}>✓ Mahasiswa Terverifikasi</Text></View>
        </View>

        <View style={s.kartu}>
          <View style={s.barisAntara}>
            <View style={{ flex: 1 }}>
              <Text style={s.judulKartu}>Tt Teks Ramah Baca</Text>
              <Text style={s.subInfo}>Perbesar ukuran teks profil</Text>
            </View>
            <Switch value={teksBesar} onValueChange={setTeksBesar} trackColor={{ true: "#006160", false: "#CBDCDC" }} />
          </View>
        </View>

        <View style={s.kartu}>
          <Pressable style={s.itemMenu} onPress={() => router.push("/laporan")}>
            <Text style={s.judulKartu}>📋 Laporan Saya</Text>
            <Text style={s.panah}>›</Text>
          </Pressable>
          <View style={s.garis} />
          <Pressable style={s.itemMenu} onPress={() => setModePanduan(true)}>
            <Text style={s.judulKartu}>📖 Panduan Aksesibilitas</Text>
            <Text style={s.panah}>›</Text>
          </Pressable>
        </View>

        <Pressable style={s.tombolLogout} onPress={handleLogout}>
          <Text style={s.teksLogout}>🚪 Keluar dari Akun</Text>
        </Pressable>
      </ScrollView>

      {/* BOTTOM NAVIGATION BAR */}
      <View style={s.bottomNav}>
        <Pressable style={s.navItem} onPress={() => router.push("/")}>
          <Text style={s.navIkon}>🏠</Text>
          <Text style={s.navTeks}>Beranda</Text>
        </Pressable>
        <Pressable style={s.navItem} onPress={() => router.push("/")}>
          <Text style={s.navIkon}>🧭</Text>
          <Text style={s.navTeks}>Jelajah</Text>
        </Pressable>
        <Pressable style={s.navItem} onPress={() => router.push("/laporan")}>
          <Text style={s.navIkon}>📋</Text>
          <Text style={s.navTeks}>Laporan</Text>
        </Pressable>
        <Pressable style={s.navItem}>
          <Text style={[s.navIkon, { color: "#006160" }]}>👤</Text>
          <Text style={[s.navTeks, { color: "#006160", fontWeight: "bold" }]}>Profil</Text>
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
  kartu: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#DCE8E8" },
  namaProfil: { fontSize: 18, fontWeight: "bold", color: "#0F2929" },
  emailProfil: { fontSize: 13, color: "#5C7373", marginVertical: 4 },
  badgeVerif: { alignSelf: "flex-start", backgroundColor: "#D1FAE5", paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, marginTop: 4 },
  teksVerif: { fontSize: 11, color: "#065F46", fontWeight: "bold" },
  barisAntara: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  judulKartu: { fontSize: 15, fontWeight: "bold", color: "#0F2929" },
  subInfo: { fontSize: 12, color: "#5C7373", marginTop: 4 },
  itemMenu: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8 },
  panah: { fontSize: 20, color: "#006160", fontWeight: "bold" },
  garis: { height: 1, backgroundColor: "#E6F0F0", marginVertical: 6 },
  tombolLogout: { backgroundColor: "#FEE2E2", paddingVertical: 14, borderRadius: 12, alignItems: "center", borderWidth: 1, borderColor: "#FCA5A5", marginTop: 8 },
  teksLogout: { color: "#991B1B", fontWeight: "bold", fontSize: 14 },
  bannerPanduan: { backgroundColor: "#006160", borderRadius: 14, padding: 16, marginBottom: 14 },
  judulBanner: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  isiBanner: { color: "#D1ECEC", fontSize: 12, marginTop: 4 },
  bottomNav: { flexDirection: "row", backgroundColor: "#FFFFFF", borderTopWidth: 1, borderTopColor: "#DCE8E8", paddingVertical: 10 },
  navItem: { flex: 1, alignItems: "center" },
  navIkon: { fontSize: 18, color: "#64748B" },
  navTeks: { fontSize: 11, color: "#64748B", marginTop: 2 },
});