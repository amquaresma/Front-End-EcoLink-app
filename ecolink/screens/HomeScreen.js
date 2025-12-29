import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  FlatList,
  Modal,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';

const HomeScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({
    categories: [],
    conditions: [],
    maxDistance: 50,
    sortBy: 'recent'
  });
  
  const categories = [
    { id: 'moveis', name: 'Móveis' },
    { id: 'eletronicos', name: 'Eletrônicos' },
    { id: 'roupas', name: 'Roupas' },
    { id: 'brinquedos', name: 'Brinquedos' },
    { id: 'livros', name: 'Livros' },
    { id: 'outros', name: 'Outros' }
  ];
  
  const conditions = [
    { id: 'novo', name: 'Novo' },
    { id: 'usado_bom', name: 'Usado - Bom Estado' },
    { id: 'usado_reparo', name: 'Usado - Precisa de Reparos' }
  ];
  
  const sortOptions = [
    { id: 'recent', name: 'Mais Recentes' },
    { id: 'distance', name: 'Mais Próximos' },
    { id: 'condition', name: 'Melhor Estado' }
  ];
  
  const toggleCategory = (categoryId) => {
    setFilters(prev => {
      const categories = [...prev.categories];
      const index = categories.indexOf(categoryId);
      
      if (index === -1) {
        categories.push(categoryId);
      } else {
        categories.splice(index, 1);
      }
      
      return { ...prev, categories };
    });
  };
  
  const toggleCondition = (conditionId) => {
    setFilters(prev => {
      const conditions = [...prev.conditions];
      const index = conditions.indexOf(conditionId);
      
      if (index === -1) {
        conditions.push(conditionId);
      } else {
        conditions.splice(index, 1);
      }
      
      return { ...prev, conditions };
    });
  };
  
  const setSortBy = (sortOption) => {
    setFilters(prev => ({ ...prev, sortBy: sortOption }));
  };
  
  const resetFilters = () => {
    setFilters({
      categories: [],
      conditions: [],
      maxDistance: 50,
      sortBy: 'recent'
    });
  };
  
  const applyFilters = () => {
    // Aqui você aplicaria os filtros aos dados
    setShowFilterModal(false);
  };
  
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="gift-outline" size={64} color="#CCCCCC" />
      <Text style={styles.emptyTitle}>Nenhuma doação disponível</Text>
      <Text style={styles.emptyDescription}>
        Seja o primeiro a adicionar uma doação ou volte mais tarde para ver novas doações disponíveis.
      </Text>
      <TouchableOpacity style={styles.createButton} onPress={() => navigation.navigate('CreateItem')}>
        <Text style={styles.createButtonText}>Criar uma Doação</Text>
        <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
  
  const renderEmptyActivities = () => (
    <View style={styles.emptyActivitiesContainer}>
      <Ionicons name="time-outline" size={36} color="#CCCCCC" />
      <Text style={styles.emptyActivitiesTitle}>Nenhuma atividade recente</Text>
      <Text style={styles.emptyActivitiesDescription}>
        Suas atividades aparecerão aqui quando você participar de doações ou campanhas.
      </Text>
    </View>
  );
  
  return (
    <View style={styles.container}>
      <Header
        title="EcoLink"
        showBack={false}
        onNavigate={(screen) => navigation.navigate(screen)}
      />
      
      <ScrollView style={styles.scrollView}>
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeTitle}>Bem-vindo ao EcoLink</Text>
          <Text style={styles.welcomeSubtitle}>
            Conectando quem doa a quem precisa, contribuindo para um mundo mais sustentável
          </Text>
        </View>
        
        {/* Botões de ação reposicionados para cima */}
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('CreateItem')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="add-circle" size={24} color="#FFFFFF" />
            </View>
            <Text style={styles.actionText}>Doar Item</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('CreateCampaign')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="people" size={24} color="#FFFFFF" />
            </View>
            <Text style={styles.actionText}>Criar Campanha</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('MapView')}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="map" size={24} color="#FFFFFF" />
            </View>
            <Text style={styles.actionText}>Mapa</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color="#999999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar itens para doação"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons name="options-outline" size={20} color="#666666" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Doações Disponíveis</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
              <Text style={styles.seeAllButton}>Ver Todas</Text>
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1D5F3B" />
            </View>
          ) : (
            renderEmptyState()
          )}
        </View>
        
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Campanhas</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Campaigns')}>
              <Text style={styles.seeAllButton}>Ver Todas</Text>
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1D5F3B" />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={64} color="#CCCCCC" />
              <Text style={styles.emptyTitle}>Nenhuma campanha disponível</Text>
              <Text style={styles.emptyDescription}>
                Procure por instituições ou campanhas para apoiar causas importantes.
              </Text>
              <TouchableOpacity 
                style={styles.createButton} 
                onPress={() => navigation.navigate('Campaigns')}
              >
                <Text style={styles.createButtonText}>Procurar por instituições ou campanhas</Text>
                <Ionicons name="search-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.secondaryButton} 
                onPress={() => navigation.navigate('CreateCampaign')}
              >
                <Text style={styles.secondaryButtonText}>Criar Campanha</Text>
                <Ionicons name="add-circle-outline" size={20} color="#1D5F3B" />
              </TouchableOpacity>
            </View>
          )}
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Suas Atividades Recentes</Text>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1D5F3B" />
            </View>
          ) : (
            renderEmptyActivities()
          )}
        </View>
      </ScrollView>
      
      {/* Modal de filtros */}
      <Modal
        visible={showFilterModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtros</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={24} color="#333333" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              <Text style={styles.filterSectionTitle}>Categorias</Text>
              <View style={styles.filterOptionsContainer}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.filterOption,
                      filters.categories.includes(category.id) && styles.filterOptionSelected
                    ]}
                    onPress={() => toggleCategory(category.id)}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filters.categories.includes(category.id) && styles.filterOptionTextSelected
                      ]}
                    >
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <Text style={styles.filterSectionTitle}>Estado</Text>
              <View style={styles.filterOptionsContainer}>
                {conditions.map((condition) => (
                  <TouchableOpacity
                    key={condition.id}
                    style={[
                      styles.filterOption,
                      filters.conditions.includes(condition.id) && styles.filterOptionSelected
                    ]}
                    onPress={() => toggleCondition(condition.id)}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filters.conditions.includes(condition.id) && styles.filterOptionTextSelected
                      ]}
                    >
                      {condition.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <Text style={styles.filterSectionTitle}>Distância máxima: {filters.maxDistance} km</Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderValue}>5 km</Text>
                <View style={styles.sliderTrack}>
                  <View 
                    style={[
                      styles.sliderFill, 
                      { width: `${(filters.maxDistance / 100) * 100}%` }
                    ]} 
                  />
                  <View 
                    style={[
                      styles.sliderThumb, 
                      { left: `${(filters.maxDistance / 100) * 100}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.sliderValue}>100 km</Text>
              </View>
              
              <Text style={styles.filterSectionTitle}>Ordenar por</Text>
              <View style={styles.sortOptionsContainer}>
                {sortOptions.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.sortOption,
                      filters.sortBy === option.id && styles.sortOptionSelected
                    ]}
                    onPress={() => setSortBy(option.id)}
                  >
                    <Text
                      style={[
                        styles.sortOptionText,
                        filters.sortBy === option.id && styles.sortOptionTextSelected
                      ]}
                    >
                      {option.name}
                    </Text>
                    {filters.sortBy === option.id && (
                      <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={resetFilters}
              >
                <Text style={styles.resetButtonText}>Limpar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.applyButton}
                onPress={applyFilters}
              >
                <Text style={styles.applyButtonText}>Aplicar Filtros</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  welcomeContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: '#F9F9F9',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1D5F3B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333333',
  },
  filterButton: {
    width: 40,
    height: 40,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginTop: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  seeAllButton: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    marginHorizontal: 16,
    borderRadius: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 8,
  },
  secondaryButton: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1D5F3B',
    marginRight: 8,
  },
  emptyActivitiesContainer: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    marginHorizontal: 16,
    borderRadius: 8,
  },
  emptyActivitiesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginTop: 12,
    marginBottom: 8,
  },
  emptyActivitiesDescription: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    height: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  modalContent: {
    padding: 16,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
    marginTop: 16,
  },
  filterOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterOption: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  filterOptionSelected: {
    backgroundColor: '#1D5F3B',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#666666',
  },
  filterOptionTextSelected: {
    color: '#FFFFFF',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  sliderValue: {
    fontSize: 14,
    color: '#666666',
    width: 50,
  },
  sliderTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#EEEEEE',
    borderRadius: 2,
    position: 'relative',
    marginHorizontal: 8,
  },
  sliderFill: {
    height: 4,
    backgroundColor: '#1D5F3B',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
  },
  sliderThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1D5F3B',
    position: 'absolute',
    top: -8,
    marginLeft: -10,
  },
  sortOptionsContainer: {
    marginBottom: 16,
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#F5F5F5',
  },
  sortOptionSelected: {
    backgroundColor: '#1D5F3B',
  },
  sortOptionText: {
    fontSize: 14,
    color: '#666666',
  },
  sortOptionTextSelected: {
    color: '#FFFFFF',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  resetButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  resetButtonText: {
    fontSize: 16,
    color: '#666666',
  },
  applyButton: {
    flex: 2,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#1D5F3B',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default HomeScreen;