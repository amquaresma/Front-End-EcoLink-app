import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Switch,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { queryClient, apiRequest } from '../utils/queryClient';
import { ITEM_CATEGORIES } from '../utils/constants';

const CreateCampaignScreen = ({ navigation }) => {
  const { user, isAuthenticated } = useAuth();
  
  // Estado do formulário
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetItems, setTargetItems] = useState('');
  const [deadline, setDeadline] = useState('');
  const [image, setImage] = useState(null);
  const [isUrgent, setIsUrgent] = useState(false);
  const [address, setAddress] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [neededItems, setNeededItems] = useState([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [errors, setErrors] = useState({});
  
  // Mutação para criar campanha
  const createCampaignMutation = useMutation({
    mutationFn: (formData) => 
      apiRequest('POST', '/api/campaigns', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/campaigns'] });
      Alert.alert(
        'Sucesso',
        'Campanha criada com sucesso!',
        [
          { 
            text: 'OK', 
            onPress: () => navigation.navigate('Campaigns', { tab: 'my' })
          }
        ]
      );
    },
    onError: (error) => {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível criar a campanha',
        [{ text: 'OK' }]
      );
    },
  });
  
  // Validar campos
  const validateForm = () => {
    const newErrors = {};
    
    if (!title) newErrors.title = 'Título é obrigatório';
    if (!description) newErrors.description = 'Descrição é obrigatória';
    
    if (!targetItems) {
      newErrors.targetItems = 'Quantidade alvo é obrigatória';
    } else if (isNaN(targetItems) || parseInt(targetItems) <= 0) {
      newErrors.targetItems = 'Quantidade alvo deve ser um número positivo';
    }
    
    if (!deadline) {
      newErrors.deadline = 'Prazo é obrigatório';
    } else {
      // Validar formato de data (DD/MM/AAAA)
      const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
      const match = deadline.match(dateRegex);
      
      if (!match) {
        newErrors.deadline = 'Formato de data inválido (DD/MM/AAAA)';
      } else {
        const day = parseInt(match[1]);
        const month = parseInt(match[2]) - 1;
        const year = parseInt(match[3]);
        
        const dateObj = new Date(year, month, day);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (
          day !== dateObj.getDate() || 
          month !== dateObj.getMonth() || 
          year !== dateObj.getFullYear() ||
          dateObj < today
        ) {
          newErrors.deadline = 'Data inválida ou no passado';
        }
      }
    }
    
    if (!useCurrentLocation && !address) newErrors.address = 'Endereço é obrigatório';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Enviar formulário
  const handleSubmit = async () => {
    if (!isAuthenticated || user?.userType !== 'instituicao') {
      Alert.alert(
        'Acesso negado',
        'Apenas instituições podem criar campanhas',
        [{ text: 'OK' }]
      );
      return;
    }
    
    if (!validateForm()) return;
    
    // Converter deadline para formato ISO
    let formattedDeadline = null;
    if (deadline) {
      const [day, month, year] = deadline.split('/');
      formattedDeadline = `${year}-${month}-${day}T23:59:59.999Z`;
    }
    
    // Preparar dados do formulário
    const formData = {
      title,
      description,
      targetItems: parseInt(targetItems),
      deadline: formattedDeadline,
      image,
      status: isUrgent ? 'urgente' : 'ativa',
      neededItems,
    };
    
    // Usar localização atual
    if (useCurrentLocation) {
      try {
        const location = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            position => {
              const { latitude, longitude } = position.coords;
              resolve({ latitude, longitude });
            },
            error => reject(error),
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
          );
        });
        
        formData.location = {
          ...location,
          address: 'Localização atual'
        };
      } catch (error) {
        Alert.alert(
          'Erro de localização',
          'Não foi possível obter sua localização atual. Por favor, forneça um endereço manualmente.',
          [{ text: 'OK' }]
        );
        setUseCurrentLocation(false);
        return;
      }
    } else if (address) {
      formData.location = {
        address
      };
    }
    
    createCampaignMutation.mutate(formData);
  };
  
  // Selecionar imagem da galeria
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'É necessário permitir o acesso à galeria para selecionar imagens',
        [{ text: 'OK' }]
      );
      return;
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri);
    }
  };
  
  // Adicionar categoria de item necessário
  const addNeededItem = () => {
    if (!selectedCategory) return;
    
    if (neededItems.includes(selectedCategory)) {
      Alert.alert(
        'Item já adicionado',
        'Este tipo de item já foi adicionado à lista',
        [{ text: 'OK' }]
      );
      return;
    }
    
    setNeededItems([...neededItems, selectedCategory]);
    setSelectedCategory('');
  };
  
  // Remover categoria de item necessário
  const removeNeededItem = (item) => {
    setNeededItems(neededItems.filter(i => i !== item));
  };
  
  // Verificar se o usuário é uma instituição
  if (isAuthenticated && user?.userType !== 'instituicao') {
    return (
      <View style={styles.container}>
        <Header title="Criar campanha" showBack={true} />
        
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#E74C3C" />
          <Text style={styles.emptyTitle}>Acesso restrito</Text>
          <Text style={styles.emptySubtitle}>
            Apenas instituições podem criar campanhas de doação.
          </Text>
          
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  
  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <Header title="Criar campanha" showBack={true} />
        
        <View style={styles.emptyContainer}>
          <Ionicons name="log-in-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Faça login para criar campanhas</Text>
          <Text style={styles.emptySubtitle}>
            Crie uma conta ou faça login para acessar todas as funcionalidades
          </Text>
          
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>Entrar ou Cadastrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header title="Criar campanha" showBack={true} />
      
      <ScrollView style={styles.scrollView}>
        <View style={styles.form}>
          {/* Título */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Título da campanha</Text>
            <TextInput
              style={[styles.input, errors.title && styles.inputError]}
              placeholder="Ex: Arrecadação de roupas de inverno"
              value={title}
              onChangeText={setTitle}
              maxLength={80}
            />
            {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
            <Text style={styles.charCounter}>{title.length}/80</Text>
          </View>
          
          {/* Descrição */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Descrição</Text>
            <TextInput
              style={[styles.textArea, errors.description && styles.inputError]}
              placeholder="Descreva o objetivo da campanha, quem será beneficiado, que tipos de itens são necessários, etc."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              maxLength={1000}
              textAlignVertical="top"
            />
            {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
            <Text style={styles.charCounter}>{description.length}/1000</Text>
          </View>
          
          {/* Imagem */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Imagem da campanha</Text>
            
            {image ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: image }} style={styles.campaignImage} />
                <TouchableOpacity
                  style={styles.changeImageButton}
                  onPress={pickImage}
                >
                  <Text style={styles.changeImageText}>Trocar imagem</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => setImage(null)}
                >
                  <Ionicons name="close-circle" size={24} color="#E74C3C" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.imagePickerButton}
                onPress={pickImage}
              >
                <Ionicons name="image-outline" size={32} color="#666666" />
                <Text style={styles.imagePickerText}>
                  Selecionar imagem
                </Text>
                <Text style={styles.imagePickerSubtext}>
                  Recomendado: 16:9
                </Text>
              </TouchableOpacity>
            )}
          </View>
          
          {/* Meta de itens */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Quantidade de itens necessários</Text>
            <TextInput
              style={[styles.input, errors.targetItems && styles.inputError]}
              placeholder="Ex: 100"
              value={targetItems}
              onChangeText={setTargetItems}
              keyboardType="numeric"
            />
            {errors.targetItems && <Text style={styles.errorText}>{errors.targetItems}</Text>}
          </View>
          
          {/* Prazo */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Prazo da campanha</Text>
            <TextInput
              style={[styles.input, errors.deadline && styles.inputError]}
              placeholder="DD/MM/AAAA"
              value={deadline}
              onChangeText={setDeadline}
              keyboardType="numbers-and-punctuation"
            />
            {errors.deadline && <Text style={styles.errorText}>{errors.deadline}</Text>}
            <Text style={styles.helperText}>
              Data limite para arrecadação dos itens
            </Text>
          </View>
          
          {/* Itens necessários */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Categorias de itens necessários</Text>
            
            <View style={styles.categorySelector}>
              <TouchableOpacity
                style={styles.categoryButton}
                onPress={() => setShowCategoryModal(true)}
              >
                <Text style={styles.categoryButtonText}>
                  Selecionar categoria
                </Text>
                <Ionicons name="chevron-down" size={20} color="#1D5F3B" />
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.addCategoryButton,
                  !selectedCategory && styles.disabledButton
                ]}
                onPress={addNeededItem}
                disabled={!selectedCategory}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            {neededItems.length > 0 ? (
              <View style={styles.neededItemsContainer}>
                {neededItems.map((item, index) => (
                  <View key={index} style={styles.neededItemChip}>
                    <Text style={styles.neededItemText}>
                      {ITEM_CATEGORIES.find(c => c.value === item)?.label || item}
                    </Text>
                    <TouchableOpacity
                      style={styles.removeNeededItemButton}
                      onPress={() => removeNeededItem(item)}
                    >
                      <Ionicons name="close" size={16} color="#666666" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.helperText}>
                Selecione categorias específicas ou deixe em branco para aceitar qualquer tipo de item
              </Text>
            )}
          </View>
          
          {/* Localização */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Localização</Text>
            
            <View style={styles.locationOptions}>
              <TouchableOpacity
                style={styles.locationOption}
                onPress={() => setUseCurrentLocation(true)}
              >
                <View style={styles.radio}>
                  {useCurrentLocation && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.locationOptionText}>Usar localização atual</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.locationOption}
                onPress={() => setUseCurrentLocation(false)}
              >
                <View style={styles.radio}>
                  {!useCurrentLocation && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.locationOptionText}>Informar endereço</Text>
              </TouchableOpacity>
            </View>
            
            {!useCurrentLocation && (
              <TextInput
                style={[styles.input, errors.address && styles.inputError]}
                placeholder="Insira o endereço completo"
                value={address}
                onChangeText={setAddress}
              />
            )}
            
            {errors.address && <Text style={styles.errorText}>{errors.address}</Text>}
          </View>
          
          {/* Urgência */}
          <View style={styles.switchContainer}>
            <View style={styles.switchInfo}>
              <Text style={styles.switchLabel}>Marcar como urgente</Text>
              <Text style={styles.switchDescription}>
                Campanhas urgentes recebem mais visibilidade na plataforma
              </Text>
            </View>
            
            <Switch
              value={isUrgent}
              onValueChange={setIsUrgent}
              trackColor={{ false: '#D9D9D9', true: '#AED6B9' }}
              thumbColor={isUrgent ? '#1D5F3B' : '#F4F3F4'}
            />
          </View>
          
          {/* Botão de envio */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={createCampaignMutation.isPending}
          >
            {createCampaignMutation.isPending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>Criar campanha</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
      
      {/* Modal de seleção de categoria */}
      <Modal
        visible={showCategoryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecione a categoria</Text>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setShowCategoryModal(false)}
              >
                <Ionicons name="close" size={24} color="#666666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView>
              {ITEM_CATEGORIES.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.modalItem,
                    selectedCategory === item.value && styles.modalItemSelected
                  ]}
                  onPress={() => {
                    setSelectedCategory(item.value);
                    setShowCategoryModal(false);
                  }}
                >
                  <Text style={[
                    styles.modalItemText,
                    selectedCategory === item.value && styles.modalItemTextSelected
                  ]}>
                    {item.label}
                  </Text>
                  
                  {selectedCategory === item.value && (
                    <Ionicons name="checkmark" size={20} color="#1D5F3B" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  form: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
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
  textArea: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333333',
    minHeight: 150,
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
  charCounter: {
    fontSize: 12,
    color: '#999999',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
  },
  imagePickerButton: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderStyle: 'dashed',
  },
  imagePickerText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666666',
    marginTop: 8,
  },
  imagePickerSubtext: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
  },
  imageContainer: {
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 8,
  },
  campaignImage: {
    width: '100%',
    height: 160,
    borderRadius: 8,
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
    alignItems: 'center',
  },
  changeImageText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categorySelector: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  categoryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 8,
  },
  categoryButtonText: {
    fontSize: 16,
    color: '#1D5F3B',
  },
  addCategoryButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1D5F3B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  neededItemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  neededItemChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F8F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  neededItemText: {
    fontSize: 14,
    color: '#1D5F3B',
    marginRight: 4,
  },
  removeNeededItemButton: {
    padding: 2,
  },
  locationOptions: {
    marginBottom: 12,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#1D5F3B',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1D5F3B',
  },
  locationOptionText: {
    fontSize: 16,
    color: '#333333',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  switchInfo: {
    flex: 1,
    marginRight: 16,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    marginBottom: 4,
  },
  switchDescription: {
    fontSize: 14,
    color: '#666666',
  },
  submitButton: {
    backgroundColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalItemSelected: {
    backgroundColor: '#F2F9F6',
  },
  modalItemText: {
    fontSize: 16,
    color: '#333333',
  },
  modalItemTextSelected: {
    color: '#1D5F3B',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
  },
  loginButton: {
    backgroundColor: '#1D5F3B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  backButton: {
    backgroundColor: '#1D5F3B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default CreateCampaignScreen;