import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Dimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ITEM_CATEGORIES } from '../utils/constants';
import { timeAgo } from '../utils/formatters';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // 2 cards por linha com margens

const ItemCard = ({ item, onPress, compact = false }) => {
  return (
    <TouchableOpacity 
      style={[styles.card, compact && styles.compactCard]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Image 
        source={{ uri: item.images?.[0] || 'https://via.placeholder.com/150' }} 
        style={styles.image}
        resizeMode="cover"
      />
      
      {item.status === 'indisponivel' && (
        <View style={styles.unavailableOverlay}>
          <Text style={styles.unavailableText}>Indisponível</Text>
        </View>
      )}
      
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        
        <Text style={styles.category}>
          {ITEM_CATEGORIES.find(c => c.value === item.category)?.label || item.category}
        </Text>
        
        {item.createdAt && (
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={12} color="#999" />
            <Text style={styles.metaText}>
              {timeAgo(new Date(item.createdAt))}
            </Text>
          </View>
        )}
        
        {item.location && (
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={12} color="#999" />
            <Text style={styles.metaText}>
              {item.distance ? `${item.distance} km` : "Próximo"}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: cardWidth,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    overflow: 'hidden',
  },
  compactCard: {
    width: 140,
    marginRight: 12,
  },
  image: {
    width: '100%',
    height: 120,
  },
  unavailableOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unavailableText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  content: {
    padding: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    marginBottom: 2,
  },
  category: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#999999',
    marginLeft: 4,
  },
});

export default ItemCard;