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
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { queryClient, apiRequest } from '../utils/queryClient';
import { ITEM_CATEGORIES, ITEM_CONDITIONS } from '../utils/constants';

const CreateItemScreen = ({ route, navigation }) => {
  const { campaignId } = route.params || {};
  const { isAuthenticated } = useAuth();
  
  // Estado do formulário
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [images, setImages] = useState([]);
  const [address, setAddress] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [errors, setErrors] = useState({});
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showConditionModal, setShowConditionModal] = useState(false);
  
  // Buscar campanhas (se for doação para campanha)
  const { data: campaign } = useQuery({
    queryKey: [`/api/campaigns/${campaignId}`],
    queryFn: async () => {
      const res = await fetch(`/api/campaigns/${campaignId}`);
      if (!res.ok) throw new Error('Failed to fetch campaign details');
      return res.json();
    },
    enabled: !!campaignId,
  });
  
  // Mutação para criar item
  const createItemMutation = useMutation({
    mutationFn: (formData) => 
      apiRequest('POST', '/api/items', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/items'] });
      Alert.alert(
        'Sucesso',
        'Item criado com sucesso!',
        [
          { 
            text: 'OK', 
            onPress: () => campaignId 
              ? navigation.navigate('CampaignDetails', { id: campaignId })
              : navigation.navigate('Donations')
          }
        ]
      );
    },
    onError: (error) => {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível criar o item',
        [{ text: 'OK' }]
      );
    },
  });
  
  // Validar campos
  const validateForm = () => {
    const newErrors = {};
    
    if (!title) newErrors.title = 'Título é obrigatório';
    if (!description) newErrors.description = 'Descrição é obrigatória';
    if (!category) newErrors.category = 'Categoria é obrigatória';
    if (!condition) newErrors.condition = 'Condição é obrigatória';
    if (!useCurrentLocation && !address) newErrors.address = 'Endereço é obrigatório';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Enviar formulário
  const handleSubmit = async () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login necessário',
        'Você precisa estar logado para doar itens',
        [
          { text: 'Cancelar' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }
    
    if (!validateForm()) return;
    
    // Preparar dados do formulário
    const formData = {
      title,
      description,
      category,
      condition,
      status: 'disponivel',
      images,
      location: useCurrentLocation ? null : { address },
    };
    
    // Se for doação para campanha, adicionar ID da campanha
    if (campaignId) {
      formData.campaignId = campaignId;
    }
    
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
          ...formData.location,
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
    }
    
    createItemMutation.mutate(formData);
  };
  
  // Selecionar imagens da galeria
  const pickImages = async () => {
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
      aspect: [4, 3],
      quality: 0.8,
      allowsMultipleSelection: true,
      maxSelected: 5 - images.length,
    });
    
    if (!result.canceled && result.assets) {
      const newImages = result.assets.map(asset => asset.uri);
      
      if (images.length + newImages.length > 5) {
        Alert.alert(
          'Limite de imagens',
          'Você pode adicionar no máximo 5 imagens',
          [{ text: 'OK' }]
        );
        return;
      }
      
      setImages([...images, ...newImages]);
      setErrors({ ...errors, images: null });
    }
  };
  
  // Capturar foto da câmera
  const captureImage = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'É necessário permitir o acesso à câmera para tirar fotos',
        [{ text: 'OK' }]
      );
      return;
    }
    
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      if (images.length >= 5) {
        Alert.alert(
          'Limite de imagens',
          'Você pode adicionar no máximo 5 imagens',
          [{ text: 'OK' }]
        );
        return;
      }
      
      setImages([...images, result.assets[0].uri]);
      setErrors({ ...errors, images: null });
    }
  };
  
  // Remover imagem
  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };
  
  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <Header title="Doar item" showBack={true} />
        
        <View style={styles.emptyContainer}>
          <Ionicons name="log-in-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Faça login para doar itens</Text>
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
      <Header 
        title={campaignId ? 'Doar para campanha' : 'Doar item'} 
        showBack={true}
      />
      
      {campaignId && campaign && (
        <View style={styles.campaignBanner}>
          <Ionicons name="megaphone" size={20} color="#FFFFFF" />
          <Text style={styles.campaignText} numberOfLines={1}>
            Doação para: {campaign.title}
          </Text>
        </View>
      )}
      
      <ScrollView style={styles.scrollView}>
        <View style={styles.form}>
          {/* Título */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Título</Text>
            <TextInput
              style={[styles.input, errors.title && styles.inputError]}
              placeholder="Ex: Sofá de 3 lugares"
              value={title}
              onChangeText={setTitle}
              maxLength={50}
            />
            {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
            <Text style={styles.charCounter}>{title.length}/50</Text>
          </View>
          
          {/* Descrição */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Descrição</Text>
            <TextInput
              style={[styles.textArea, errors.description && styles.inputError]}
              placeholder="Descreva o item, estado de conservação, detalhes importantes, etc."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
            />
            {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
            <Text style={styles.charCounter}>{description.length}/500</Text>
          </View>
          
          {/* Categoria */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Categoria</Text>
            <TouchableOpacity
              style={[styles.selector, errors.category && styles.inputError]}
              onPress={() => setShowCategoryModal(true)}
            >
              <Text style={category ? styles.selectorText : styles.placeholderText}>
                {category 
                  ? ITEM_CATEGORIES.find(c => c.value === category)?.label 
                  : 'Selecione uma categoria'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666666" />
            </TouchableOpacity>
            {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}
          </View>
          
          {/* Condição */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Condição</Text>
            <TouchableOpacity
              style={[styles.selector, errors.condition && styles.inputError]}
              onPress={() => setShowConditionModal(true)}
            >
              <Text style={condition ? styles.selectorText : styles.placeholderText}>
                {condition 
                  ? ITEM_CONDITIONS.find(c => c.value === condition)?.label 
                  : 'Selecione a condição do item'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666666" />
            </TouchableOpacity>
            {errors.condition && <Text style={styles.errorText}>{errors.condition}</Text>}
          </View>
          
          {/* Imagens */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Fotos do item (máximo 5)</Text>
            <View style={styles.imagesContainer}>
              {images.map((uri, index) => (
                <View key={index} style={styles.imageContainer}>
                  <Image source={{ uri }} style={styles.image} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons name="close-circle" size={24} color="#E74C3C" />
                  </TouchableOpacity>
                </View>
              ))}
              
              {images.length < 5 && (
                <View style={styles.addImageContainer}>
                  <TouchableOpacity
                    style={styles.addImageButton}
                    onPress={pickImages}
                  >
                    <Ionicons name="images-outline" size={24} color="#666666" />
                    <Text style={styles.addImageText}>Galeria</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.addImageButton}
                    onPress={captureImage}
                  >
                    <Ionicons name="camera-outline" size={24} color="#666666" />
                    <Text style={styles.addImageText}>Câmera</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
            <Text style={styles.helperText}>
              Adicione fotos claras para aumentar as chances de doação
            </Text>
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
                <Text style={styles.locationOptionText}>Usar minha localização atual</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.locationOption}
                onPress={() => setUseCurrentLocation(false)}
              >
                <View style={styles.radio}>
                  {!useCurrentLocation && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.locationOptionText}>Informar endereço manualmente</Text>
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
            
            <Text style={styles.helperText}>
              Sua localização exata não será compartilhada com outros usuários
            </Text>
          </View>
          
          {/* Termos e responsabilidade */}
          <View style={styles.terms}>
            <Ionicons name="information-circle-outline" size={20} color="#666666" />
            <Text style={styles.termsText}>
              Ao doar um item, você declara ser o proprietário legítimo e estar ciente que está doando sem esperar compensação financeira.
            </Text>
          </View>
          
          {/* Botão de envio */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={createItemMutation.isPending}
          >
            {createItemMutation.isPending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>Doar item</Text>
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
                    category === item.value && styles.modalItemSelected
                  ]}
                  onPress={() => {
                    setCategory(item.value);
                    setShowCategoryModal(false);
                  }}
                >
                  <Text style={[
                    styles.modalItemText,
                    category === item.value && styles.modalItemTextSelected
                  ]}>
                    {item.label}
                  </Text>
                  
                  {category === item.value && (
                    <Ionicons name="checkmark" size={20} color="#1D5F3B" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
      
      {/* Modal de seleção de condição */}
      <Modal
        visible={showConditionModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowConditionModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecione a condição</Text>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setShowConditionModal(false)}
              >
                <Ionicons name="close" size={24} color="#666666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView>
              {ITEM_CONDITIONS.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.modalItem,
                    condition === item.value && styles.modalItemSelected
                  ]}
                  onPress={() => {
                    setCondition(item.value);
                    setShowConditionModal(false);
                  }}
                >
                  <Text style={[
                    styles.modalItemText,
                    condition === item.value && styles.modalItemTextSelected
                  ]}>
                    {item.label}
                  </Text>
                  
                  {condition === item.value && (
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
  campaignBanner: {
    backgroundColor: '#1D5F3B',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  campaignText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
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
    minHeight: 120,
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
  selector: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectorText: {
    fontSize: 16,
    color: '#333333',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999999',
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  imageContainer: {
    width: 100,
    height: 100,
    margin: 4,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  addImageContainer: {
    flexDirection: 'row',
    margin: 4,
  },
  addImageButton: {
    width: 100,
    height: 100,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
  },
  addImageText: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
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
  terms: {
    flexDirection: 'row',
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#666666',
    marginLeft: 8,
    lineHeight: 20,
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
});

export default CreateItemScreen;