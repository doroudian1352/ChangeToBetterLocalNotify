import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { shareLogs } from "../../Utility/AppLogger";

export function ExportLogsButton() {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);

    try {
      await shareLogs();
    } catch (error) {
      Alert.alert(
        "Unable to export logs",
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <TouchableOpacity
      accessibilityLabel="Export error logs"
      accessibilityRole="button"
      disabled={exporting}
      onPress={handleExport}
      style={[styles.button, exporting && styles.buttonDisabled]}
    >
      {exporting ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={styles.label}>Export logs</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: "#218838",
    borderColor: "#fff",
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 36,
    minWidth: 92,
    paddingHorizontal: 12,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  label: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
});
