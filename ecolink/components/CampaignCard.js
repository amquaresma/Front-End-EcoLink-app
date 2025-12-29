import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { remainingDays } from '../utils/formatters';

const CampaignCard = ({ campaign, onPress, expanded = false }) => {
  // Calcular progresso e prazo
  const progress = campaign.targetItems
    ? Math.round((campaign.currentItems / campaign.targetItems) * 100)
    : 0;
  
  const deadline = campaign.deadline ? new Date(campaign.deadline) : null;
  const daysLeft = deadline ? remainingDays(deadline) : null;

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: campaign.image || 'https://via.placeholder.com/150' }} 
          style={styles.image}
          resizeMode="cover"
        />
        
        {campaign.status === 'urgente' && (
          <View style={styles.urgentBadge}>
            <Ionicons name="alert-circle" size={12} color="#FFFFFF" />
            <Text style={styles.urgentText}>URGENTE</Text>
          </View>
        )}
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={expanded ? 2 : 1}>
          {campaign.title}
        </Text>
        
        <Text style={styles.institution} numberOfLines={1}>
          {campaign.institutionName || 'Instituição'}
        </Text>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <View 
              style={[
                styles.progressBar, 
                { width: `${progress}%` },
                progress >= 100 && styles.progressComplete
              ]} 
            />
          </View>
          
          <View style={styles.progressLabels}>
            <Text style={styles.progressText}>{progress}%</Text>
            <Text style={styles.progressText}>
              {campaign.currentItems}/{campaign.targetItems} itens
            </Text>
          </View>
        </View>
        
        {expanded && (
          <Text style={styles.description} numberOfLines={2}>
            {campaign.description || 'Sem descrição disponível.'}
          </Text>
        )}
        
        <View style={styles.metaContainer}>
          {daysLeft !== null && (
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color="#666666" />
              <Text style={styles.metaText}>
                {daysLeft > 0 
                  ? `${daysLeft} ${daysLeft === 1 ? 'dia' : 'dias'}` 
                  : 'Encerrado'}
              </Text>
            </View>
          )}
          
          <View style={styles.metaItem}>
            <Ionicons name="people-outline" size={14} color="#666666" />
            <Text style={styles.metaText}>
              {campaign.activators || 0} ativadores
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  imageContainer: {
    width: 100,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  urgentBadge: {
    position: 'absolute',
    top: 8,
    left: 0,
    backgroundColor: '#7E22CD',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  urgentText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  content: {
    flex: 1,
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 2,
  },
  institution: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#3498DB',
  },
  progressComplete: {
    backgroundColor: '#1D5F3B',
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666666',
  },
  description: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
    lineHeight: 20,
  },
  metaContainer: {
    flexDirection: 'row',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaText: {
    fontSize: 12,
    color: '#666666',
    marginLeft: 4,
  },
});

export default CampaignCard;