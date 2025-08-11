import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useCustomAlert } from '../components/CustomAlert';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const { showAlert, AlertComponent } = useCustomAlert();

  const handleLogin = async () => {
    console.log('📝 Login: Iniciando processo de autenticação', { email });
    
    if (!email.trim() || !password.trim()) {
      showAlert('Erro', 'Por favor, preencha todos os campos.', 'error');
      return;
    }

    if (password.length < 6) {
      showAlert('Erro', 'A senha deve ter pelo menos 6 caracteres.', 'error');
      return;
    }

    setLoading(true);

    try {
      console.log('📝 Login: Tentando fazer login');
      await signIn(email, password);
      console.log('📝 Login: Login executado com sucesso');
      // Forçar navegação para tabs na web
      if (Platform.OS === 'web') {
        setTimeout(() => {
          window.location.href = '/(tabs)';
        }, 500);
      }
      
    } catch (error: any) {
      console.error('📝 Login: Erro capturado:', error);
      
      let errorMessage = 'Erro desconhecido';
      const errorCode = error.message;
      
      console.log('📝 Login: Código do erro:', errorCode);
      
      if (errorCode.includes('auth/user-not-found')) {
        errorMessage = 'Usuário não encontrado.';
      } else if (errorCode.includes('auth/wrong-password')) {
        errorMessage = 'Senha incorreta.';
      } else if (errorCode.includes('auth/invalid-email')) {
        errorMessage = 'Email inválido.';
      } else if (errorCode.includes('auth/invalid-credential')) {
        errorMessage = 'Email ou senha incorretos.';
      } else if (errorCode.includes('auth/too-many-requests')) {
        errorMessage = 'Muitas tentativas. Tente novamente mais tarde.';
      } else {
        errorMessage = `Erro: ${errorCode}`;
      }
      
      console.log('📝 Login: Mensagem de erro:', errorMessage);
      showAlert('Erro', errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.content}>
            <Text style={styles.title}>Bell</Text>
            <Text style={styles.subtitle}>Entrar</Text>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="seu@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Senha</Text>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Sua senha"
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleLogin}
                disabled={loading}
              >
                <Text style={styles.buttonText}>
                  {loading ? 'Carregando...' : 'Entrar'}
                </Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      
      <AlertComponent />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#3B82F6',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 40,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  button: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
}); 