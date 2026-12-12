import React, { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { supabase } from "../../lib/supabase";

type ModeLayar = "welcome" | "login" | "register" | "forgot";

export default function AuthScreen() {
  const [mode, setMode] = useState<ModeLayar>("welcome");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");
  const [setujuSyarat, setSetujuSyarat] = useState(false);
  const [loading, setLoading] = useState(false);

  const [pesan, setPesan] = useState<{
    tipe: "error" | "sukses";
    teks: string;
  } | null>(null);

  const gantiMode = (modeBaru: ModeLayar) => {
    setPesan(null);
    setMode(modeBaru);
  };

  // LOGIN
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setPesan({
        tipe: "error",
        teks: "Email dan kata sandi wajib diisi.",
      });
      return;
    }

    setLoading(true);
    setPesan(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setPesan({
          tipe: "error",
          teks: "Gagal masuk: " + error.message,
        });
      } else {
        setPesan({
          tipe: "sukses",
          teks: "Berhasil masuk ke AksesKita.",
        });
      }
    } catch {
      setPesan({
        tipe: "error",
        teks: "Terjadi kesalahan koneksi. Coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  // REGISTER
  const handleRegister = async () => {
    if (!namaLengkap.trim() || !email.trim() || !password.trim()) {
      setPesan({
        tipe: "error",
        teks: "Semua kolom wajib diisi.",
      });
      return;
    }

    if (password.length < 8) {
      setPesan({
        tipe: "error",
        teks: "Kata sandi minimal 8 karakter.",
      });
      return;
    }

    if (password !== konfirmasiPassword) {
      setPesan({
        tipe: "error",
        teks: "Konfirmasi kata sandi tidak cocok.",
      });
      return;
    }

    if (!setujuSyarat) {
      setPesan({
        tipe: "error",
        teks: "Centang persetujuan Syarat & Ketentuan.",
      });
      return;
    }

    setLoading(true);
    setPesan(null);

    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            nama_lengkap: namaLengkap.trim(),
          },
        },
      });

      if (error) {
        setPesan({
          tipe: "error",
          teks: "Gagal mendaftar: " + error.message,
        });
      } else {
        setPesan({
          tipe: "sukses",
          teks: "Akun berhasil dibuat! Silakan masuk.",
        });

        setPassword("");
        setKonfirmasiPassword("");
        setMode("login");
      }
    } catch {
      setPesan({
        tipe: "error",
        teks: "Terjadi kesalahan koneksi. Coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  // LUPA PASSWORD
  const handleLupaPassword = async () => {
    if (!email.trim()) {
      setPesan({
        tipe: "error",
        teks: "Masukkan email yang terdaftar.",
      });
      return;
    }

    setLoading(true);
    setPesan(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim()
      );

      if (error) {
        setPesan({
          tipe: "error",
          teks: error.message,
        });
      } else {
        setPesan({
          tipe: "sukses",
          teks: "Petunjuk pemulihan dikirim ke email Anda.",
        });
      }
    } catch {
      setPesan({
        tipe: "error",
        teks: "Terjadi kesalahan koneksi. Coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={s.layar}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={s.kontainer}>
        {/* HEADER */}
        <View style={s.header}>
          {mode !== "welcome" && (
            <Pressable
              style={s.tombolKembali}
              onPress={() => gantiMode("welcome")}
            >
              <Text style={s.teksKembali}>←</Text>
            </Pressable>
          )}

          <View style={s.badgeLogo}>
            <View style={s.ikonKotak}>
              <Text style={s.ikonTeks}>♿</Text>
            </View>

            <Text style={s.namaApp}>AksesKita</Text>
          </View>
        </View>

        {/* PESAN */}
        {pesan && (
          <View
            style={[
              s.kotakPesan,
              pesan.tipe === "error"
                ? s.pesanError
                : s.pesanSukses,
            ]}
          >
            <Text
              style={
                pesan.tipe === "error"
                  ? s.teksError
                  : s.teksSukses
              }
            >
              {pesan.teks}
            </Text>
          </View>
        )}

        {/* HALAMAN WELCOME */}
        {mode === "welcome" && (
          <View style={s.kartuUtama}>
            <View style={s.bannerIlustrasi}>
              <Text style={s.badgeKampus}>
                • Kampus Inklusif Terpadu
              </Text>

              <Text style={s.teksIlustrasi}>
                🏛️ Gedung Ramah Disabilitas
              </Text>
            </View>

            <Text style={s.judul}>
              Kenali Aksesibilitas Kampusmu
            </Text>

            <Text style={s.subjudul}>
              Temukan informasi aksesibilitas kampus untuk
              membantu merencanakan kunjungan dengan lebih nyaman.
            </Text>

            <View style={s.gridFitur}>
              <View style={s.chipFitur}>
                <Text style={s.teksChip}>♿ Ramp Terstandar</Text>
              </View>

              <View style={s.chipFitur}>
                <Text style={s.teksChip}>🛗 Lift Gedung</Text>
              </View>

              <View style={s.chipFitur}>
                <Text style={s.teksChip}>🚻 Toilet Aksesibel</Text>
              </View>

              <View style={s.chipFitur}>
                <Text style={s.teksChip}>🦯 Jalur Pemandu</Text>
              </View>
            </View>

            <Pressable
              style={s.tombolPrimer}
              onPress={() => gantiMode("login")}
            >
              <Text style={s.teksTombolPrimer}>Masuk →</Text>
            </Pressable>

            <Pressable
              style={s.tombolSekunder}
              onPress={() => gantiMode("register")}
            >
              <Text style={s.teksTombolSekunder}>
                Buat Akun Baru
              </Text>
            </Pressable>
          </View>
        )}

        {/* HALAMAN LOGIN */}
        {mode === "login" && (
          <View style={s.kartuUtama}>
            <Text style={s.judul}>
              Selamat Datang Kembali
            </Text>

            <Text style={s.subjudul}>
              Masuk untuk memantau fasilitas atau mengelola laporan.
            </Text>

            <Text style={s.label}>Email Kampus / Admin</Text>

            <TextInput
              style={s.input}
              placeholder="nama@kampus.ac.id"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <View style={s.barisLabel}>
              <Text style={s.label}>Kata Sandi</Text>

              <Pressable onPress={() => gantiMode("forgot")}>
                <Text style={s.linkTeks}>Lupa Password?</Text>
              </Pressable>
            </View>

            <TextInput
              style={s.input}
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <Pressable
              style={s.tombolPrimer}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={s.teksTombolPrimer}>
                  Masuk →
                </Text>
              )}
            </Pressable>

            <View style={s.footerLink}>
              <Text style={s.teksAbu}>
                Belum punya akun?{" "}
              </Text>

              <Pressable onPress={() => gantiMode("register")}>
                <Text style={s.linkTeks}>Daftar</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* HALAMAN REGISTER */}
        {mode === "register" && (
          <View style={s.kartuUtama}>
            <Text style={s.judul}>
              Buat Akun AksesKita
            </Text>

            <Text style={s.subjudul}>
              Bergabung bersama komunitas kampus inklusif.
            </Text>

            <Text style={s.label}>Nama Lengkap</Text>

            <TextInput
              style={s.input}
              placeholder="Contoh: Budi Santoso"
              value={namaLengkap}
              onChangeText={setNamaLengkap}
            />

            <Text style={s.label}>Email</Text>

            <TextInput
              style={s.input}
              placeholder="email@kampus.ac.id"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={s.label}>Kata Sandi</Text>

            <TextInput
              style={s.input}
              placeholder="Minimal 8 karakter"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <Text style={s.label}>
              Konfirmasi Kata Sandi
            </Text>

            <TextInput
              style={s.input}
              placeholder="Ulangi kata sandi"
              value={konfirmasiPassword}
              onChangeText={setKonfirmasiPassword}
              secureTextEntry
            />

            <Pressable
              style={s.barisCheckbox}
              onPress={() => setSetujuSyarat(!setujuSyarat)}
            >
              <View
                style={[
                  s.kotakCek,
                  setujuSyarat && s.kotakCekAktif,
                ]}
              >
                {setujuSyarat && (
                  <Text style={s.tandaCek}>✓</Text>
                )}
              </View>

              <Text style={s.teksCheckbox}>
                Saya menyetujui Syarat & Ketentuan AksesKita.
              </Text>
            </Pressable>

            <Pressable
              style={s.tombolPrimer}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={s.teksTombolPrimer}>
                  Buat Akun →
                </Text>
              )}
            </Pressable>

            <View style={s.footerLink}>
              <Text style={s.teksAbu}>
                Sudah punya akun?{" "}
              </Text>

              <Pressable onPress={() => gantiMode("login")}>
                <Text style={s.linkTeks}>Masuk</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* HALAMAN FORGOT PASSWORD */}
        {mode === "forgot" && (
          <View style={s.kartuUtama}>
            <Text style={s.judul}>Lupa Password?</Text>

            <Text style={s.subjudul}>
              Masukkan email terdaftar untuk pemulihan akun.
            </Text>

            <Text style={s.label}>Email Terdaftar</Text>

            <TextInput
              style={s.input}
              placeholder="mahasiswa@kampus.ac.id"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Pressable
              style={s.tombolPrimer}
              onPress={handleLupaPassword}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={s.teksTombolPrimer}>
                  Kirim Petunjuk →
                </Text>
              )}
            </Pressable>

            <Pressable
              style={s.footerLink}
              onPress={() => gantiMode("login")}
            >
              <Text style={s.linkTeks}>
                ← Kembali ke Login
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// STYLE
const s = StyleSheet.create({
  layar: {
    flex: 1,
    backgroundColor: "#F4F8F8",
  },

  kontainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: "center",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  tombolKembali: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E6F0F0",
    alignItems: "center",
    justifyContent: "center",
  },

  teksKembali: {
    fontSize: 18,
    color: "#006160",
    fontWeight: "bold",
  },

  badgeLogo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  ikonKotak: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#006160",
    alignItems: "center",
    justifyContent: "center",
  },

  ikonTeks: {
    color: "#FFFFFF",
    fontSize: 16,
  },

  namaApp: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#006160",
  },

  kartuUtama: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#DCE8E8",
  },

  bannerIlustrasi: {
    backgroundColor: "#E0F2F1",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
  },

  badgeKampus: {
    fontSize: 12,
    color: "#006160",
    fontWeight: "600",
    marginBottom: 8,
  },

  teksIlustrasi: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#004D40",
  },

  judul: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0F2929",
    marginBottom: 6,
  },

  subjudul: {
    fontSize: 13,
    color: "#5C7373",
    marginBottom: 18,
    lineHeight: 18,
  },

  gridFitur: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },

  chipFitur: {
    backgroundColor: "#F0F7F7",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    width: "48%",
  },

  teksChip: {
    fontSize: 12,
    color: "#006160",
    fontWeight: "600",
  },

  barisLabel: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1E3A3A",
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: "#CBDCDC",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#F9FCFC",
    marginBottom: 14,
    fontSize: 14,
  },

  tombolPrimer: {
    backgroundColor: "#006160",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 12,
  },

  teksTombolPrimer: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },

  tombolSekunder: {
    backgroundColor: "#E6F0F0",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  teksTombolSekunder: {
    color: "#006160",
    fontWeight: "bold",
    fontSize: 15,
  },

  barisCheckbox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },

  kotakCek: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: "#006160",
    alignItems: "center",
    justifyContent: "center",
  },

  kotakCekAktif: {
    backgroundColor: "#006160",
  },

  tandaCek: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },

  teksCheckbox: {
    flex: 1,
    fontSize: 12,
    color: "#5C7373",
  },

  footerLink: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },

  teksAbu: {
    fontSize: 13,
    color: "#5C7373",
  },

  linkTeks: {
    fontSize: 13,
    color: "#006160",
    fontWeight: "bold",
  },

  kotakPesan: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
  },

  pesanError: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },

  pesanSukses: {
    backgroundColor: "#D1FAE5",
    borderWidth: 1,
    borderColor: "#6EE7B7",
  },

  teksError: {
    color: "#991B1B",
    fontSize: 13,
  },

  teksSukses: {
    color: "#065F46",
    fontSize: 13,
  },
});