import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import GuidesDialog from "./GuidesDialog";

const GuidesExample: React.FC = () => {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(0);

  const openGuidesDialog = (category: number) => {
    setSelectedCategory(category);
    setDialogVisible(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Writing Guides Examples</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => openGuidesDialog(1)}
      >
        <Text style={styles.buttonText}>Get Mindfulness Guides</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => openGuidesDialog(2)}
      >
        <Text style={styles.buttonText}>Get Goal Setting Guides</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => openGuidesDialog(3)}
      >
        <Text style={styles.buttonText}>Get Stress Management Guides</Text>
      </TouchableOpacity>

      <GuidesDialog
        visible={dialogVisible}
        onClose={() => setDialogVisible(false)}
        category={selectedCategory}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#28A745",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginBottom: 15,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default GuidesExample;
