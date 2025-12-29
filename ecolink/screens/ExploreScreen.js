import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  TextInput,
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { ITEM_CATEGORIES } from '../utils/constants';
import ItemCard from '../components/ItemCard';
import Header from '../components/Header';

const ExploreScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [activeTab, setActiveTab] = useState('items'); // 'items' ou 'institutions'

  // Buscar itens
  const { data: items = [], isLoading: itemsLoading } = useQuery({
    queryKey: ['/api/items?status=disponivel'],
    queryFn: async () => {
      const res = await fetch('/api/items?status=disponivel');
      if (!res.ok) throw new Error('Failed to fetch items');
      return res.json();
    },
  });

  // Buscar instituições
  const { data: institutions = [], isLoading: institutionsLoading } = useQuery({
    queryKey: ['/api/users?userType=instituicao'],
    queryFn: async () => {
      const res = await fetch('/api/users?userType=instituicao');
      if (!res.ok) throw new Error('Failed to fetch institutions');
      return res.json();
    },
    enabled: activeTab === 'institutions',
  });

  // Filtrar itens por categoria e pesquisa
  const filteredItems = items.filter(item => {
    const matchesCategory = selectedCategory ? item.category === selectedCategory : true;
    const matchesSearch = searchQuery 
      ? item.title.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  // Filtrar instituições por pesquisa
  const filteredInstitutions = institutions.filter(institution => {
    return searchQuery 
      ? institution.name.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
  });

  // Renderizar item
  const renderItem = ({ item }) => (
    <ItemCard 
      item={item} 
      onPress={() => navigation.navigate('ItemDetails', { id: item.id })}
    />
  );

  // Renderizar instituição
  const renderInstitution = ({ item }) => (
    <TouchableOpacity 
      style={styles.institutionCard}
      onPress={() => navigation.navigate('InstitutionDetails', { id: item.id })}
    >
      <View style={styles.institutionIcon}>
        <Text style={styles.institutionInitials}>
          {item.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
        </Text>
      </View>
      <View style={styles.institutionInfo}>
        <Text style={styles.institutionName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.institutionDescription} numberOfLines={2}>
          {item.bio || 'Sem descrição'}
        </Text>
        {item.verified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={12} color="#3498DB" />
            <Text style={styles.verifiedText}>Verificado</Text>
          </View>
        )}
      </View>
      <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Explorar" showBack={false} />
      
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#999999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSearchQuery('')}
            >
              <Ionicons name="close-circle" size={16} color="#999999" />
            </TouchableOpacity>
          ) : null}
        </View>
        
        <TouchableOpacity 
          style={styles.mapButton}
          onPress={() => navigation.navigate('MapView')}
        >
          <Ionicons name="map-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'items' && styles.activeTab]}
          onPress={() => setActiveTab('items')}
        >
          <Text style={[styles.tabText, activeTab === 'items' && styles.activeTabText]}>
            Itens
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'institutions' && styles.activeTab]}
          onPress={() => setActiveTab('institutions')}
        >
          <Text style={[styles.tabText, activeTab === 'institutions' && styles.activeTabText]}>
            Instituições
          </Text>
        </TouchableOpacity>
      </View>
      
      {activeTab === 'items' && (
        <View style={styles.categories}>
          <FlatList
            data={[{ value: null, label: 'Todos' }, ...ITEM_CATEGORIES]}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[
                  styles.categoryChip,
                  selectedCategory === item.value && styles.categoryChipSelected
                ]}
                onPress={() => setSelectedCategory(
                  selectedCategory === item.value ? null : item.value
                )}
              >
                <Text style={[
                  styles.categoryText,
                  selectedCategory === item.value && styles.categoryTextSelected
                ]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
            keyExtractor={item => item.value || 'all'}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>
      )}
      
      {activeTab === 'items' ? (
        itemsLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1D5F3B" />
            <Text style={styles.loadingText}>Carregando itens...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            renderItem={renderItem}
            keyExtractor={item => item.id.toString()}
            numColumns={2}
            contentContainerStyle={styles.itemsGrid}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="search" size={48} color="#CCCCCC" />
                <Text style={styles.emptyText}>
                  Nenhum item encontrado
                </Text>
                <Text style={styles.emptySubtext}>
                  Tente outros filtros ou palavras-chave
                </Text>
              </View>
            }
          />
        )
      ) : (
        institutionsLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1D5F3B" />
            <Text style={styles.loadingText}>Carregando instituições...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredInstitutions}
            renderItem={renderInstitution}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.institutionsList}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="business" size={48} color="#CCCCCC" />
                <Text style={styles.emptyText}>
                  Nenhuma instituição encontrada
                </Text>
                <Text style={styles.emptySubtext}>
                  Tente outros termos de busca
                </Text>
              </View>
            }
          />
        )
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#333333',
  },
  clearButton: {
    padding: 4,
  },
  mapButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#1D5F3B',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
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
  categories: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    marginBottom: 8,
  },
  categoriesList: {
    paddingHorizontal: 16,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#1D5F3B',
  },
  categoryText: {
    fontSize: 14,
    color: '#666666',
  },
  categoryTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  itemsGrid: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 16,
  },
  institutionsList: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  institutionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  institutionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3498DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  institutionInitials: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  institutionInfo: {
    flex: 1,
  },
  institutionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  institutionDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedText: {
    fontSize: 12,
    color: '#3498DB',
    marginLeft: 4,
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
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
  },
});

export default ExploreScreen;