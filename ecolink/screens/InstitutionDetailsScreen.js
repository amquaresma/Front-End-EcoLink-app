import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator,
  Alert,
  FlatList
} from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import CampaignCard from '../components/CampaignCard';
import ItemCard from '../components/ItemCard';
import { queryClient, apiRequest } from '../utils/queryClient';

const InstitutionDetailsScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const { user, isAuthenticated } = useAuth();
  
  // Buscar detalhes da instituição
  const { data: institution, isLoading } = useQuery({
    queryKey: [`/api/users/${id}`],
    queryFn: async () => {
      const res = await fetch(`/api/users/${id}`);
      if (!res.ok) throw new Error('Failed to fetch institution details');
      return res.json();
    },
  });
  
  // Buscar campanhas da instituição
  const { data: campaigns = [] } = useQuery({
    queryKey: [`/api/campaigns?institutionId=${id}`],
    queryFn: async () => {
      const res = await fetch(`/api/campaigns?institutionId=${id}`);
      if (!res.ok) throw new Error('Failed to fetch institution campaigns');
      return res.json();
    },
    enabled: !!institution,
  });
  
  // Buscar itens da instituição
  const { data: items = [] } = useQuery({
    queryKey: [`/api/items?userId=${id}`],
    queryFn: async () => {
      const res = await fetch(`/api/items?userId=${id}`);
      if (!res.ok) throw new Error('Failed to fetch institution items');
      return res.json();
    },
    enabled: !!institution,
  });
  
  // Contatar instituição
  const contactInstitutionMutation = useMutation({
    mutationFn: () => 
      apiRequest('POST', `/api/messages/start`, { receiverId: id }),
    onSuccess: (data) => {
      navigation.navigate('ChatDetail', { 
        id: id,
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
  
  // Verificar se é o próprio usuário
  const isOwnProfile = user?.id === institution?.id;
  
  // Filtrar campanhas ativas
  const activeCampaigns = campaigns.filter(
    campaign => campaign.status === 'ativa' || campaign.status === 'urgente'
  );
  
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
  
  // Renderizar item da campanha
  const renderCampaignItem = ({ item }) => (
    <CampaignCard 
      campaign={item} 
      onPress={() => navigation.navigate('CampaignDetails', { id: item.id })}
      expanded={true}
    />
  );
  
  // Renderizar item disponível
  const renderItemCard = ({ item }) => (
    <ItemCard 
      item={item} 
      onPress={() => navigation.navigate('ItemDetails', { id: item.id })}
    />
  );
  
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Header title="Detalhes da instituição" showBack={true} />
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando detalhes da instituição...</Text>
        </View>
      </View>
    );
  }
  
  if (!institution || institution.userType !== 'instituicao') {
    return (
      <View style={styles.container}>
        <Header title="Detalhes da instituição" showBack={true} />
        
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#E74C3C" />
          <Text style={styles.errorTitle}>Instituição não encontrada</Text>
          <Text style={styles.errorSubtitle}>
            A instituição que você está procurando não existe ou foi removida.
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
      <Header title="Instituição" showBack={true} />
      
      <ScrollView style={styles.scrollView}>
        {/* Cabeçalho da instituição */}
        <View style={styles.profileHeader}>
          <View style={styles.profileImageContainer}>
            {institution.profileImage ? (
              <Image 
                source={{ uri: institution.profileImage }} 
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.profileInitials}>
                <Text style={styles.initialsText}>
                  {institution.name
                    ?.split(' ')
                    .map(n => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </Text>
              </View>
            )}
            
            {institution.verified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              </View>
            )}
          </View>
          
          <Text style={styles.institutionName}>{institution.name}</Text>
          
          {institution.verified ? (
            <View style={styles.verificationStatus}>
              <Ionicons name="checkmark-circle" size={16} color="#3498DB" />
              <Text style={styles.verifiedText}>Instituição verificada</Text>
            </View>
          ) : (
            <View style={styles.verificationStatus}>
              <Ionicons name="time-outline" size={16} color="#F39C12" />
              <Text style={styles.pendingText}>Verificação pendente</Text>
            </View>
          )}
          
          {!isOwnProfile && (
            <TouchableOpacity 
              style={styles.contactButton}
              onPress={handleContactInstitution}
              disabled={contactInstitutionMutation.isPending}
            >
              {contactInstitutionMutation.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="chatbubble-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.contactButtonText}>Contatar</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
        
        {/* Sobre a instituição */}
        <View style={styles.aboutSection}>
          <Text style={styles.sectionTitle}>Sobre</Text>
          <Text style={styles.bioText}>
            {institution.bio || 'Nenhuma descrição disponível.'}
          </Text>
        </View>
        
        {/* Informações de contato */}
        <View style={styles.contactInfoSection}>
          <Text style={styles.sectionTitle}>Informações de contato</Text>
          
          <View style={styles.contactItem}>
            <Ionicons name="mail-outline" size={18} color="#666666" />
            <Text style={styles.contactText}>{institution.email}</Text>
          </View>
          
          {institution.phone && (
            <View style={styles.contactItem}>
              <Ionicons name="call-outline" size={18} color="#666666" />
              <Text style={styles.contactText}>{institution.phone}</Text>
            </View>
          )}
          
          {institution.address && (
            <View style={styles.contactItem}>
              <Ionicons name="location-outline" size={18} color="#666666" />
              <Text style={styles.contactText}>{institution.address}</Text>
            </View>
          )}
          
          {institution.website && (
            <View style={styles.contactItem}>
              <Ionicons name="globe-outline" size={18} color="#666666" />
              <Text style={styles.contactText}>{institution.website}</Text>
            </View>
          )}
        </View>
        
        {/* Campanhas ativas */}
        <View style={styles.campaignsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Campanhas ativas</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Campaigns', { institutionId: id })}>
              <Text style={styles.viewAllText}>Ver todas</Text>
            </TouchableOpacity>
          </View>
          
          {activeCampaigns.length > 0 ? (
            <FlatList
              data={activeCampaigns.slice(0, 3)}
              renderItem={renderCampaignItem}
              keyExtractor={item => item.id.toString()}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="megaphone-outline" size={48} color="#CCCCCC" />
              <Text style={styles.emptyText}>
                Nenhuma campanha ativa no momento
              </Text>
            </View>
          )}
        </View>
        
        {/* Itens disponíveis */}
        <View style={styles.itemsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Itens disponíveis</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Explore', { userId: id })}>
              <Text style={styles.viewAllText}>Ver todos</Text>
            </TouchableOpacity>
          </View>
          
          {items.length > 0 ? (
            <View style={styles.itemsGrid}>
              {items.slice(0, 4).map(item => (
                <ItemCard 
                  key={item.id.toString()}
                  item={item} 
                  onPress={() => navigation.navigate('ItemDetails', { id: item.id })}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="cube-outline" size={48} color="#CCCCCC" />
              <Text style={styles.emptyText}>
                Nenhum item disponível no momento
              </Text>
            </View>
          )}
        </View>
        
        {/* Estatísticas */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Estatísticas</Text>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{institution.stats?.donations || 0}</Text>
              <Text style={styles.statLabel}>Doações recebidas</Text>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{institution.stats?.campaigns || 0}</Text>
              <Text style={styles.statLabel}>Campanhas realizadas</Text>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{institution.stats?.donors || 0}</Text>
              <Text style={styles.statLabel}>Doadores ativos</Text>
            </View>
          </View>
        </View>
        
        {/* Impacto */}
        <View style={styles.impactSection}>
          <Text style={styles.sectionTitle}>Impacto</Text>
          
          <View style={styles.impactGrid}>
            <View style={styles.impactCard}>
              <Ionicons name="leaf" size={28} color="#1D5F3B" />
              <Text style={styles.impactValue}>{institution.impact?.co2 || 0}kg</Text>
              <Text style={styles.impactLabel}>CO₂ economizado</Text>
            </View>
            
            <View style={styles.impactCard}>
              <Ionicons name="water" size={28} color="#3498DB" />
              <Text style={styles.impactValue}>{institution.impact?.water || 0}L</Text>
              <Text style={styles.impactLabel}>Água economizada</Text>
            </View>
            
            <View style={styles.impactCard}>
              <Ionicons name="flash" size={28} color="#F1C40F" />
              <Text style={styles.impactValue}>{institution.impact?.energy || 0}kWh</Text>
              <Text style={styles.impactLabel}>Energia economizada</Text>
            </View>
            
            <View style={styles.impactCard}>
              <Ionicons name="people" size={28} color="#9B59B6" />
              <Text style={styles.impactValue}>{institution.impact?.people || 0}</Text>
              <Text style={styles.impactLabel}>Pessoas beneficiadas</Text>
            </View>
          </View>
        </View>
      </ScrollView>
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
  profileHeader: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    alignItems: 'center',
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
    backgroundColor: '#3498DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#3498DB',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  institutionName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
    textAlign: 'center',
  },
  verificationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  verifiedText: {
    color: '#3498DB',
    fontSize: 14,
    marginLeft: 4,
  },
  pendingText: {
    color: '#F39C12',
    fontSize: 14,
    marginLeft: 4,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D5F3B',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  contactButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  aboutSection: {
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
  bioText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666666',
  },
  contactInfoSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactText: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 12,
  },
  campaignsSection: {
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
  viewAllText: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  emptyState: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#999999',
    marginTop: 8,
    textAlign: 'center',
  },
  itemsSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statsSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E5E5',
  },
  impactSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
    marginBottom: 24,
  },
  impactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  impactCard: {
    width: '48%',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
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
});

export default InstitutionDetailsScreen;