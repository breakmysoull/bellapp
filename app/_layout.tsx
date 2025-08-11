import { Stack } from 'expo-router';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { MenuProvider } from '../contexts/MenuContext';
import { EventProvider } from '../contexts/EventContext';
import { ChecklistProvider } from '../contexts/ChecklistContext';
import { View, Text, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';

function RootLayoutNav() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={{ marginTop: 16, fontSize: 16, color: '#6B7280' }}>
          Carregando...
        </Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <MenuProvider>
        <EventProvider>
          <ChecklistProvider>
            <RootLayoutNav />
          </ChecklistProvider>
        </EventProvider>
      </MenuProvider>
    </AuthProvider>
  );
}
