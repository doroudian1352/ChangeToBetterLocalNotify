import { useEffect } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/NavigateParam';
// Keep old navigation links working through the shared reminder section.
export default function Calendar({ navigation }: NativeStackScreenProps<RootStackParamList, 'Calendar'>) {
  useEffect(() => { navigation.replace('NotificationScreen'); }, [navigation]);
  return null;
}
