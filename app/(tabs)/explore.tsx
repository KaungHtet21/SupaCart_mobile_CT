import { useEffect, useMemo, useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/src/lib/api";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

type Membership = {
  id: string;
  status: string;
  paymentStatus: string;
  endDate?: string;
};
type QrInit = { token: string; url: string; expiresAt: string };

export default function TabTwoScreen() {
  const user = useSelector((state: any) => state?.user);
  const { data, refetch, isLoading } = useQuery({
    queryKey: ["my-memberships"],
    queryFn: async () =>
      (await apiClient.get<Membership[]>("/members/memberships/my")).data,
  });

  const [memberId, setMemberId] = useState("");
  const [qr, setQr] = useState<QrInit | null>(null);

  const generateQr = async () => {
    try {
      const { data } = await apiClient.post<QrInit>(
        "/members/checkin/qr/initiate"
      );
      setQr(data as any);
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message || "Failed to create QR");
    }
  };

  useEffect(() => {
    if (!qr) return;
    const exp = new Date(qr.expiresAt).getTime();
    const id = setInterval(() => {
      if (Date.now() > exp) setQr(null);
    }, 1000);
    return () => clearInterval(id);
  }, [qr]);

  const checkIn = async () => {
    try {
      const { data } = await apiClient.post("/members/checkin", { memberId });
      Alert.alert(
        "Result",
        data?.membership?.status === "ACTIVE" ? "Allowed" : "Denied"
      );
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message || "Failed");
    }
  };

  return (
    <SafeAreaView style={{flex: 1}}>
      <View style={styles.container}>
        {user && (
          <View style={{ alignItems: "center", gap: 8 }}>
            <Text style={styles.title}>Check-in QR</Text>
            {qr ? (
              <>
                <QRCode value={qr.url} size={180} />
                <Text style={{ color: "#666" }}>
                  Expires at {new Date(qr.expiresAt).toLocaleTimeString()}
                </Text>
              </>
            ) : (
              <Button title="Generate 3-min QR" onPress={generateQr} />
            )}
          </View>
        )}

        <Text style={styles.title}>My Memberships</Text>
        {isLoading ? (
          <Text>Loading...</Text>
        ) : (
          data?.map((m) => (
            <View key={m.id} style={styles.card}>
              <Text>
                Status: {m.status} • Payment: {m.paymentStatus}
              </Text>
              <Text>
                Ends:{" "}
                {m.endDate ? new Date(m.endDate).toLocaleDateString() : "-"}
              </Text>
            </View>
          ))
        )}

        <Text style={styles.title}>Quick Check-in</Text>
        <TextInput
          placeholder="Member ID"
          value={memberId.toLowerCase()}
          onChangeText={setMemberId}
          style={styles.input}
        />
        <Button title="Check in" onPress={checkIn} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: "600" },
  card: { padding: 12, backgroundColor: "#eee", borderRadius: 8 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 10, borderRadius: 8 },
});
