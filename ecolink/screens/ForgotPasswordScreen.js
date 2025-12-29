import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '../utils/queryClient';
import Header from '../components/Header';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  
  // Mutação para solicitar redefinição de senha
  const resetPasswordMutation = useMutation({
    mutationFn: (data) => apiRequest('POST', '/api/auth/forgot-password', data),
    onSuccess: () => {
      setSubmitted(true);
    },
    onError: (err) => {
      setError(err.message || 'Erro ao solicitar redefinição de senha');
      Alert.alert(
        'Erro',
        err.message || 'Erro ao solicitar redefinição de senha',
        [{ text: 'OK' }]
      );
    },
  });
  
  // Validar email
  const validateEmail = (email) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(email);
  };
  
  // Solicitar redefinição de senha
  const handleResetPassword = () => {
    setError('');
    
    if (!email) {
      setError('E-mail é obrigatório');
      return;
    }
    
    if (!validateEmail(email)) {
      setError('E-mail inválido');
      return;
    }
    
    resetPasswordMutation.mutate({ email });
  };
  
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <Header 
        title="Recuperar senha" 
        showBack={true}
      />
      
      <View style={styles.content}>
        {!submitted ? (
          <>
            <Ionicons 
              name="lock-open-outline" 
              size={64} 
              color="#1D5F3B" 
              style={styles.icon}
            />
            
            <Text style={styles.title}>Esqueceu sua senha?</Text>
            <Text style={styles.subtitle}>
              Insira seu e-mail para redefinir sua senha. Enviaremos um link para criar uma nova senha.
            </Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={[styles.input, error && styles.inputError]}
                placeholder="Digite seu e-mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCompleteType="email"
                autoCorrect={false}
              />
              
              {error ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : null}
            </View>
            
            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleResetPassword}
              disabled={resetPasswordMutation.isPending}
            >
              {resetPasswordMutation.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.resetButtonText}>Enviar link de recuperação</Text>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.backToLoginButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.backToLoginText}>Voltar para login</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.successContainer}>
            <Ionicons 
              name="checkmark-circle-outline" 
              size={64} 
              color="#1D5F3B" 
              style={styles.icon}
            />
            
            <Text style={styles.title}>E-mail enviado</Text>
            <Text style={styles.subtitle}>
              Enviamos um link de recuperação para {email}. Por favor, verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
            </Text>
            
            <TouchableOpacity
              style={styles.resetButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.resetButtonText}>Voltar para login</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.resendButton}
              onPress={handleResetPassword}
              disabled={resetPasswordMutation.isPending}
            >
              {resetPasswordMutation.isPending ? (
                <ActivityIndicator size="small" color="#1D5F3B" />
              ) : (
                <Text style={styles.resendText}>Reenviar e-mail</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
  },
  formGroup: {
    width: '100%',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    color: '#333333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333333',
  },
  inputError: {
    borderWidth: 1,
    borderColor: '#E74C3C',
  },
  errorText: {
    color: '#E74C3C',
    fontSize: 14,
    marginTop: 8,
  },
  resetButton: {
    backgroundColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  backToLoginButton: {
    padding: 8,
  },
  backToLoginText: {
    color: '#1D5F3B',
    fontSize: 16,
    fontWeight: '500',
  },
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendButton: {
    padding: 8,
    marginTop: 8,
  },
  resendText: {
    color: '#1D5F3B',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default ForgotPasswordScreen;