import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator
} from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { queryClient, apiRequest } from '../utils/queryClient';
import { timeAgo } from '../utils/formatters';

const NotificationsScreen = ({ navigation }) => {
  const { isAuthenticated } = useAuth();
  
  // Buscar notificações
  const { 
    data: notifications = [], 
    isLoading,
    refetch
  } = useQuery({
    queryKey: ['/api/notifications'],
    queryFn: async () => {
      const res = await fetch('/api/notifications');
      if (!res.ok) throw new Error('Failed to fetch notifications');
      return res.json();
    },
    enabled: isAuthenticated,
  });
  
  // Marcar notificação como lida
  const markAsReadMutation = useMutation({
    mutationFn: (id) => 
      apiRequest('POST', `/api/notifications/${id}/read`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    },
  });
  
  // Marcar todas como lidas
  const markAllAsReadMutation = useMutation({
    mutationFn: () => 
      apiRequest('POST', '/api/notifications/read-all', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    },
  });
  
  // Navegar para a tela relacionada à notificação
  const handleNotificationPress = (notification) => {
    // Marcar como lida
    if (!notification.read) {
      markAsReadMutation.mutate(notification.id);
    }
    
    // Navegar para a tela correspondente
    switch (notification.type) {
      case 'item_request':
        navigation.navigate('ItemDetails', { id: notification.data.itemId });
        break;
      case 'donation_status':
        navigation.navigate('DonationDetails', { id: notification.data.donationId });
        break;
      case 'campaign_activated':
        navigation.navigate('CampaignDetails', { id: notification.data.campaignId });
        break;
      case 'new_message':
        navigation.navigate('ChatDetail', { 
          id: notification.data.senderId,
          name: notification.data.senderName,
          profileImage: notification.data.senderImage
        });
        break;
      case 'item_added':
        navigation.navigate('ItemDetails', { id: notification.data.itemId });
        break;
      case 'campaign_created':
        navigation.navigate('CampaignDetails', { id: notification.data.campaignId });
        break;
      default:
        // Se não houver destino específico, não fazer nada
        break;
    }
  };
  
  // Retornar ícone com base no tipo de notificação
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'item_request':
        return { name: 'hand-left', color: '#3498DB' };
      case 'donation_status':
        return { name: 'gift', color: '#1D5F3B' };
      case 'campaign_activated':
        return { name: 'people', color: '#7E22CD' };
      case 'new_message':
        return { name: 'chatbubble', color: '#E74C3C' };
      case 'item_added':
        return { name: 'add-circle', color: '#2ECC71' };
      case 'campaign_created':
        return { name: 'megaphone', color: '#F39C12' };
      default:
        return { name: 'notifications', color: '#95A5A6' };
    }
  };
  
  // Renderizar item de notificação
  const renderNotificationItem = ({ item }) => {
    const icon = getNotificationIcon(item.type);
    
    return (
      <TouchableOpacity 
        style={[styles.notificationItem, !item.read && styles.unreadItem]}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={[styles.iconContainer, { backgroundColor: `${icon.color}20` }]}>
          <Ionicons name={icon.name} size={24} color={icon.color} />
        </View>
        
        <View style={styles.notificationContent}>
          <Text style={[
            styles.notificationTitle, 
            !item.read && styles.unreadTitle
          ]}>
            {item.title}
          </Text>
          <Text style={styles.notificationMessage} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.notificationTime}>
            {timeAgo(new Date(item.createdAt))}
          </Text>
        </View>
        
        {!item.read && (
          <View style={styles.unreadDot} />
        )}
      </TouchableOpacity>
    );
  };
  
  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <Header title="Notificações" showBack={true} />
        
        <View style={styles.emptyContainer}>
          <Ionicons name="log-in-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Faça login para ver notificações</Text>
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
    <View style={styles.container}>
      <Header 
        title="Notificações" 
        showBack={true}
        rightAction={{
          icon: 'refresh',
          onPress: () => refetch()
        }}
      />
      
      {notifications.length > 0 && (
        <TouchableOpacity 
          style={styles.markAllButton}
          onPress={() => markAllAsReadMutation.mutate()}
          disabled={markAllAsReadMutation.isPending || !notifications.some(n => !n.read)}
        >
          <Text style={[
            styles.markAllText,
            (!notifications.some(n => !n.read) || markAllAsReadMutation.isPending) && 
              styles.markAllDisabled
          ]}>
            Marcar todas como lidas
          </Text>
        </TouchableOpacity>
      )}
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando notificações...</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotificationItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.notificationsList}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={64} color="#CCCCCC" />
              <Text style={styles.emptyTitle}>Nenhuma notificação</Text>
              <Text style={styles.emptySubtitle}>
                Você não tem notificações para visualizar no momento
              </Text>
            </View>
          }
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
  markAllButton: {
    alignSelf: 'flex-end',
    padding: 12,
  },
  markAllText: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  markAllDisabled: {
    color: '#CCCCCC',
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
  notificationsList: {
    flexGrow: 1,
  },
  notificationItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    alignItems: 'center',
  },
  unreadItem: {
    backgroundColor: '#F2F9F6',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  notificationContent: {
    flex: 1,
    marginRight: 8,
  },
  notificationTitle: {
    fontSize: 16,
    color: '#333333',
    marginBottom: 4,
  },
  unreadTitle: {
    fontWeight: '600',
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
    lineHeight: 20,
  },
  notificationTime: {
    fontSize: 12,
    color: '#999999',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1D5F3B',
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

export default NotificationsScreen;