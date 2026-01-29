// SkillBox.tsx
import { TouchableOpacity, Text, StyleSheet, View, Image } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { SkillBoxDetailObject } from "../../types";
import { imageMap } from "../../data/imageMap";
import { RootStackParamList } from "../../types/NavigateParam";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Props {
  skillBox: SkillBoxDetailObject;
}

const SkillBox = ({ skillBox }: Props) => {
  const navigation = useNavigation<NavigationProp>();

  const handlePress = () => {
    navigation.navigate("SkillBoxDetail", {
      skillId: skillBox.id,
    });
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <Text style={styles.title}>{skillBox.title}</Text>
      <View style={styles.row}>
        {skillBox.image && (
          <Image
            source={imageMap[skillBox.image]}
            style={styles.image}
            resizeMode="cover"
          />
        )}
        <View style={styles.textWrapper}>
          <Text style={styles.description}>{skillBox.description}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#2D3748", // ✅ green title
  },
  description: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#8F5F00", // ✅ bluish-gray description
    marginTop: 10,
    //marginRight: 5,
    flexWrap: "wrap",
    lineHeight: 18,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8, // if supported, or use marginRight
    flexWrap: "nowrap",
  },
  textWrapper: {
    flex: 1, // <- Important for wrapping
    flexShrink: 1,
  },
  image: {
    //width: 60, // or 50% of original if known
    //height: 60,
    borderRadius: 12,
    marginTop: 4,
  },
});

export default SkillBox;
