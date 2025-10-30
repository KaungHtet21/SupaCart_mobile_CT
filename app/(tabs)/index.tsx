import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/src/lib/api";
import { SafeAreaView } from "react-native-safe-area-context";
import useLogout from "@/hooks/useLogout";
import { useSelector } from "react-redux";
import { OneSignal } from "react-native-onesignal";

type Package = {
  id: string;
  title: string;
  price: number;
  durationDays: number;
};

export default function HomeScreen() {
  const { actionLogout } = useLogout();
  const { user } = useSelector((state: any) => state.user);
  console.log("USER", user);
  const { data: packages } = useQuery({
    queryKey: ["packages"],
    queryFn: async () =>
      (await apiClient.get<Package[]>("/members/packages")).data,
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    if (!res.canceled && res.assets[0]?.uri) setImage(res.assets[0].uri);
  };

  const createMembership = useMutation({
    mutationFn: async () => {
      if (!selectedId) throw new Error("Select a package");
      const form = new FormData();
      form.append("packageId", selectedId);
      if (image) {
        const file: any = {
          uri: image,
          name: "payment.jpg",
          type: "image/jpeg",
        };
        form.append("paymentScreenshot", file);
      }
      return (
        await apiClient.post("/members/memberships", form, {
          headers: { "Content-Type": "multipart/form-data" },
        })
      ).data;
    },
    onSuccess: () => Alert.alert("Success", "Submitted for approval"),
    onError: (e: any) =>
      Alert.alert("Error", e?.response?.data?.message || "Failed"),
  });

  const logout = () => {
    actionLogout();
  };

  useEffect(() => {
    OneSignal.login(user?.id);
  }, [])

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView>
        <TouchableOpacity
          onPress={() => logout()}
          style={{
            borderWidth: 0.8,
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <Text>Logout</Text>
        </TouchableOpacity>
        <View style={styles.container}>
          <Text style={styles.title}>Register Membership</Text>
          <View style={styles.list}>
            {packages?.map((p) => (
              <Text
                key={p.id}
                style={[styles.item, selectedId === p.id && styles.selected]}
                onPress={() => setSelectedId(p.id)}
              >
                {p.title} • ${p.price} • {p.durationDays}d
              </Text>
            ))}
          </View>
          <Button
            disabled={!selectedId}
            title={image ? "Change Screenshot" : "Pick Payment Screenshot"}
            onPress={pickImage}
          />
          {image && (
            <Image
              source={{ uri: image }}
              style={{ width: 200, height: 200, marginTop: 8 }}
            />
          )}
          <View style={{ height: 12 }} />
          <Button
            title={createMembership.isPending ? "Submitting..." : "Submit"}
            onPress={() => createMembership.mutate()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: "600" },
  list: { gap: 8 },
  item: { padding: 10, backgroundColor: "#eee", borderRadius: 8 },
  selected: { backgroundColor: "#cde" },
});
