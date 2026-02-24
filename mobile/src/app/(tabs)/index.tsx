import { Button, View, Alert } from 'react-native';
import { testConnection } from '../../services/api';

export default function HomeScreen() {
  const handlePress = async () => {
    try {
      const data = await testConnection();
      Alert.alert("Success", data.message);
    } catch (err) {
      Alert.alert("Error", "Check your IP address and Wi-Fi connection!");
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Button title="Test Server Connection" onPress={handlePress} />
    </View>
  );
}