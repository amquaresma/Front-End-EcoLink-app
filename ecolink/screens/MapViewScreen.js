import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator,
  Dimensions,
  FlatList
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import Header from '../components/Header';
import ItemCard from '../components/ItemCard';
import { formatDistance } from '../utils/formatters';

const { width } = Dimensions.get('window');

const MapViewScreen = ({ navigation }) => {
  const [region, setRegion] = useState({
    latitude: -23.5505,
    longitude: -46.6333,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [selectedItem, setSelectedItem] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [filterType, setFilterType] = useState('items'); // 'items' ou 'institutions'
  
  // Buscar itens próximos
  const { 
    data: nearbyItems = [], 
    isLoading: itemsLoading,
    refetch: refetchItems
  } = useQuery({
    queryKey: ['/api/items/nearby'],
    queryFn: async () => {
      const res = await fetch('/api/items/nearby');
      if (!res.ok) throw new Error('Failed to fetch nearby items');
      return res.json();
    },
  });
  
  // Buscar instituições próximas
  const { 
    data: nearbyInstitutions = [], 
    isLoading: institutionsLoading,
    refetch: refetchInstitutions
  } = useQuery({
    queryKey: ['/api/users?userType=instituicao&nearby=true'],
    queryFn: async () => {
      const res = await fetch('/api/users?userType=instituicao&nearby=true');
      if (!res.ok) throw new Error('Failed to fetch nearby institutions');
      return res.json();
    },
    enabled: filterType === 'institutions',
  });
  
  // Obter a localização atual do usuário
  useEffect(() => {
    const getCurrentLocation = async () => {
      try {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setRegion(prev => ({
              ...prev,
              latitude,
              longitude,
            }));
          },
          (error) => {
            console.error('Error getting location', error);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      } catch (error) {
        console.error('Error getting location', error);
      }
    };
    
    getCurrentLocation();
  }, []);
  
  // Atualizar mapa quando estiver pronto
  const handleMapReady = () => {
    setMapReady(true);
  };
  
  // Atualizar dados quando a região mudar
  const handleRegionChangeComplete = (newRegion) => {
    if (mapReady) {
      setRegion(newRegion);
      // Você poderia implementar um refetch com a nova região aqui
    }
  };
  
  // Refrescar dados
  const handleRefresh = () => {
    if (filterType === 'items') {
      refetchItems();
    } else {
      refetchInstitutions();
    }
  };
  
  // Selecionar item ou instituição
  const handleSelectMarker = (item) => {
    setSelectedItem(item);
  };
  
  // Navegar para detalhes do item ou instituição
  const handleNavigateToDetails = () => {
    if (!selectedItem) return;
    
    if (filterType === 'items') {
      navigation.navigate('ItemDetails', { id: selectedItem.id });
    } else {
      navigation.navigate('InstitutionDetails', { id: selectedItem.id });
    }
  };
  
  // Determinar cor do marcador baseado na categoria ou tipo
  const getMarkerColor = (item) => {
    if (filterType === 'items') {
      switch (item.category) {
        case 'moveis':
          return '#8E44AD';
        case 'eletronicos':
          return '#3498DB';
        case 'roupas':
          return '#E74C3C';
        case 'brinquedos':
          return '#F1C40F';
        case 'livros':
          return '#2ECC71';
        default:
          return '#1D5F3B';
      }
    } else {
      return item.verified ? '#3498DB' : '#F39C12';
    }
  };
  
  // Renderizar conteúdo do callout
  const renderCalloutContent = (item) => {
    if (filterType === 'items') {
      return (
        <View style={styles.calloutContainer}>
          <Text style={styles.calloutTitle}>{item.title}</Text>
          <Text style={styles.calloutCategory}>{item.category}</Text>
          {item.distance && (
            <Text style={styles.calloutDistance}>
              {formatDistance(item.distance)}
            </Text>
          )}
        </View>
      );
    } else {
      return (
        <View style={styles.calloutContainer}>
          <Text style={styles.calloutTitle}>{item.name}</Text>
          <Text style={styles.calloutCategory}>
            {item.verified ? 'Verificado' : 'Não verificado'}
          </Text>
          {item.distance && (
            <Text style={styles.calloutDistance}>
              {formatDistance(item.distance)}
            </Text>
          )}
        </View>
      );
    }
  };
  
  const isLoading = filterType === 'items' ? itemsLoading : institutionsLoading;
  const markers = filterType === 'items' ? nearbyItems : nearbyInstitutions;
  
  return (
    <View style={styles.container}>
      <Header 
        title="Mapa" 
        showBack={true}
        rightAction={{
          icon: 'refresh',
          onPress: handleRefresh
        }}
      />
      
      <View style={styles.filterContainer}>
        <TouchableOpacity 
          style={[styles.filterButton, filterType === 'items' && styles.activeFilterButton]}
          onPress={() => setFilterType('items')}
        >
          <Ionicons 
            name="cube" 
            size={16} 
            color={filterType === 'items' ? '#FFFFFF' : '#666666'} 
          />
          <Text 
            style={[
              styles.filterButtonText, 
              filterType === 'items' && styles.activeFilterButtonText
            ]}
          >
            Itens
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, filterType === 'institutions' && styles.activeFilterButton]}
          onPress={() => setFilterType('institutions')}
        >
          <Ionicons 
            name="business" 
            size={16} 
            color={filterType === 'institutions' ? '#FFFFFF' : '#666666'} 
          />
          <Text 
            style={[
              styles.filterButtonText, 
              filterType === 'institutions' && styles.activeFilterButtonText
            ]}
          >
            Instituições
          </Text>
        </TouchableOpacity>
      </View>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando mapa...</Text>
        </View>
      ) : (
        <View style={styles.mapContainer}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={region}
            onRegionChangeComplete={handleRegionChangeComplete}
            onMapReady={handleMapReady}
            showsUserLocation
            showsMyLocationButton
          >
            {markers.map(item => (
              <Marker
                key={item.id}
                coordinate={{
                  latitude: item.latitude || (item.location?.latitude) || region.latitude,
                  longitude: item.longitude || (item.location?.longitude) || region.longitude,
                }}
                pinColor={getMarkerColor(item)}
                onPress={() => handleSelectMarker(item)}
              >
                <Callout>
                  {renderCalloutContent(item)}
                </Callout>
              </Marker>
            ))}
          </MapView>
          
          {markers.length === 0 && (
            <View style={styles.emptyOverlay}>
              <View style={styles.emptyCard}>
                <Ionicons name="location-outline" size={48} color="#CCCCCC" />
                <Text style={styles.emptyTitle}>
                  {filterType === 'items' 
                    ? 'Nenhum item encontrado' 
                    : 'Nenhuma instituição encontrada'
                  }
                </Text>
                <Text style={styles.emptySubtitle}>
                  Tente mudar o filtro ou procurar em outra área
                </Text>
              </View>
            </View>
          )}
          
          <TouchableOpacity 
            style={styles.currentLocationButton}
            onPress={() => {
              navigator.geolocation.getCurrentPosition(
                (position) => {
                  const { latitude, longitude } = position.coords;
                  setRegion(prev => ({
                    ...prev,
                    latitude,
                    longitude,
                  }));
                },
                (error) => console.error(error),
                { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
              );
            }}
          >
            <Ionicons name="locate" size={24} color="#1D5F3B" />
          </TouchableOpacity>
        </View>
      )}
      
      {selectedItem && (
        <View style={styles.bottomSheet}>
          <View style={styles.bottomSheetHeader}>
            <Text style={styles.bottomSheetTitle}>
              {filterType === 'items' ? 'Item selecionado' : 'Instituição selecionada'}
            </Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setSelectedItem(null)}
            >
              <Ionicons name="close" size={24} color="#666666" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.bottomSheetContent}>
            {filterType === 'items' ? (
              <ItemCard 
                item={selectedItem} 
                onPress={handleNavigateToDetails}
              />
            ) : (
              <TouchableOpacity 
                style={styles.institutionCard}
                onPress={handleNavigateToDetails}
              >
                <View style={styles.institutionIcon}>
                  <Text style={styles.institutionInitials}>
                    {selectedItem.name?.split(' ')
                      .map(n => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()}
                  </Text>
                </View>
                
                <View style={styles.institutionInfo}>
                  <Text style={styles.institutionName} numberOfLines={1}>
                    {selectedItem.name}
                  </Text>
                  <Text style={styles.institutionDescription} numberOfLines={2}>
                    {selectedItem.bio || 'Sem descrição disponível'}
                  </Text>
                  
                  {selectedItem.verified && (
                    <View style={styles.verifiedBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#3498DB" />
                      <Text style={styles.verifiedText}>Verificado</Text>
                    </View>
                  )}
                </View>
                
                <Ionicons name="chevron-forward" size={20} color="#CCCCCC" />
              </TouchableOpacity>
            )}
          </View>
          
          <TouchableOpacity 
            style={styles.detailsButton}
            onPress={handleNavigateToDetails}
          >
            <Text style={styles.detailsButtonText}>Ver detalhes</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: '#1D5F3B',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 4,
  },
  activeFilterButtonText: {
    color: '#FFFFFF',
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
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  emptyOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    width: width - 64,
  },
  emptyTitle: {
    fontSize: 18,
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
  },
  currentLocationButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  calloutContainer: {
    width: 150,
    padding: 8,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 2,
  },
  calloutCategory: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 2,
  },
  calloutDistance: {
    fontSize: 12,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  bottomSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  bottomSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSheetContent: {
    marginBottom: 16,
  },
  institutionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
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
  detailsButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1D5F3B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  detailsButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    marginRight: 8,
  },
});

export default MapViewScreen;