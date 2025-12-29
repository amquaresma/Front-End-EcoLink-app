import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { USER_TYPES } from '../utils/constants';

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  
  // Estado para controlar a etapa atual do formulário
  const [currentStep, setCurrentStep] = useState(1);
  const [userType, setUserType] = useState('doador');
  
  // Estados comuns para todos os tipos de usuário
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Estados para usuários tipo doador
  const [cpf, setCpf] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [age, setAge] = useState(null);
  
  // Estados para usuários menores de idade
  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [guardianCpf, setGuardianCpf] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  
  // Estados para instituições
  const [cnpj, setCnpj] = useState('');
  const [institutionalEmail, setInstitutionalEmail] = useState('');
  const [responsibleName, setResponsibleName] = useState('');
  const [responsibleEmail, setResponsibleEmail] = useState('');
  const [logoImage, setLogoImage] = useState(null);
  
  // Estados de UI
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showAgeAlert, setShowAgeAlert] = useState(false);
  
  // Validação da data de nascimento e cálculo da idade
  useEffect(() => {
    if (birthDate && birthDate.length === 10) {
      const parts = birthDate.split('/');
      if (parts.length === 3) {
        const birthDateObj = new Date(parts[2], parts[1] - 1, parts[0]);
        const today = new Date();
        let calculatedAge = today.getFullYear() - birthDateObj.getFullYear();
        const m = today.getMonth() - birthDateObj.getMonth();
        
        if (m < 0 || (m === 0 && today.getDate() < birthDateObj.getDate())) {
          calculatedAge--;
        }
        
        setAge(calculatedAge);
        setIsMinor(calculatedAge < 18);
        
        // Mostrar alerta se menor de 13 anos
        if (calculatedAge < 13) {
          setShowAgeAlert(true);
        }
      }
    }
  }, [birthDate]);
  
  // Seleção de imagem para o logo (instituições)
  // Versão simplificada sem dependência do image picker
  const pickImage = async () => {
    Alert.alert(
      'Selecionar imagem',
      'Em uma versão futura, você poderá selecionar uma imagem da sua galeria.',
      [
        { 
          text: 'OK', 
          onPress: () => {
            // Simulando a seleção de uma imagem
            setLogoImage('https://via.placeholder.com/150');
          }
        }
      ]
    );
  };
  
  // Validar formulário por etapa
  const validateCurrentStep = () => {
    const newErrors = {};
    
    if (currentStep === 1) {
      // Validação da etapa 1 (tipo de usuário)
      if (!userType) newErrors.userType = 'Selecione o tipo de conta';
      
    } else if (currentStep === 2) {
      // Validação da etapa 2 (dados básicos)
      if (!name) newErrors.name = 'Nome é obrigatório';
      if (!email) newErrors.email = 'E-mail é obrigatório';
      else if (!/\S+@\S+\.\S+/.test(email)) {
        newErrors.email = 'E-mail inválido';
      }
      if (!password) newErrors.password = 'Senha é obrigatória';
      else if (password.length < 6) {
        newErrors.password = 'A senha deve ter pelo menos 6 caracteres';
      }
      if (password !== confirmPassword) {
        newErrors.confirmPassword = 'As senhas não coincidem';
      }
      
    } else if (currentStep === 3) {
      // Validação da etapa 3 (dados específicos do tipo de usuário)
      if (userType === 'doador') {
        if (!cpf) newErrors.cpf = 'CPF é obrigatório';
        else if (!/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf) && !/^\d{11}$/.test(cpf)) {
          newErrors.cpf = 'CPF inválido';
        }
        
        if (!birthDate) newErrors.birthDate = 'Data de nascimento é obrigatória';
        else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(birthDate)) {
          newErrors.birthDate = 'Data inválida (use DD/MM/AAAA)';
        }
        
        if (isMinor) {
          if (!guardianName) newErrors.guardianName = 'Nome do responsável é obrigatório';
          if (!guardianEmail) newErrors.guardianEmail = 'E-mail do responsável é obrigatório';
          else if (!/\S+@\S+\.\S+/.test(guardianEmail)) {
            newErrors.guardianEmail = 'E-mail do responsável inválido';
          }
          if (!guardianCpf) newErrors.guardianCpf = 'CPF do responsável é obrigatório';
          else if (!/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(guardianCpf) && !/^\d{11}$/.test(guardianCpf)) {
            newErrors.guardianCpf = 'CPF do responsável inválido';
          }
        }
      } else if (userType === 'instituicao') {
        if (!cnpj) newErrors.cnpj = 'CNPJ é obrigatório';
        else if (!/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(cnpj) && !/^\d{14}$/.test(cnpj)) {
          newErrors.cnpj = 'CNPJ inválido';
        }
        
        if (!institutionalEmail) newErrors.institutionalEmail = 'E-mail institucional é obrigatório';
        else if (!/\S+@\S+\.\S+/.test(institutionalEmail)) {
          newErrors.institutionalEmail = 'E-mail institucional inválido';
        }
        
        if (!responsibleName) newErrors.responsibleName = 'Nome do responsável é obrigatório';
        
        if (!responsibleEmail) newErrors.responsibleEmail = 'E-mail do responsável é obrigatório';
        else if (!/\S+@\S+\.\S+/.test(responsibleEmail)) {
          newErrors.responsibleEmail = 'E-mail do responsável inválido';
        }
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Avançar para a próxima etapa
  const handleNextStep = () => {
    if (!validateCurrentStep()) return;
    
    if (currentStep === 3) {
      // Última etapa, submeter o formulário
      handleSubmit();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };
  
  // Voltar para a etapa anterior
  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  // Formatar CPF e CNPJ enquanto digita
  const formatCpf = (text) => {
    text = text.replace(/\D/g, '');
    text = text.replace(/(\d{3})(\d)/, '$1.$2');
    text = text.replace(/(\d{3})(\d)/, '$1.$2');
    text = text.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    return text;
  };
  
  const formatCnpj = (text) => {
    text = text.replace(/\D/g, '');
    text = text.replace(/^(\d{2})(\d)/, '$1.$2');
    text = text.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
    text = text.replace(/\.(\d{3})(\d)/, '.$1/$2');
    text = text.replace(/(\d{4})(\d)/, '$1-$2');
    return text;
  };
  
  const formatBirthDate = (text) => {
    text = text.replace(/\D/g, '');
    text = text.replace(/(\d{2})(\d)/, '$1/$2');
    text = text.replace(/(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
    return text;
  };
  
  // Enviar formulário
  const handleSubmit = async () => {
    if (!validateCurrentStep()) return;
    
    // Verificar idade mínima
    if (userType === 'doador' && age !== null && age < 13) {
      setShowAgeAlert(true);
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Construir objeto de dados para registro com base no tipo de usuário
      let userData = {
        name,
        email,
        password,
        userType,
      };
      
      if (userType === 'doador') {
        userData = {
          ...userData,
          cpf,
          birthDate,
          isMinor,
        };
        
        if (isMinor) {
          userData.guardian = {
            name: guardianName,
            email: guardianEmail,
            cpf: guardianCpf,
          };
        }
      } else if (userType === 'instituicao') {
        userData = {
          ...userData,
          cnpj,
          institutionalEmail,
          responsible: {
            name: responsibleName,
            email: responsibleEmail,
          },
          logoImage,
        };
      }
      
      await register(userData);
      
      // Registro bem-sucedido
      Alert.alert(
        'Cadastro realizado',
        userType === 'instituicao' 
          ? 'Seu cadastro foi realizado com sucesso! Aguarde a aprovação da sua conta para ter acesso completo às funcionalidades de instituição.'
          : 'Cadastro realizado com sucesso!',
        [{ text: 'OK', onPress: () => navigation.navigate('Main') }]
      );
    } catch (error) {
      Alert.alert('Erro', error.message || 'Falha ao criar conta');
    } finally {
      setIsLoading(false);
    }
  };

  // Renderizar etapa atual do formulário
  const renderCurrentStep = () => {
    if (currentStep === 1) {
      // Etapa 1: Seleção do tipo de usuário
      return (
        <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>Tipo de conta</Text>
          <Text style={styles.stepDescription}>
            Selecione o tipo de conta que deseja criar no EcoLink.
          </Text>
          
          <View style={styles.userTypeContainerVertical}>
            <TouchableOpacity
              style={[
                styles.userTypeButtonLarge,
                userType === 'doador' && styles.activeUserType
              ]}
              onPress={() => setUserType('doador')}
            >
              <Ionicons 
                name="person" 
                size={32} 
                color={userType === 'doador' ? '#FFFFFF' : '#666666'} 
              />
              <Text style={[
                styles.userTypeTitle,
                userType === 'doador' && styles.activeUserTypeText
              ]}>Doador</Text>
              <Text style={[
                styles.userTypeDescription,
                userType === 'doador' && styles.activeUserTypeText
              ]}>
                Para pessoas físicas que desejam doar itens
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.userTypeButtonLarge,
                userType === 'instituicao' && styles.activeUserType
              ]}
              onPress={() => setUserType('instituicao')}
            >
              <Ionicons 
                name="business" 
                size={32} 
                color={userType === 'instituicao' ? '#FFFFFF' : '#666666'} 
              />
              <Text style={[
                styles.userTypeTitle,
                userType === 'instituicao' && styles.activeUserTypeText
              ]}>Instituição</Text>
              <Text style={[
                styles.userTypeDescription,
                userType === 'instituicao' && styles.activeUserTypeText
              ]}>
                Para organizações e instituições que recebem doações
              </Text>
            </TouchableOpacity>
          </View>
          
          {errors.userType && <Text style={styles.errorText}>{errors.userType}</Text>}
        </View>
      );
    } else if (currentStep === 2) {
      // Etapa 2: Dados básicos
      return (
        <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>Informações básicas</Text>
          <Text style={styles.stepDescription}>
            {userType === 'doador' 
              ? 'Preencha seus dados pessoais para criar sua conta de doador.'
              : 'Preencha os dados básicos da instituição para criar sua conta.'}
          </Text>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>
              {userType === 'instituicao' ? 'Nome da instituição' : 'Nome completo'}
            </Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              placeholder={userType === 'instituicao' ? 'Nome da instituição' : 'Seu nome completo'}
              value={name}
              onChangeText={setName}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              placeholder="exemplo@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          </View>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>Senha</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[
                  styles.passwordInput,
                  errors.password && styles.inputError
                ]}
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={20}
                  color="#666666"
                />
              </TouchableOpacity>
            </View>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>Confirmar senha</Text>
            <TextInput
              style={[styles.input, errors.confirmPassword && styles.inputError]}
              placeholder="Digite sua senha novamente"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
            />
            {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
          </View>
        </View>
      );
    } else if (currentStep === 3) {
      // Etapa 3: Dados específicos do tipo de usuário
      if (userType === 'doador') {
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Informações adicionais</Text>
            <Text style={styles.stepDescription}>
              Complete seu perfil de doador com as informações adicionais.
            </Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>CPF</Text>
              <TextInput
                style={[styles.input, errors.cpf && styles.inputError]}
                placeholder="000.000.000-00"
                value={cpf}
                onChangeText={(text) => setCpf(formatCpf(text))}
                keyboardType="numeric"
              />
              {errors.cpf && <Text style={styles.errorText}>{errors.cpf}</Text>}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Data de nascimento</Text>
              <TextInput
                style={[styles.input, errors.birthDate && styles.inputError]}
                placeholder="DD/MM/AAAA"
                value={birthDate}
                onChangeText={(text) => setBirthDate(formatBirthDate(text))}
                keyboardType="numeric"
                maxLength={10}
              />
              {errors.birthDate && <Text style={styles.errorText}>{errors.birthDate}</Text>}
            </View>
            
            {isMinor && (
              <View style={styles.guardianSection}>
                <Text style={styles.sectionTitle}>Dados do responsável</Text>
                <Text style={styles.sectionDescription}>
                  Como você é menor de 18 anos, precisamos dos dados de um responsável legal.
                </Text>
                
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Nome do responsável</Text>
                  <TextInput
                    style={[styles.input, errors.guardianName && styles.inputError]}
                    placeholder="Nome completo do responsável"
                    value={guardianName}
                    onChangeText={setGuardianName}
                  />
                  {errors.guardianName && <Text style={styles.errorText}>{errors.guardianName}</Text>}
                </View>
                
                <View style={styles.formGroup}>
                  <Text style={styles.label}>CPF do responsável</Text>
                  <TextInput
                    style={[styles.input, errors.guardianCpf && styles.inputError]}
                    placeholder="000.000.000-00"
                    value={guardianCpf}
                    onChangeText={(text) => setGuardianCpf(formatCpf(text))}
                    keyboardType="numeric"
                  />
                  {errors.guardianCpf && <Text style={styles.errorText}>{errors.guardianCpf}</Text>}
                </View>
                
                <View style={styles.formGroup}>
                  <Text style={styles.label}>E-mail do responsável</Text>
                  <TextInput
                    style={[styles.input, errors.guardianEmail && styles.inputError]}
                    placeholder="email@exemplo.com"
                    value={guardianEmail}
                    onChangeText={setGuardianEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  {errors.guardianEmail && <Text style={styles.errorText}>{errors.guardianEmail}</Text>}
                </View>
              </View>
            )}
          </View>
        );
      } else if (userType === 'instituicao') {
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Informações institucionais</Text>
            <Text style={styles.stepDescription}>
              Complete o perfil da instituição com as informações necessárias.
            </Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>CNPJ</Text>
              <TextInput
                style={[styles.input, errors.cnpj && styles.inputError]}
                placeholder="00.000.000/0000-00"
                value={cnpj}
                onChangeText={(text) => setCnpj(formatCnpj(text))}
                keyboardType="numeric"
              />
              {errors.cnpj && <Text style={styles.errorText}>{errors.cnpj}</Text>}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>E-mail institucional</Text>
              <TextInput
                style={[styles.input, errors.institutionalEmail && styles.inputError]}
                placeholder="contato@instituicao.org.br"
                value={institutionalEmail}
                onChangeText={setInstitutionalEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {errors.institutionalEmail && <Text style={styles.errorText}>{errors.institutionalEmail}</Text>}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Logo da instituição</Text>
              <TouchableOpacity 
                style={styles.imagePickerButton} 
                onPress={pickImage}
              >
                {logoImage ? (
                  <Image source={{ uri: logoImage }} style={styles.logoPreview} />
                ) : (
                  <>
                    <Ionicons name="image-outline" size={24} color="#666666" />
                    <Text style={styles.imagePickerText}>Selecionar imagem</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
            
            <View style={styles.responsibleSection}>
              <Text style={styles.sectionTitle}>Dados do responsável</Text>
              <Text style={styles.sectionDescription}>
                Forneça os dados do responsável pela conta da instituição.
              </Text>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Nome do responsável</Text>
                <TextInput
                  style={[styles.input, errors.responsibleName && styles.inputError]}
                  placeholder="Nome completo do responsável"
                  value={responsibleName}
                  onChangeText={setResponsibleName}
                />
                {errors.responsibleName && <Text style={styles.errorText}>{errors.responsibleName}</Text>}
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>E-mail do responsável</Text>
                <TextInput
                  style={[styles.input, errors.responsibleEmail && styles.inputError]}
                  placeholder="responsavel@email.com"
                  value={responsibleEmail}
                  onChangeText={setResponsibleEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {errors.responsibleEmail && <Text style={styles.errorText}>{errors.responsibleEmail}</Text>}
              </View>
            </View>
            
            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={20} color="#666666" />
              <Text style={styles.infoText}>
                Após o cadastro, sua instituição passará por um processo de validação. Isso garante a segurança e confiabilidade de todos os usuários da plataforma.
              </Text>
            </View>
          </View>
        );
      }
    }
    
    return null;
  };
  
  // Modal de alerta para menores de 13 anos
  const renderAgeModal = () => (
    <Modal
      visible={showAgeAlert}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowAgeAlert(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Ionicons name="alert-circle" size={48} color="#E74C3C" />
            <Text style={styles.modalTitle}>Não foi possível cadastrar</Text>
          </View>
          
          <Text style={styles.modalText}>
            Para usar o EcoLink, você precisa ter pelo menos 13 anos de idade.
          </Text>
          
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => setShowAgeAlert(false)}
          >
            <Text style={styles.modalButtonText}>Entendi</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
  
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#333333" />
          </TouchableOpacity>
          
          <Image
            source={require('../assets/logo.svg')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        
        {/* Título e subtítulo */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Criar uma conta</Text>
          <Text style={styles.subtitle}>
            Junte-se à rede EcoLink e contribua para um mundo mais sustentável
          </Text>
        </View>
        
        {/* Indicador de passos */}
        <View style={styles.stepsIndicator}>
          {[1, 2, 3].map((step) => (
            <View 
              key={step} 
              style={[
                styles.stepIndicator,
                currentStep === step && styles.activeStep,
                currentStep > step && styles.completedStep
              ]}
            >
              {currentStep > step ? (
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              ) : (
                <Text style={[
                  styles.stepNumber,
                  currentStep === step && styles.activeStepNumber
                ]}>
                  {step}
                </Text>
              )}
            </View>
          ))}
          
          <View style={styles.stepConnector} />
        </View>
        
        {/* Conteúdo dinâmico baseado na etapa atual */}
        {renderCurrentStep()}
        
        {/* Botões de navegação entre etapas */}
        <View style={styles.navigationButtons}>
          {currentStep > 1 && (
            <TouchableOpacity
              style={styles.backStepButton}
              onPress={handlePreviousStep}
            >
              <Ionicons name="arrow-back" size={20} color="#666666" />
              <Text style={styles.backStepButtonText}>Voltar</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={styles.nextStepButton}
            onPress={handleNextStep}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.nextStepButtonText}>
                  {currentStep === 3 ? 'Cadastrar' : 'Próximo'}
                </Text>
                {currentStep < 3 && (
                  <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                )}
              </>
            )}
          </TouchableOpacity>
        </View>
        
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Já tem uma conta?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Entrar</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.termsContainer}>
          <Text style={styles.termsText}>
            Ao criar uma conta, você concorda com nossos{' '}
            <Text style={styles.termsLink}>Termos de Uso</Text> e{' '}
            <Text style={styles.termsLink}>Política de Privacidade</Text>
          </Text>
        </View>
      </ScrollView>
      
      {renderAgeModal()}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 48 : 40,
  },
  backButton: {
    padding: 8,
  },
  logo: {
    width: 100,
    height: 40,
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  titleContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
  },
  stepsIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 24,
    position: 'relative',
  },
  stepConnector: {
    position: 'absolute',
    height: 2,
    width: '50%',
    backgroundColor: '#EEEEEE',
    zIndex: -1,
  },
  stepIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 24,
    zIndex: 1,
  },
  activeStep: {
    backgroundColor: '#1D5F3B',
    borderColor: '#1D5F3B',
  },
  completedStep: {
    backgroundColor: '#1D5F3B',
    borderColor: '#1D5F3B',
  },
  stepNumber: {
    color: '#666666',
    fontSize: 12,
    fontWeight: '500',
  },
  activeStepNumber: {
    color: '#FFFFFF',
  },
  stepContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 24,
    lineHeight: 22,
  },
  userTypeContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  userTypeContainerVertical: {
    flexDirection: 'column',
    marginBottom: 16,
  },
  userTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#F5F5F5',
  },
  userTypeButtonLarge: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#F5F5F5',
  },
  activeUserType: {
    backgroundColor: '#1D5F3B',
    borderColor: '#1D5F3B',
  },
  userTypeText: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 8,
  },
  userTypeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginTop: 12,
    marginBottom: 4,
  },
  userTypeDescription: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  activeUserTypeText: {
    color: '#FFFFFF',
  },
  formGroup: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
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
    marginTop: 4,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333333',
  },
  passwordToggle: {
    padding: 12,
  },
  guardianSection: {
    marginTop: 24,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
  },
  responsibleSection: {
    marginTop: 24,
    marginBottom: 16,
  },
  imagePickerButton: {
    height: 120,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  imagePickerText: {
    color: '#666666',
    marginTop: 8,
  },
  logoPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#666666',
    marginLeft: 8,
    lineHeight: 20,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  backStepButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  backStepButtonText: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 4,
  },
  nextStepButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    minWidth: 140,
  },
  nextStepButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  submitButton: {
    backgroundColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loginText: {
    fontSize: 16,
    color: '#666666',
  },
  loginLink: {
    fontSize: 16,
    color: '#1D5F3B',
    fontWeight: '500',
    marginLeft: 4,
  },
  termsContainer: {
    marginBottom: 24,
    paddingHorizontal: 24,
  },
  termsText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    lineHeight: 20,
  },
  termsLink: {
    color: '#1D5F3B',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginTop: 16,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalButton: {
    backgroundColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RegisterScreen;