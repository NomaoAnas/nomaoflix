import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../lib/theme';

export default function Logo() {
  return (
    <View style={styles.row}>
      <View style={styles.mark}>
        <Ionicons name="play" size={14} color="#fff" />
      </View>
      <Text style={styles.text}>
        NOMAO<Text style={{ color: colors.redBright }}>FLIX</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mark: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: colors.text, fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
});
