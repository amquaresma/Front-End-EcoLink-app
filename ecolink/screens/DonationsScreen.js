import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  Image
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { timeAgo } from '../utils/formatters';

const DonationsScreen = ({ navigation }) => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('sent'); // 'sent' ou 'received'
  
  // Buscar doações enviadas
  const { 
    data: sentDonations = [], 
    isLoading: sentLoading,
  } = useQuery({
    queryKey: ['/api/transactions?type=donation&role=sender'],
    queryFn: async () => {
      const res = await fetch('/api/transactions?type=donation&role=sender');
      if (!res.ok) throw new Error('Failed to fetch sent donations');
      return res.json();
    },
    enabled: isAuthenticated,
  });
  
  // Buscar doações recebidas
  const { 
    data: receivedDonations = [], 
    isLoading: receivedLoading,
  } = useQuery({
    queryKey: ['/api/transactions?type=donation&role=receiver'],
    queryFn: async () => {
      const res = await fetch('/api/transactions?type=donation&role=receiver');
      if (!res.ok) throw new Error('Failed to fetch received donations');
      return res.json();
    },
    enabled: isAuthenticated && activeTab === 'received',
  });
  
  // Status da doação
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pendente':
        return {
          color: '#F39C12',
          backgroundColor: '#FEF9E7',
          icon: 'time-outline',
          label: 'Pendente',
        };
      case 'agendado':
        return {
          color: '#3498DB',
          backgroundColor: '#EBF5FB',
          icon: 'calendar-outline',
          label: 'Agendado',
        };
      case 'concluido':
        return {
          color: '#1D5F3B',
          backgroundColor: '#E8F8F1',
          icon: 'checkmark-circle-outline',
          label: 'Concluído',
        };
      case 'cancelado':
        return {
          color: '#E74C3C',
          backgroundColor: '#FDEDEC',
          icon: 'close-circle-outline',
          label: 'Cancelado',
        };
      default:
        return {
          color: '#7F8C8D',
          backgroundColor: '#F5F5F5',
          icon: 'help-circle-outline',
          label: status,
        };
    }
  };
  
  // Renderizar item de doação
  const renderDonationItem = ({ item }) => {
    const statusBadge = getStatusBadge(item.status);
    const donation = activeTab === 'sent' ? item : item;
    
    return (
      <TouchableOpacity 
        style={styles.donationCard}
        onPress={() => navigation.navigate('DonationDetails', { id: donation.id })}
      >
        <View style={styles.topRow}>
          <View style={styles.userInfo}>
            {donation.receiverImage || donation.senderImage ? (
              <Image 
                source={{ 
                  uri: activeTab === 'sent' 
                    ? donation.receiverImage 
                    : donation.senderImage
                }} 
                style={styles.userImage}
              />
            ) : (
              <View style={styles.userInitials}>
                <Text style={styles.initialsText}>
                  {activeTab === 'sent' 
                    ? donation.receiverName?.charAt(0) 
                    : donation.senderName?.charAt(0)}
                </Text>
              </View>
            )}
            
            <View style={styles.userTexts}>
              <Text style={styles.userName} numberOfLines={1}>
                {activeTab === 'sent' 
                  ? donation.receiverName 
                  : donation.senderName}
              </Text>
              <Text style={styles.userType} numberOfLines={1}>
                {activeTab === 'sent' 
                  ? 'Doação enviada' 
                  : 'Doação recebida'}
              </Text>
            </View>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: statusBadge.backgroundColor }]}>
            <Ionicons name={statusBadge.icon} size={12} color={statusBadge.color} />
            <Text style={[styles.statusText, { color: statusBadge.color }]}>
              {statusBadge.label}
            </Text>
          </View>
        </View>
        
        <View style={styles.itemsContainer}>
          {donation.items && donation.items.length > 0 ? (
            donation.items.map((item, index) => (
              <View key={index} style={styles.itemRow}>
                <View style={styles.itemImageContainer}>
                  {item.image ? (
                    <Image source={{ uri: item.image }} style={styles.itemImage} />
                  ) : (
                    <Ionicons name="cube-outline" size={24} color="#CCCCCC" />
                  )}
                </View>
                
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemCategory} numberOfLines={1}>
                    {item.category}
                  </Text>
                </View>
                
                {item.quantity > 1 && (
                  <View style={styles.quantityBadge}>
                    <Text style={styles.quantityText}>x{item.quantity}</Text>
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.noItemsText}>Nenhum item disponível</Text>
          )}
        </View>
        
        <View style={styles.footerRow}>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar-outline" size={14} color="#999999" />
            <Text style={styles.dateText}>
              {donation.createdAt ? timeAgo(new Date(donation.createdAt)) : 'Data não disponível'}
            </Text>
          </View>
          
          {donation.scheduled && (
            <View style={styles.scheduledContainer}>
              <Ionicons name="time-outline" size={14} color="#3498DB" />
              <Text style={styles.scheduledText}>
                {new Date(donation.scheduled).toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };
  
  // Renderizar estado vazio
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="gift-outline" size={64} color="#CCCCCC" />
      <Text style={styles.emptyTitle}>
        {activeTab === 'sent' 
          ? 'Você ainda não fez nenhuma doação' 
          : 'Você ainda não recebeu nenhuma doação'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {activeTab === 'sent' 
          ? 'Que tal contribuir com itens para alguém que precisa?' 
          : 'Suas doações recebidas aparecerão aqui'}
      </Text>
      
      {activeTab === 'sent' && (
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => navigation.navigate('CreateItem')}
        >
          <Text style={styles.createButtonText}>Doar item</Text>
        </TouchableOpacity>
      )}
    </View>
  );
  
  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <Header title="Doações" showBack={false} />
        
        <View style={styles.emptyContainer}>
          <Ionicons name="log-in-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Faça login para ver suas doações</Text>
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
  
  const isLoading = activeTab === 'sent' ? sentLoading : receivedLoading;
  const donations = activeTab === 'sent' ? sentDonations : receivedDonations;
  
  return (
    <View style={styles.container}>
      <Header 
        title="Doações" 
        showBack={false}
        rightAction={{
          icon: 'add-outline',
          onPress: () => navigation.navigate('CreateItem'),
        }}
      />
      
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'sent' && styles.activeTab]}
          onPress={() => setActiveTab('sent')}
        >
          <Text style={[styles.tabText, activeTab === 'sent' && styles.activeTabText]}>
            Enviadas
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'received' && styles.activeTab]}
          onPress={() => setActiveTab('received')}
        >
          <Text style={[styles.tabText, activeTab === 'received' && styles.activeTabText]}>
            Recebidas
          </Text>
        </TouchableOpacity>
      </View>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando doações...</Text>
        </View>
      ) : (
        <FlatList
          data={donations}
          renderItem={renderDonationItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.donationsList}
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
  donationsList: {
    padding: 16,
    paddingBottom: 24,
  },
  donationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  userInitials: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1D5F3B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  initialsText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userTexts: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  userType: {
    fontSize: 14,
    color: '#666666',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    marginLeft: 4,
  },
  itemsContainer: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 8,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  itemImageContainer: {
    width: 40,
    height: 40,
    borderRadius: 4,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
  },
  itemCategory: {
    fontSize: 12,
    color: '#666666',
  },
  quantityBadge: {
    backgroundColor: '#E8F8F1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  quantityText: {
    fontSize: 12,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  noItemsText: {
    textAlign: 'center',
    color: '#999999',
    fontSize: 14,
    padding: 16,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#999999',
    marginLeft: 4,
  },
  scheduledContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scheduledText: {
    fontSize: 14,
    color: '#3498DB',
    marginLeft: 4,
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

export default DonationsScreen;