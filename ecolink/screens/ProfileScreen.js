import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  TextInput,
  Switch,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { queryClient, apiRequest } from '../utils/queryClient';
import Header from '../components/Header';
import { getCurrentLevel } from '../utils/constants';

const ProfileScreen = ({ navigation }) => {
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    bio: '',
    phone: '',
    address: '',
    notificationsEnabled: true,
  });
  
  // Buscar dados do perfil
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['/api/users/me'],
    queryFn: async () => {
      const res = await fetch('/api/users/me');
      if (!res.ok) throw new Error('Failed to fetch profile');
      return res.json();
    },
    enabled: isAuthenticated,
  });
  
  // Buscar estatísticas de impacto
  const { data: impactStats } = useQuery({
    queryKey: ['/api/users/me/impact'],
    queryFn: async () => {
      const res = await fetch('/api/users/me/impact');
      if (!res.ok) throw new Error('Failed to fetch impact stats');
      return res.json();
    },
    enabled: isAuthenticated,
  });
  
  // Mutação para atualizar perfil
  const updateProfileMutation = useMutation({
    mutationFn: (data) => apiRequest('PATCH', '/api/users/me', data),
    onSuccess: (data) => {
      updateProfile(data);
      queryClient.invalidateQueries({ queryKey: ['/api/users/me'] });
      setIsEditing(false);
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso');
    },
    onError: (error) => {
      Alert.alert('Erro', error.message || 'Erro ao atualizar perfil');
    },
  });
  
  // Iniciar edição
  const handleEdit = () => {
    if (profileData) {
      setEditForm({
        name: profileData.name || '',
        email: profileData.email || '',
        bio: profileData.bio || '',
        phone: profileData.phone || '',
        address: profileData.address || '',
        notificationsEnabled: profileData.notificationsEnabled !== false,
      });
    }
    setIsEditing(true);
  };
  
  // Salvar alterações
  const handleSave = () => {
    updateProfileMutation.mutate(editForm);
  };
  
  // Cancelar edição
  const handleCancel = () => {
    setIsEditing(false);
  };
  
  // Fazer logout
  const handleLogout = async () => {
    try {
      await logout();
      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao fazer logout');
    }
  };
  
  // Nível atual baseado nos ecoCoins
  const currentLevel = profileData?.ecoCoins 
    ? getCurrentLevel(profileData.ecoCoins) 
    : null;
  
  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <Header title="Perfil" showBack={false} />
        
        <View style={styles.emptyState}>
          <Ionicons name="person-circle-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Faça login para acessar seu perfil</Text>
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
  
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Header title="Perfil" showBack={false} />
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando perfil...</Text>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <Header 
        title="Perfil" 
        showBack={false}
        rightAction={
          isEditing 
            ? null
            : {
                icon: 'create-outline',
                onPress: handleEdit,
              }
        }
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {!isEditing ? (
          // Modo de visualização
          <>
            <View style={styles.profileHeader}>
              <View style={styles.profileImageContainer}>
                {profileData?.profileImage ? (
                  <Image 
                    source={{ uri: profileData.profileImage }} 
                    style={styles.profileImage}
                  />
                ) : (
                  <View style={styles.profileInitials}>
                    <Text style={styles.initialsText}>
                      {profileData?.name
                        ?.split(' ')
                        .map(n => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()}
                    </Text>
                  </View>
                )}
                
                {profileData?.userType === 'instituicao' && profileData?.verified && (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                  </View>
                )}
              </View>
              
              <Text style={styles.profileName}>{profileData?.name}</Text>
              <Text style={styles.profileType}>
                {profileData?.userType === 'doador' 
                  ? 'Doador' 
                  : profileData?.userType === 'instituicao' 
                    ? 'Instituição' 
                    : 'Administrador'}
              </Text>
              
              {profileData?.userType === 'instituicao' && !profileData?.verified && (
                <View style={styles.pendingVerification}>
                  <Ionicons name="time-outline" size={16} color="#F39C12" />
                  <Text style={styles.pendingText}>Verificação pendente</Text>
                </View>
              )}
            </View>
            
            {profileData?.userType === 'doador' && currentLevel && (
              <View style={styles.levelContainer}>
                <View style={styles.levelHeader}>
                  <Text style={styles.levelTitle}>Nível {currentLevel.level}</Text>
                  <Text style={styles.levelName}>{currentLevel.name}</Text>
                </View>
                
                <View style={styles.ecoCoinsContainer}>
                  <Ionicons name="leaf" size={20} color="#1D5F3B" />
                  <Text style={styles.ecoCoinsValue}>
                    {profileData.ecoCoins || 0} EcoCoins
                  </Text>
                </View>
                
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill,
                        { 
                          width: `${Math.min(
                            ((profileData.ecoCoins - currentLevel.minPoints) /
                            (currentLevel.maxPoints - currentLevel.minPoints)) * 100,
                            100
                          )}%` 
                        }
                      ]}
                    />
                  </View>
                  <View style={styles.progressLabels}>
                    <Text style={styles.progressMinLabel}>
                      {currentLevel.minPoints}
                    </Text>
                    <Text style={styles.progressMaxLabel}>
                      {currentLevel.maxPoints < Infinity 
                        ? currentLevel.maxPoints 
                        : '∞'}
                    </Text>
                  </View>
                </View>
                
                {impactStats && (
                  <TouchableOpacity 
                    style={styles.impactButton}
                    onPress={() => navigation.navigate('Impact')}
                  >
                    <Text style={styles.impactButtonText}>
                      Ver impacto ambiental
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color="#1D5F3B" />
                  </TouchableOpacity>
                )}
              </View>
            )}
            
            {profileData?.bio && (
              <View style={styles.infoSection}>
                <Text style={styles.infoTitle}>Sobre</Text>
                <Text style={styles.bioText}>{profileData.bio}</Text>
              </View>
            )}
            
            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Informações de contato</Text>
              
              <View style={styles.infoItem}>
                <Ionicons name="mail-outline" size={18} color="#666666" />
                <Text style={styles.infoText}>{profileData?.email}</Text>
              </View>
              
              {profileData?.phone && (
                <View style={styles.infoItem}>
                  <Ionicons name="call-outline" size={18} color="#666666" />
                  <Text style={styles.infoText}>{profileData.phone}</Text>
                </View>
              )}
              
              {profileData?.address && (
                <View style={styles.infoItem}>
                  <Ionicons name="location-outline" size={18} color="#666666" />
                  <Text style={styles.infoText}>{profileData.address}</Text>
                </View>
              )}
            </View>
            
            {profileData?.userType === 'doador' && (
              <TouchableOpacity 
                style={styles.activityButton}
                onPress={() => navigation.navigate('Donations')}
              >
                <Ionicons name="gift-outline" size={20} color="#1D5F3B" />
                <Text style={styles.activityButtonText}>Minhas doações</Text>
                <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
              </TouchableOpacity>
            )}
            
            {profileData?.userType === 'instituicao' && (
              <>
                <TouchableOpacity 
                  style={styles.activityButton}
                  onPress={() => navigation.navigate('Campaigns')}
                >
                  <Ionicons name="megaphone-outline" size={20} color="#1D5F3B" />
                  <Text style={styles.activityButtonText}>Minhas campanhas</Text>
                  <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.activityButton}
                  onPress={() => navigation.navigate('Items')}
                >
                  <Ionicons name="list-outline" size={20} color="#1D5F3B" />
                  <Text style={styles.activityButtonText}>Itens recebidos</Text>
                  <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
                </TouchableOpacity>
              </>
            )}
            
            <TouchableOpacity 
              style={styles.activityButton}
              onPress={() => navigation.navigate('Chat')}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={20} color="#1D5F3B" />
              <Text style={styles.activityButtonText}>Minhas mensagens</Text>
              <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>
            
            <View style={styles.settingsSection}>
              <Text style={styles.settingsTitle}>Configurações</Text>
              
              <TouchableOpacity style={styles.settingsItem}>
                <Ionicons name="notifications-outline" size={20} color="#666666" />
                <Text style={styles.settingsText}>Notificações</Text>
                <Switch
                  value={profileData?.notificationsEnabled !== false}
                  disabled={true}
                  trackColor={{ false: '#D9D9D9', true: '#AED6B9' }}
                  thumbColor={
                    profileData?.notificationsEnabled !== false 
                      ? '#1D5F3B' 
                      : '#F4F3F4'
                  }
                />
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.settingsItem}>
                <Ionicons name="lock-closed-outline" size={20} color="#666666" />
                <Text style={styles.settingsText}>Privacidade e segurança</Text>
                <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.settingsItem}>
                <Ionicons name="help-circle-outline" size={20} color="#666666" />
                <Text style={styles.settingsText}>Ajuda e suporte</Text>
                <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={20} color="#E74C3C" />
              <Text style={styles.logoutText}>Sair</Text>
            </TouchableOpacity>
          </>
        ) : (
          // Modo de edição
          <View style={styles.editForm}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Nome</Text>
              <TextInput
                style={styles.formInput}
                value={editForm.name}
                onChangeText={(text) => setEditForm({ ...editForm, name: text })}
                placeholder="Seu nome completo"
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>E-mail</Text>
              <TextInput
                style={styles.formInput}
                value={editForm.email}
                onChangeText={(text) => setEditForm({ ...editForm, email: text })}
                placeholder="Seu e-mail"
                keyboardType="email-address"
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Biografia</Text>
              <TextInput
                style={[styles.formInput, styles.textArea]}
                value={editForm.bio}
                onChangeText={(text) => setEditForm({ ...editForm, bio: text })}
                placeholder="Conte um pouco sobre você"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Telefone</Text>
              <TextInput
                style={styles.formInput}
                value={editForm.phone}
                onChangeText={(text) => setEditForm({ ...editForm, phone: text })}
                placeholder="Seu telefone"
                keyboardType="phone-pad"
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Endereço</Text>
              <TextInput
                style={styles.formInput}
                value={editForm.address}
                onChangeText={(text) => setEditForm({ ...editForm, address: text })}
                placeholder="Seu endereço"
              />
            </View>
            
            <View style={styles.formGroup}>
              <View style={styles.switchRow}>
                <Text style={styles.formLabel}>Notificações</Text>
                <Switch
                  value={editForm.notificationsEnabled}
                  onValueChange={(value) => 
                    setEditForm({ ...editForm, notificationsEnabled: value })
                  }
                  trackColor={{ false: '#D9D9D9', true: '#AED6B9' }}
                  thumbColor={editForm.notificationsEnabled ? '#1D5F3B' : '#F4F3F4'}
                />
              </View>
            </View>
            
            <View style={styles.editButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancel}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Salvar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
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
  scrollContent: {
    paddingBottom: 40,
  },
  emptyState: {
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
    marginTop: 16,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  profileInitials: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8F8F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1D5F3B',
  },
  verifiedBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: '#1D5F3B',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  profileType: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 8,
  },
  pendingVerification: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF9E6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  pendingText: {
    fontSize: 14,
    color: '#F39C12',
    marginLeft: 6,
  },
  levelContainer: {
    margin: 16,
    padding: 16,
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
  },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  levelTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  levelName: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  ecoCoinsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ecoCoinsValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1D5F3B',
    marginLeft: 8,
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1D5F3B',
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  progressMinLabel: {
    fontSize: 12,
    color: '#999999',
  },
  progressMaxLabel: {
    fontSize: 12,
    color: '#999999',
  },
  impactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  impactButtonText: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
    marginRight: 4,
  },
  infoSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  bioText: {
    fontSize: 16,
    color: '#666666',
    lineHeight: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 16,
    color: '#333333',
    marginLeft: 12,
  },
  activityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  activityButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#333333',
    marginLeft: 12,
  },
  settingsSection: {
    padding: 16,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingsText: {
    flex: 1,
    fontSize: 16,
    color: '#333333',
    marginLeft: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E74C3C',
  },
  logoutText: {
    fontSize: 16,
    color: '#E74C3C',
    fontWeight: '500',
    marginLeft: 8,
  },
  editForm: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333333',
  },
  textArea: {
    minHeight: 120,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#1D5F3B',
    borderRadius: 8,
    marginLeft: 8,
  },
  saveButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
});

export default ProfileScreen;