import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator,
  Alert,
  Dimensions
} from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { queryClient, apiRequest } from '../utils/queryClient';
import { timeAgo, remainingDays } from '../utils/formatters';

const { width } = Dimensions.get('window');

const CampaignDetailsScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const { user, isAuthenticated } = useAuth();
  
  // Buscar detalhes da campanha
  const { data: campaign, isLoading } = useQuery({
    queryKey: [`/api/campaigns/${id}`],
    queryFn: async () => {
      const res = await fetch(`/api/campaigns/${id}`);
      if (!res.ok) throw new Error('Failed to fetch campaign details');
      return res.json();
    },
  });
  
  // Buscar instituição criadora da campanha
  const { data: institution } = useQuery({
    queryKey: [`/api/users/${campaign?.institutionId}`],
    queryFn: async () => {
      const res = await fetch(`/api/users/${campaign?.institutionId}`);
      if (!res.ok) throw new Error('Failed to fetch institution details');
      return res.json();
    },
    enabled: !!campaign?.institutionId,
  });
  
  // Buscar ativadores da campanha
  const { data: activators = [] } = useQuery({
    queryKey: [`/api/campaigns/${id}/activators`],
    queryFn: async () => {
      const res = await fetch(`/api/campaigns/${id}/activators`);
      if (!res.ok) throw new Error('Failed to fetch activators');
      return res.json();
    },
    enabled: !!campaign,
  });
  
  // Buscar itens relacionados à campanha
  const { data: items = [] } = useQuery({
    queryKey: [`/api/campaigns/${id}/items`],
    queryFn: async () => {
      const res = await fetch(`/api/campaigns/${id}/items`);
      if (!res.ok) throw new Error('Failed to fetch campaign items');
      return res.json();
    },
    enabled: !!campaign,
  });
  
  // Ativar campanha
  const activateCampaignMutation = useMutation({
    mutationFn: () => 
      apiRequest('POST', `/api/campaigns/${id}/activate`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/campaigns/${id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/campaigns/${id}/activators`] });
      Alert.alert(
        'Campanha ativada',
        'Você agora está participando desta campanha. Obrigado por contribuir!',
        [{ text: 'OK' }]
      );
    },
    onError: (error) => {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível ativar a campanha',
        [{ text: 'OK' }]
      );
    },
  });
  
  // Contatar instituição
  const contactInstitutionMutation = useMutation({
    mutationFn: () => 
      apiRequest('POST', `/api/messages/start`, { receiverId: campaign?.institutionId }),
    onSuccess: (data) => {
      navigation.navigate('ChatDetail', { 
        id: campaign?.institutionId,
        name: institution?.name,
        profileImage: institution?.profileImage
      });
    },
    onError: (error) => {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível iniciar conversa',
        [{ text: 'OK' }]
      );
    },
  });
  
  // Verificar se é o criador da campanha
  const isOwner = user?.id === campaign?.institutionId;
  
  // Verificar se já é um ativador
  const isActivator = activators.some(activator => activator.id === user?.id);
  
  // Verificar se a campanha está ativa
  const isActive = campaign?.status === 'ativa' || campaign?.status === 'urgente';
  
  // Calculando progresso da campanha
  const progress = campaign?.targetItems
    ? Math.min(Math.round((campaign.currentItems / campaign.targetItems) * 100), 100)
    : 0;
  
  // Calcular dias restantes
  const daysLeft = campaign?.deadline 
    ? remainingDays(new Date(campaign.deadline))
    : null;
  
  // Tratar navegação para a instituição
  const handleNavigateToInstitution = () => {
    if (institution) {
      navigation.navigate('InstitutionDetails', { id: institution.id });
    }
  };
  
  // Tratar ação para ativar campanha
  const handleActivateCampaign = () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login necessário',
        'Você precisa estar logado para ativar esta campanha.',
        [
          { text: 'Cancelar' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }
    
    Alert.alert(
      'Ativar campanha',
      'Ao ativar esta campanha, você se compromete a ajudar na arrecadação de itens. Deseja continuar?',
      [
        { text: 'Cancelar' },
        { text: 'Confirmar', onPress: () => activateCampaignMutation.mutate() }
      ]
    );
  };
  
  // Tratar ação para contatar instituição
  const handleContactInstitution = () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login necessário',
        'Você precisa estar logado para contatar a instituição.',
        [
          { text: 'Cancelar' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }
    
    contactInstitutionMutation.mutate();
  };
  
  // Tratar ação para doar para a campanha
  const handleDonate = () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login necessário',
        'Você precisa estar logado para doar para esta campanha.',
        [
          { text: 'Cancelar' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }
    
    navigation.navigate('CreateItem', { campaignId: id });
  };
  
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Header title="Detalhes da campanha" showBack={true} />
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando detalhes da campanha...</Text>
        </View>
      </View>
    );
  }
  
  if (!campaign) {
    return (
      <View style={styles.container}>
        <Header title="Detalhes da campanha" showBack={true} />
        
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#E74C3C" />
          <Text style={styles.errorTitle}>Campanha não encontrada</Text>
          <Text style={styles.errorSubtitle}>
            A campanha que você está procurando não existe ou foi removida.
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
  
  return (
    <View style={styles.container}>
      <Header 
        title="Detalhes da campanha" 
        showBack={true}
        transparent={true}
      />
      
      <ScrollView style={styles.scrollView}>
        {/* Imagem da campanha */}
        <View style={styles.imageContainer}>
          {campaign.image ? (
            <Image 
              source={{ uri: campaign.image }} 
              style={styles.campaignImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.noImageContainer}>
              <Ionicons name="image-outline" size={64} color="#CCCCCC" />
              <Text style={styles.noImageText}>Sem imagem disponível</Text>
            </View>
          )}
          
          {campaign.status === 'urgente' && (
            <View style={styles.urgentBadge}>
              <Ionicons name="alert-circle" size={16} color="#FFFFFF" />
              <Text style={styles.urgentText}>URGENTE</Text>
            </View>
          )}
          
          {!isActive && (
            <View style={styles.inactiveBadge}>
              <Text style={styles.inactiveText}>
                {campaign.status === 'concluida' ? 'CONCLUÍDA' : 'CANCELADA'}
              </Text>
            </View>
          )}
        </View>
        
        {/* Seção de cabeçalho */}
        <View style={styles.campaignHeader}>
          <Text style={styles.campaignTitle}>{campaign.title}</Text>
          
          {campaign.createdAt && (
            <Text style={styles.dateText}>
              Criada {timeAgo(new Date(campaign.createdAt))}
            </Text>
          )}
          
          {/* Progresso da campanha */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressText}>{progress}% completo</Text>
              <Text style={styles.progressCount}>
                {campaign.currentItems}/{campaign.targetItems} itens
              </Text>
            </View>
            
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { width: `${progress}%` },
                  progress >= 100 && styles.progressComplete
                ]} 
              />
            </View>
            
            {daysLeft !== null && (
              <View style={styles.deadlineContainer}>
                <Ionicons name="time-outline" size={16} color="#666666" />
                <Text style={styles.deadlineText}>
                  {daysLeft > 0 
                    ? `${daysLeft} dias restantes` 
                    : 'Prazo encerrado'}
                </Text>
              </View>
            )}
          </View>
        </View>
        
        {/* Seção de detalhes */}
        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}>Descrição</Text>
          <Text style={styles.descriptionText}>
            {campaign.description || 'Sem descrição disponível.'}
          </Text>
        </View>
        
        {/* Seção da instituição */}
        {institution && (
          <View style={styles.institutionSection}>
            <Text style={styles.sectionTitle}>Instituição</Text>
            
            <TouchableOpacity 
              style={styles.institutionCard}
              onPress={handleNavigateToInstitution}
            >
              <View style={styles.institutionAvatar}>
                {institution.profileImage ? (
                  <Image 
                    source={{ uri: institution.profileImage }} 
                    style={styles.avatarImage}
                  />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>
                      {institution.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                
                {institution.verified && (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                  </View>
                )}
              </View>
              
              <View style={styles.institutionInfo}>
                <Text style={styles.institutionName}>{institution.name}</Text>
                {institution.bio && (
                  <Text style={styles.institutionBio} numberOfLines={2}>
                    {institution.bio}
                  </Text>
                )}
                
                {institution.campaignCount > 0 && (
                  <Text style={styles.institutionCampaignCount}>
                    {institution.campaignCount} {institution.campaignCount === 1 ? 'campanha' : 'campanhas'} criadas
                  </Text>
                )}
              </View>
              
              <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>
          </View>
        )}
        
        {/* Seção de ativadores */}
        <View style={styles.activatorsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ativadores</Text>
            <Text style={styles.activatorCount}>
              {activators.length} {activators.length === 1 ? 'participante' : 'participantes'}
            </Text>
          </View>
          
          {activators.length > 0 ? (
            <View style={styles.activatorList}>
              {activators.slice(0, 5).map((activator, index) => (
                <View key={index} style={styles.activatorItem}>
                  <View style={styles.activatorAvatar}>
                    {activator.profileImage ? (
                      <Image 
                        source={{ uri: activator.profileImage }} 
                        style={styles.smallAvatarImage}
                      />
                    ) : (
                      <View style={styles.smallAvatarPlaceholder}>
                        <Text style={styles.smallAvatarText}>
                          {activator.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.activatorName}>{activator.name}</Text>
                </View>
              ))}
              
              {activators.length > 5 && (
                <TouchableOpacity 
                  style={styles.moreActivatorsButton}
                  onPress={() => navigation.navigate('CampaignActivators', { id })}
                >
                  <Text style={styles.moreActivatorsText}>
                    Ver mais {activators.length - 5} ativadores
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.emptyActivators}>
              <Text style={styles.emptyActivatorsText}>
                Nenhum ativador ainda. Seja o primeiro!
              </Text>
            </View>
          )}
        </View>
        
        {/* Seção de itens necessários */}
        <View style={styles.itemsSection}>
          <Text style={styles.sectionTitle}>Itens necessários</Text>
          
          {campaign.neededItems && campaign.neededItems.length > 0 ? (
            <View style={styles.neededItemsList}>
              {campaign.neededItems.map((item, index) => (
                <View key={index} style={styles.neededItemBadge}>
                  <Text style={styles.neededItemText}>{item}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noItemsText}>
              Esta campanha aceita qualquer tipo de item.
            </Text>
          )}
        </View>
        
        {/* Seção de itens doados */}
        {items.length > 0 && (
          <View style={styles.donatedItemsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Itens doados</Text>
              <TouchableOpacity onPress={() => navigation.navigate('CampaignItems', { id })}>
                <Text style={styles.viewAllText}>Ver todos</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.donatedItemsScroll}
            >
              {items.slice(0, 5).map((item, index) => (
                <TouchableOpacity 
                  key={index}
                  style={styles.donatedItemCard}
                  onPress={() => navigation.navigate('ItemDetails', { id: item.id })}
                >
                  <Image 
                    source={{ uri: item.images?.[0] || 'https://via.placeholder.com/100' }} 
                    style={styles.donatedItemImage}
                    resizeMode="cover"
                  />
                  <Text style={styles.donatedItemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.donatedItemCategory} numberOfLines={1}>
                    {item.category}
                  </Text>
                </TouchableOpacity>
              ))}
              
              {items.length > 5 && (
                <TouchableOpacity 
                  style={styles.moreItemsButton}
                  onPress={() => navigation.navigate('CampaignItems', { id })}
                >
                  <Text style={styles.moreItemsText}>
                    Ver mais {items.length - 5} itens
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color="#1D5F3B" />
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>
        )}
        
        {/* Seção de impacto ambiental */}
        <View style={styles.impactSection}>
          <Text style={styles.sectionTitle}>Impacto Ambiental</Text>
          
          <View style={styles.impactStats}>
            <View style={styles.impactStat}>
              <Ionicons name="leaf" size={28} color="#1D5F3B" />
              <Text style={styles.impactValue}>{campaign.impact?.co2 || 0}kg</Text>
              <Text style={styles.impactLabel}>CO₂ economizado</Text>
            </View>
            
            <View style={styles.impactStat}>
              <Ionicons name="water" size={28} color="#3498DB" />
              <Text style={styles.impactValue}>{campaign.impact?.water || 0}L</Text>
              <Text style={styles.impactLabel}>Água economizada</Text>
            </View>
            
            <View style={styles.impactStat}>
              <Ionicons name="flash" size={28} color="#F1C40F" />
              <Text style={styles.impactValue}>{campaign.impact?.energy || 0}kWh</Text>
              <Text style={styles.impactLabel}>Energia economizada</Text>
            </View>
          </View>
          
          <Text style={styles.impactNote}>
            Valores estimados com base nos itens já doados para esta campanha.
          </Text>
        </View>
        
        {/* Espaço para o botão fixo na parte inferior */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
      
      {/* Botões de ação */}
      <View style={styles.actionBar}>
        {isOwner ? (
          <>
            <TouchableOpacity 
              style={[styles.actionButton, styles.editButton]}
              onPress={() => navigation.navigate('EditCampaign', { id })}
            >
              <Ionicons name="create-outline" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Editar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, styles.manageButton]}
              onPress={() => navigation.navigate('ManageCampaign', { id })}
            >
              <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Gerenciar</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity 
              style={[styles.contactButton, !isActive && styles.disabledButton]}
              onPress={handleContactInstitution}
              disabled={!isActive || contactInstitutionMutation.isPending}
            >
              {contactInstitutionMutation.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="chatbubble-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.contactButtonText}>Contatar</Text>
                </>
              )}
            </TouchableOpacity>
            
            {isActivator ? (
              <TouchableOpacity 
                style={[styles.donateButton, !isActive && styles.disabledButton]}
                onPress={handleDonate}
                disabled={!isActive}
              >
                <Ionicons name="gift-outline" size={20} color="#FFFFFF" />
                <Text style={styles.donateButtonText}>Doar item</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={[
                  styles.activateButton, 
                  !isActive && styles.disabledButton,
                  activateCampaignMutation.isPending && styles.loadingButton
                ]}
                onPress={handleActivateCampaign}
                disabled={!isActive || activateCampaignMutation.isPending}
              >
                {activateCampaignMutation.isPending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="people-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.activateButtonText}>Ativar campanha</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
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
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
    backgroundColor: '#F0F0F0',
  },
  campaignImage: {
    width: '100%',
    height: 200,
  },
  noImageContainer: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
  },
  noImageText: {
    marginTop: 8,
    fontSize: 16,
    color: '#999999',
  },
  urgentBadge: {
    position: 'absolute',
    top: 16,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7E22CD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  urgentText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  inactiveBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inactiveText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  campaignHeader: {
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  campaignTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: '#999999',
    marginBottom: 16,
  },
  progressSection: {
    marginBottom: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  progressCount: {
    fontSize: 14,
    color: '#666666',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E5E5',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3498DB',
  },
  progressComplete: {
    backgroundColor: '#1D5F3B',
  },
  deadlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deadlineText: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 8,
  },
  detailsSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666666',
  },
  institutionSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  institutionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
  },
  institutionAvatar: {
    position: 'relative',
    marginRight: 12,
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#3498DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#3498DB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  institutionInfo: {
    flex: 1,
  },
  institutionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 2,
  },
  institutionBio: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  institutionCampaignCount: {
    fontSize: 14,
    color: '#3498DB',
  },
  activatorsSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  activatorCount: {
    fontSize: 14,
    color: '#999999',
  },
  activatorList: {
    marginTop: 8,
  },
  activatorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  activatorAvatar: {
    marginRight: 12,
  },
  smallAvatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  smallAvatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1D5F3B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallAvatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  activatorName: {
    fontSize: 16,
    color: '#333333',
  },
  moreActivatorsButton: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  moreActivatorsText: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  emptyActivators: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
  },
  emptyActivatorsText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
  },
  itemsSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  neededItemsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  neededItemBadge: {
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
  },
  noItemsText: {
    fontSize: 14,
    color: '#666666',
    fontStyle: 'italic',
  },
  donatedItemsSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  viewAllText: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  donatedItemsScroll: {
    paddingVertical: 8,
  },
  donatedItemCard: {
    width: 120,
    marginRight: 12,
  },
  donatedItemImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
  },
  donatedItemTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    marginBottom: 2,
  },
  donatedItemCategory: {
    fontSize: 12,
    color: '#666666',
  },
  moreItemsButton: {
    width: 120,
    height: 120,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  moreItemsText: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 8,
  },
  impactSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  impactStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  impactStat: {
    flex: 1,
    alignItems: 'center',
  },
  impactValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 8,
    marginBottom: 4,
  },
  impactLabel: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  impactNote: {
    fontSize: 12,
    color: '#999999',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 80,
  },
  actionBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  contactButton: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3498DB',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  contactButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 8,
  },
  activateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D5F3B',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  activateButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 8,
  },
  donateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D5F3B',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  donateButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  loadingButton: {
    opacity: 0.8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  editButton: {
    backgroundColor: '#3498DB',
    marginRight: 8,
  },
  manageButton: {
    backgroundColor: '#1D5F3B',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default CampaignDetailsScreen;