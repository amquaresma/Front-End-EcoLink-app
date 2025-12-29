import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Platform,
  Image,
  Modal,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const Header = ({ 
  title, 
  showBack = true, 
  showMenu = true, 
  showChat = true, 
  showNotification = true,
  unreadChats = 0,
  unreadNotifications = 0,
  onBack,
  onNavigate,
  bgColor = '#FFFFFF'
}) => {
  const [menuVisible, setMenuVisible] = useState(false);
  
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (onNavigate) {
      // Caso onBack não esteja definido mas onNavigate esteja,
      // navegamos para a tela anterior usando o comportamento padrão
      onNavigate('Back');
    }
  };
  
  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
  };
  
  const navigateTo = (screen) => {
    setMenuVisible(false);
    if (onNavigate) {
      onNavigate(screen);
    }
  };
  
  const menuItems = [
    { label: 'Início', icon: 'home-outline', screen: 'Home' },
    { label: 'Editar Perfil', icon: 'person-outline', screen: 'Profile' },
    { label: 'Minhas Doações', icon: 'gift-outline', screen: 'Donations' },
    { label: 'Explorar', icon: 'search-outline', screen: 'Explore' },
    { label: 'Campanhas', icon: 'people-outline', screen: 'Campaigns' },
    { label: 'Notícias', icon: 'newspaper-outline', screen: 'News' },
    { label: 'Impacto Ambiental', icon: 'leaf-outline', screen: 'Impact' },
    { label: 'Mapa de Pontos', icon: 'map-outline', screen: 'MapView' },
    { label: 'Dúvidas Frequentes', icon: 'help-circle-outline', screen: 'FAQ' },
    { label: 'Sair', icon: 'log-out-outline', screen: 'Logout' },
  ];
  
  return (
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor: bgColor }]}>
        {showBack ? (
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={handleBack}
          >
            <Ionicons name="arrow-back" size={24} color="#333333" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={toggleMenu}
          >
            <Ionicons name="menu-outline" size={28} color="#333333" />
          </TouchableOpacity>
        )}
        
        <Text style={styles.title}>{title}</Text>
        
        <View style={styles.rightButtons}>
          {showNotification && (
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={() => onNavigate && onNavigate('Notifications')}
            >
              <Ionicons name="notifications-outline" size={24} color="#333333" />
              {unreadNotifications > 0 && (
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          
          {showChat && (
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={() => onNavigate && onNavigate('Chat')}
            >
              <Ionicons name="chatbubble-outline" size={24} color="#333333" />
              {unreadChats > 0 && (
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>
                    {unreadChats > 9 ? '9+' : unreadChats}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      {/* Menu lateral */}
      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.menuContainer}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>Menu</Text>
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={() => setMenuVisible(false)}
              >
                <Ionicons name="close" size={24} color="#333333" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.menuItemsContainer}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.menuItem}
                  onPress={() => navigateTo(item.screen)}
                >
                  <Ionicons name={item.icon} size={24} color="#1D5F3B" />
                  <Text style={styles.menuItemText}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <View style={styles.menuFooter}>
              <Text style={styles.appVersion}>EcoLink v1.0.0</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setMenuVisible(false)}
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40, // Aumentado o espaçamento superior
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  backButton: {
    padding: 8,
  },
  menuButton: {
    padding: 8,
  },
  logoContainer: {
    width: 32,
  },
  logo: {
    width: 24,
    height: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333333',
    flex: 1,
    textAlign: 'center',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  rightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
    marginLeft: 8,
    position: 'relative',
  },
  badgeContainer: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#E74C3C',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  menuContainer: {
    width: '80%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  menuTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333333',
    letterSpacing: 0.5,
  },
  closeButton: {
    padding: 8,
  },
  menuItemsContainer: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  menuItemText: {
    fontSize: 16,
    color: '#333333',
    marginLeft: 16,
    fontWeight: '500',
  },
  menuFooter: {
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  appVersion: {
    fontSize: 12,
    color: '#999999',
  },
});

export default Header;