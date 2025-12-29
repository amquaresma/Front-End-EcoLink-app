import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import CampaignCard from '../components/CampaignCard';

const CampaignsScreen = ({ navigation }) => {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('active'); // 'active', 'my', ou 'participating'
  
  // Buscar campanhas ativas
  const { data: activeCampaigns = [], isLoading: activeLoading } = useQuery({
    queryKey: ['/api/campaigns?status=ativa,urgente'],
    queryFn: async () => {
      const res = await fetch('/api/campaigns?status=ativa,urgente');
      if (!res.ok) throw new Error('Failed to fetch active campaigns');
      return res.json();
    },
  });
  
  // Buscar campanhas criadas pelo usuário
  const { data: myCampaigns = [], isLoading: myLoading } = useQuery({
    queryKey: ['/api/campaigns?createdBy=me'],
    queryFn: async () => {
      const res = await fetch('/api/campaigns?createdBy=me');
      if (!res.ok) throw new Error('Failed to fetch my campaigns');
      return res.json();
    },
    enabled: isAuthenticated && activeTab === 'my',
  });
  
  // Buscar campanhas com participação do usuário
  const { data: participatingCampaigns = [], isLoading: participatingLoading } = useQuery({
    queryKey: ['/api/campaigns?participation=me'],
    queryFn: async () => {
      const res = await fetch('/api/campaigns?participation=me');
      if (!res.ok) throw new Error('Failed to fetch participating campaigns');
      return res.json();
    },
    enabled: isAuthenticated && activeTab === 'participating',
  });
  
  // Aplicar filtros para as campanhas ativas
  const [selectedFilter, setSelectedFilter] = useState('all');
  
  const filteredActiveCampaigns = activeCampaigns.filter(campaign => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'urgent') return campaign.status === 'urgente';
    if (selectedFilter === 'recent') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return new Date(campaign.createdAt) >= oneWeekAgo;
    }
    return true;
  });
  
  // Renderizar item de campanha
  const renderCampaignItem = ({ item }) => (
    <CampaignCard 
      campaign={item} 
      onPress={() => navigation.navigate('CampaignDetails', { id: item.id })}
      expanded={true}
    />
  );
  
  // Renderizar estado vazio
  const renderEmptyState = () => {
    if (activeTab === 'active') {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="megaphone-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Nenhuma campanha encontrada</Text>
          <Text style={styles.emptySubtitle}>
            Não há campanhas ativas no momento
          </Text>
        </View>
      );
    } else if (activeTab === 'my') {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Você não criou nenhuma campanha</Text>
          <Text style={styles.emptySubtitle}>
            Crie sua primeira campanha para receber doações
          </Text>
          
          <TouchableOpacity 
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateCampaign')}
          >
            <Text style={styles.createButtonText}>Criar Campanha</Text>
          </TouchableOpacity>
        </View>
      );
    } else {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Você não está participando de nenhuma campanha</Text>
          <Text style={styles.emptySubtitle}>
            Participe de campanhas para apoiar causas importantes
          </Text>
          
          <TouchableOpacity 
            style={styles.createButton}
            onPress={() => setActiveTab('active')}
          >
            <Text style={styles.createButtonText}>Ver Campanhas Ativas</Text>
          </TouchableOpacity>
        </View>
      );
    }
  };
  
  if (!isAuthenticated && (activeTab === 'my' || activeTab === 'participating')) {
    return (
      <View style={styles.container}>
        <Header title="Campanhas" showBack={false} />
        
        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'active' && styles.activeTab]}
            onPress={() => setActiveTab('active')}
          >
            <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>
              Ativas
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'my' && styles.activeTab]}
            onPress={() => setActiveTab('my')}
          >
            <Text style={[styles.tabText, activeTab === 'my' && styles.activeTabText]}>
              Minhas
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'participating' && styles.activeTab]}
            onPress={() => setActiveTab('participating')}
          >
            <Text style={[styles.tabText, activeTab === 'participating' && styles.activeTabText]}>
              Participando
            </Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.emptyContainer}>
          <Ionicons name="log-in-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Faça login para continuar</Text>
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
  
  // Determinando quais campanhas e estado de carregamento mostrar baseado na aba ativa
  let campaigns = [];
  let isLoading = false;
  
  if (activeTab === 'active') {
    campaigns = filteredActiveCampaigns;
    isLoading = activeLoading;
  } else if (activeTab === 'my') {
    campaigns = myCampaigns;
    isLoading = myLoading;
  } else {
    campaigns = participatingCampaigns;
    isLoading = participatingLoading;
  }
  
  return (
    <View style={styles.container}>
      <Header 
        title="Campanhas" 
        showBack={false}
        rightAction={
          isAuthenticated && user?.userType === 'instituicao'
            ? {
                icon: 'add-outline',
                onPress: () => navigation.navigate('CreateCampaign'),
              }
            : null
        }
      />
      
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'active' && styles.activeTab]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>
            Ativas
          </Text>
        </TouchableOpacity>
        
        {isAuthenticated && (
          <>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'my' && styles.activeTab]}
              onPress={() => setActiveTab('my')}
            >
              <Text style={[styles.tabText, activeTab === 'my' && styles.activeTabText]}>
                Minhas
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'participating' && styles.activeTab]}
              onPress={() => setActiveTab('participating')}
            >
              <Text style={[styles.tabText, activeTab === 'participating' && styles.activeTabText]}>
                Participando
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
      
      {activeTab === 'active' && (
        <View style={styles.filtersContainer}>
          <TouchableOpacity 
            style={[styles.filterChip, selectedFilter === 'all' && styles.filterChipSelected]}
            onPress={() => setSelectedFilter('all')}
          >
            <Text style={[styles.filterText, selectedFilter === 'all' && styles.filterTextSelected]}>
              Todas
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.filterChip, selectedFilter === 'urgent' && styles.filterChipSelected]}
            onPress={() => setSelectedFilter('urgent')}
          >
            <Text style={[styles.filterText, selectedFilter === 'urgent' && styles.filterTextSelected]}>
              Urgentes
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.filterChip, selectedFilter === 'recent' && styles.filterChipSelected]}
            onPress={() => setSelectedFilter('recent')}
          >
            <Text style={[styles.filterText, selectedFilter === 'recent' && styles.filterTextSelected]}>
              Recentes
            </Text>
          </TouchableOpacity>
        </View>
      )}
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando campanhas...</Text>
        </View>
      ) : (
        <FlatList
          data={campaigns}
          renderItem={renderCampaignItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.campaignsList}
          ListEmptyComponent={renderEmptyState}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#1D5F3B',
  },
  tabText: {
    fontSize: 16,
    color: '#999999',
  },
  activeTabText: {
    color: '#1D5F3B',
    fontWeight: '600',
  },
  filtersContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 12,
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  filterChipSelected: {
    backgroundColor: '#1D5F3B',
  },
  filterText: {
    fontSize: 14,
    color: '#666666',
  },
  filterTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  campaignsList: {
    padding: 16,
    paddingBottom: 24,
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
  createButton: {
    backgroundColor: '#1D5F3B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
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

export default CampaignsScreen;