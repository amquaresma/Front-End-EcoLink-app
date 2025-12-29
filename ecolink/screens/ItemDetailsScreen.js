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
import { timeAgo } from '../utils/formatters';

const { width } = Dimensions.get('window');

const ItemDetailsScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const { user, isAuthenticated } = useAuth();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  
  // Buscar detalhes do item
  const { data: item, isLoading } = useQuery({
    queryKey: [`/api/items/${id}`],
    queryFn: async () => {
      const res = await fetch(`/api/items/${id}`);
      if (!res.ok) throw new Error('Failed to fetch item details');
      return res.json();
    },
  });
  
  // Buscar usuário dono do item
  const { data: owner } = useQuery({
    queryKey: [`/api/users/${item?.userId}`],
    queryFn: async () => {
      const res = await fetch(`/api/users/${item?.userId}`);
      if (!res.ok) throw new Error('Failed to fetch owner details');
      return res.json();
    },
    enabled: !!item?.userId,
  });
  
  // Solicitar contato
  const requestContactMutation = useMutation({
    mutationFn: () => 
      apiRequest('POST', `/api/items/${id}/request-contact`, {}),
    onSuccess: () => {
      Alert.alert(
        'Solicitação enviada',
        'O doador será notificado sobre seu interesse. Você poderá conversar assim que a solicitação for aceita.',
        [{ text: 'OK' }]
      );
    },
    onError: (error) => {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível solicitar contato',
        [{ text: 'OK' }]
      );
    },
  });
  
  // Solicitar item
  const requestItemMutation = useMutation({
    mutationFn: () => 
      apiRequest('POST', `/api/items/${id}/request`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/items/${id}`] });
      Alert.alert(
        'Solicitação enviada',
        'Sua solicitação foi enviada com sucesso. Aguarde a confirmação do doador.',
        [{ text: 'OK' }]
      );
    },
    onError: (error) => {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível solicitar o item',
        [{ text: 'OK' }]
      );
    },
  });
  
  // Salvar como favorito
  const toggleFavoriteMutation = useMutation({
    mutationFn: () => 
      apiRequest('POST', `/api/items/${id}/favorite`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/items/${id}`] });
    },
    onError: (error) => {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível marcar como favorito',
        [{ text: 'OK' }]
      );
    },
  });
  
  // Verificar se é o dono do item
  const isOwner = user?.id === item?.userId;
  
  // Verificar se o item está disponível
  const isAvailable = item?.status === 'disponivel';
  
  // Verificar se já solicitou o item
  const hasRequested = item?.requests?.some(req => req.userId === user?.id);
  
  // Verificar se é favorito
  const isFavorite = item?.favorites?.includes(user?.id);
  
  // Tratar navegação para o usuário
  const handleNavigateToUser = () => {
    if (owner?.userType === 'instituicao') {
      navigation.navigate('InstitutionDetails', { id: owner.id });
    } else {
      navigation.navigate('UserProfile', { id: owner.id });
    }
  };
  
  // Tratar ação para contatar o doador
  const handleContact = () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login necessário',
        'Você precisa estar logado para contatar o doador.',
        [
          { text: 'Cancelar' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }
    
    if (isOwner) {
      navigation.navigate('Chat');
      return;
    }
    
    requestContactMutation.mutate();
  };
  
  // Tratar ação para solicitar o item
  const handleRequestItem = () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login necessário',
        'Você precisa estar logado para solicitar este item.',
        [
          { text: 'Cancelar' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }
    
    Alert.alert(
      'Solicitar item',
      'Tem certeza que deseja solicitar este item? O doador será notificado sobre seu interesse.',
      [
        { text: 'Cancelar' },
        { text: 'Confirmar', onPress: () => requestItemMutation.mutate() }
      ]
    );
  };
  
  // Tratar ação para favoritar
  const handleToggleFavorite = () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login necessário',
        'Você precisa estar logado para favoritar itens.',
        [
          { text: 'Cancelar' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }
    
    toggleFavoriteMutation.mutate();
  };
  
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Header title="Detalhes do item" showBack={true} />
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando detalhes do item...</Text>
        </View>
      </View>
    );
  }
  
  if (!item) {
    return (
      <View style={styles.container}>
        <Header title="Detalhes do item" showBack={true} />
        
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#E74C3C" />
          <Text style={styles.errorTitle}>Item não encontrado</Text>
          <Text style={styles.errorSubtitle}>
            O item que você está procurando não existe ou foi removido.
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
        title="Detalhes do item" 
        showBack={true}
        transparent={true}
      />
      
      <ScrollView style={styles.scrollView}>
        {/* Imagens do item */}
        <View style={styles.imageContainer}>
          {item.images && item.images.length > 0 ? (
            <>
              <ScrollView 
                horizontal 
                pagingEnabled 
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(event) => {
                  const slide = Math.round(
                    event.nativeEvent.contentOffset.x / width
                  );
                  setActiveImageIndex(slide);
                }}
              >
                {item.images.map((image, index) => (
                  <Image 
                    key={index} 
                    source={{ uri: image }} 
                    style={styles.itemImage}
                    resizeMode="cover"
                  />
                ))}
              </ScrollView>
              
              {item.images.length > 1 && (
                <View style={styles.pagination}>
                  {item.images.map((_, index) => (
                    <View 
                      key={index} 
                      style={[
                        styles.paginationDot,
                        index === activeImageIndex && styles.paginationDotActive
                      ]} 
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.noImageContainer}>
              <Ionicons name="image-outline" size={64} color="#CCCCCC" />
              <Text style={styles.noImageText}>Sem imagem disponível</Text>
            </View>
          )}
          
          {!isAvailable && (
            <View style={styles.unavailableOverlay}>
              <Text style={styles.unavailableText}>INDISPONÍVEL</Text>
            </View>
          )}
        </View>
        
        {/* Seção de cabeçalho */}
        <View style={styles.itemHeader}>
          <View style={styles.itemTitleRow}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <TouchableOpacity 
              style={[
                styles.favoriteButton,
                isFavorite && styles.favoriteButtonActive
              ]}
              onPress={handleToggleFavorite}
              disabled={toggleFavoriteMutation.isPending}
            >
              <Ionicons 
                name={isFavorite ? "heart" : "heart-outline"} 
                size={24} 
                color={isFavorite ? "#E74C3C" : "#666666"} 
              />
            </TouchableOpacity>
          </View>
          
          <View style={styles.metadataRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
            
            <View style={styles.conditionBadge}>
              <Text style={styles.conditionText}>
                {item.condition === 'novo' 
                  ? 'Novo' 
                  : item.condition === 'usado_bom' 
                    ? 'Usado (Bom estado)' 
                    : 'Usado (Necessita reparo)'}
              </Text>
            </View>
          </View>
          
          {item.createdAt && (
            <Text style={styles.dateText}>
              Publicado {timeAgo(new Date(item.createdAt))}
            </Text>
          )}
        </View>
        
        {/* Seção de detalhes */}
        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}>Descrição</Text>
          <Text style={styles.descriptionText}>
            {item.description || 'Sem descrição disponível.'}
          </Text>
        </View>
        
        {/* Seção de localização */}
        {item.location && (
          <View style={styles.locationSection}>
            <Text style={styles.sectionTitle}>Localização</Text>
            
            <View style={styles.locationInfo}>
              <Ionicons name="location-outline" size={20} color="#666666" />
              <Text style={styles.locationText}>
                {item.location.address || 'Localização aproximada'}
              </Text>
            </View>
            
            {item.distance && (
              <View style={styles.distanceInfo}>
                <Ionicons name="navigate-outline" size={20} color="#666666" />
                <Text style={styles.distanceText}>
                  {item.distance < 1 
                    ? `${Math.round(item.distance * 1000)}m de distância` 
                    : `${item.distance.toFixed(1).replace('.0', '')}km de distância`}
                </Text>
              </View>
            )}
            
            <TouchableOpacity 
              style={styles.mapButton}
              onPress={() => navigation.navigate('MapView', { 
                initialLocation: {
                  latitude: item.location.latitude,
                  longitude: item.location.longitude,
                },
                itemId: item.id
              })}
            >
              <Text style={styles.mapButtonText}>Ver no mapa</Text>
              <Ionicons name="map-outline" size={16} color="#1D5F3B" />
            </TouchableOpacity>
          </View>
        )}
        
        {/* Seção do doador */}
        {owner && (
          <View style={styles.ownerSection}>
            <Text style={styles.sectionTitle}>Doador</Text>
            
            <TouchableOpacity 
              style={styles.ownerCard}
              onPress={handleNavigateToUser}
            >
              <View style={styles.ownerAvatar}>
                {owner.profileImage ? (
                  <Image 
                    source={{ uri: owner.profileImage }} 
                    style={styles.avatarImage}
                  />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>
                      {owner.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                
                {owner.userType === 'instituicao' && owner.verified && (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                  </View>
                )}
              </View>
              
              <View style={styles.ownerInfo}>
                <Text style={styles.ownerName}>{owner.name}</Text>
                <Text style={styles.ownerType}>
                  {owner.userType === 'doador' 
                    ? 'Doador' 
                    : owner.userType === 'instituicao' 
                      ? 'Instituição' 
                      : 'Administrador'}
                </Text>
                
                {owner.itemCount > 0 && (
                  <Text style={styles.ownerItemCount}>
                    {owner.itemCount} {owner.itemCount === 1 ? 'item' : 'itens'} doados
                  </Text>
                )}
              </View>
              
              <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>
          </View>
        )}
        
        {/* Seção de impacto ambiental */}
        <View style={styles.impactSection}>
          <Text style={styles.sectionTitle}>Impacto Ambiental</Text>
          
          <View style={styles.impactStats}>
            <View style={styles.impactStat}>
              <Ionicons name="leaf" size={28} color="#1D5F3B" />
              <Text style={styles.impactValue}>{item.impact?.co2 || 0}kg</Text>
              <Text style={styles.impactLabel}>CO₂ economizado</Text>
            </View>
            
            <View style={styles.impactStat}>
              <Ionicons name="water" size={28} color="#3498DB" />
              <Text style={styles.impactValue}>{item.impact?.water || 0}L</Text>
              <Text style={styles.impactLabel}>Água economizada</Text>
            </View>
            
            <View style={styles.impactStat}>
              <Ionicons name="flash" size={28} color="#F1C40F" />
              <Text style={styles.impactValue}>{item.impact?.energy || 0}kWh</Text>
              <Text style={styles.impactLabel}>Energia economizada</Text>
            </View>
          </View>
          
          <Text style={styles.impactNote}>
            Valores estimados com base na categoria do item e seu ciclo de vida.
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
              onPress={() => navigation.navigate('EditItem', { id: item.id })}
            >
              <Ionicons name="create-outline" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Editar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, styles.viewRequestsButton]}
              onPress={() => navigation.navigate('ItemRequests', { id: item.id })}
            >
              <Ionicons name="list-outline" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>
                Ver solicitações ({item.requests?.length || 0})
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity 
              style={[styles.contactButton, !isAvailable && styles.disabledButton]}
              onPress={handleContact}
              disabled={!isAvailable || requestContactMutation.isPending}
            >
              {requestContactMutation.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="chatbubble-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.contactButtonText}>Contatar Doador</Text>
                </>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.requestButton, 
                (!isAvailable || hasRequested) && styles.disabledButton
              ]}
              onPress={handleRequestItem}
              disabled={!isAvailable || hasRequested || requestItemMutation.isPending}
            >
              {requestItemMutation.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="hand-left-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.requestButtonText}>
                    {hasRequested ? 'Solicitado' : 'Solicitar'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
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
    height: 300,
    backgroundColor: '#F0F0F0',
  },
  itemImage: {
    width,
    height: 300,
  },
  noImageContainer: {
    width: '100%',
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
  },
  noImageText: {
    marginTop: 8,
    fontSize: 16,
    color: '#999999',
  },
  pagination: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#FFFFFF',
  },
  unavailableOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unavailableText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  itemHeader: {
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  itemTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemTitle: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  favoriteButtonActive: {
    backgroundColor: '#FDEDEC',
  },
  metadataRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: '#E8F8F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    color: '#1D5F3B',
  },
  conditionBadge: {
    backgroundColor: '#EBF5FB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  conditionText: {
    fontSize: 14,
    color: '#3498DB',
  },
  dateText: {
    fontSize: 14,
    color: '#999999',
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
  locationSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 8,
  },
  distanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  distanceText: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 8,
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  mapButtonText: {
    fontSize: 16,
    color: '#1D5F3B',
    fontWeight: '500',
    marginRight: 8,
  },
  ownerSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  ownerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
  },
  ownerAvatar: {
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
    backgroundColor: '#1D5F3B',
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
  ownerInfo: {
    flex: 1,
  },
  ownerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 2,
  },
  ownerType: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  ownerItemCount: {
    fontSize: 14,
    color: '#1D5F3B',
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
    flex: 1,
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
  requestButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D5F3B',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  requestButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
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
  viewRequestsButton: {
    backgroundColor: '#1D5F3B',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default ItemDetailsScreen;