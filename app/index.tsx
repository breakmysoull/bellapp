import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { View, ActivityIndicator, Platform } from 'react-native';

export default function Index() {
  const { user, loading } = useAuth();
  const router = useRouter();

  console.log('🔄 Index: Renderizando', { user: user?.email, loading });

  useEffect(() => {
    if (!loading) {
      const navigate = () => {
        if (user) {
          console.log('🔄 Index: Usuário autenticado, navegando para tabs');
          // Para web, usar window.location é mais confiável
          if (Platform.OS === 'web') {
            window.location.href = '/(tabs)';
          } else {
            router.replace('/(tabs)');
          }
        } else {
          console.log('🔄 Index: Usuário não autenticado, navegando para login');
          if (Platform.OS === 'web') {
            window.location.href = '/login';
          } else {
            router.replace('/login');
          }
        }
      };

      // Pequeno delay para garantir que o estado está estável
      setTimeout(navigate, 100);
    }
  }, [user, loading, router]);

  // Mostrar loading enquanto verifica o estado de autenticação
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#3B82F6" />
    </View>
  );
} 