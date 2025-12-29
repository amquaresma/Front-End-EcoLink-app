import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';

const ImpactScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  
  return (
    <View style={styles.container}>
      <Header
        title="Seu Impacto Ambiental"
        showBack={false}
        onNavigate={(screen) => navigation.navigate(screen)}
      />
      
      <ScrollView style={styles.scrollView}>
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Veja seu impacto positivo no planeta</Text>
            <Text style={styles.bannerSubtitle}>
              Cada item doado ou reutilizado contribui para um mundo mais sustentável
            </Text>
          </View>
        </View>
        
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle" size={24} color="#1D5F3B" />
          <Text style={styles.disclaimerText}>
            <Text style={styles.disclaimerBold}>Importante:</Text> Os valores apresentados são simulações baseadas em médias estimadas para cada tipo de item doado. O impacto real pode variar dependendo de diversos fatores específicos de cada produto.
          </Text>
        </View>
        
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Suas Contribuições</Text>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1D5F3B" />
              <Text style={styles.loadingText}>Carregando seus dados...</Text>
            </View>
          ) : (
            <View style={styles.emptyStatsContainer}>
              <Ionicons name="leaf-outline" size={64} color="#CCCCCC" />
              <Text style={styles.emptyStatsTitle}>Nenhum dado disponível</Text>
              <Text style={styles.emptyStatsDescription}>
                Faça sua primeira doação para começar a rastrear seu impacto ambiental!
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.impactContainer}>
          <Text style={styles.sectionTitle}>Calculadora de Impacto</Text>
          
          <View style={styles.calculatorCard}>
            <View style={styles.calculatorIconContainer}>
              <Ionicons name="calculator-outline" size={40} color="#1D5F3B" />
            </View>
            <Text style={styles.calculatorTitle}>
              Simule o impacto ambiental das suas doações
            </Text>
            <Text style={styles.calculatorDescription}>
              Descubra quanto CO², água e energia você economiza ao doar ou reutilizar diferentes tipos de itens.
            </Text>
            
            <View style={styles.disclaimerSmall}>
              <Ionicons name="information-circle" size={16} color="#1D5F3B" />
              <Text style={styles.disclaimerSmallText}>
                Este é um simulador com valores aproximados para fins educativos.
              </Text>
            </View>
            
            <TouchableOpacity style={styles.calculatorButton}>
              <Text style={styles.calculatorButtonText}>Abrir Simulador</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.infoCardsContainer}>
          <Text style={styles.sectionTitle}>Saiba mais sobre impacto</Text>
          
          <View style={styles.infoCard}>
            <Ionicons name="water-outline" size={32} color="#1D5F3B" />
            <Text style={styles.infoCardTitle}>Economia de Água</Text>
            <Text style={styles.infoCardDescription}>
              Cada peça de roupa doada pode economizar até 2700 litros de água que seriam utilizados na produção de uma nova.
            </Text>
          </View>
          
          <View style={styles.infoCard}>
            <Ionicons name="cloud-outline" size={32} color="#1D5F3B" />
            <Text style={styles.infoCardTitle}>Redução de CO²</Text>
            <Text style={styles.infoCardDescription}>
              Móveis reutilizados reduzem a demanda por madeira nova e a emissão de gases de efeito estufa associados à produção.
            </Text>
          </View>
          
          <View style={styles.infoCard}>
            <Ionicons name="flash-outline" size={32} color="#1D5F3B" />
            <Text style={styles.infoCardTitle}>Economia de Energia</Text>
            <Text style={styles.infoCardDescription}>
              Eletrônicos reutilizados significam menos extração de minerais raros e menos energia gasta em fabricação.
            </Text>
          </View>
        </View>
        
        <View style={styles.tipContainer}>
          <Text style={styles.tipTitle}>Dica Sustentável</Text>
          <Text style={styles.tipContent}>
            Antes de descartar um item, pergunte-se: "Isso poderia ser útil para outra pessoa?". Uma simples mudança de perspectiva pode transformar 'lixo' em recurso valioso.
          </Text>
        </View>
      </ScrollView>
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
  banner: {
    height: 180,
    backgroundColor: '#1D5F3B',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  bannerContent: {
    maxWidth: '100%',
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    lineHeight: 20,
  },
  disclaimer: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
    padding: 16,
    marginVertical: 16,
    marginHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disclaimerText: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
    marginLeft: 12,
    lineHeight: 20,
  },
  disclaimerBold: {
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 16,
    marginHorizontal: 16,
  },
  statsContainer: {
    marginBottom: 24,
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666666',
  },
  emptyStatsContainer: {
    padding: 32,
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    marginHorizontal: 16,
    borderRadius: 8,
  },
  emptyStatsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStatsDescription: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
  },
  impactContainer: {
    marginBottom: 24,
  },
  calculatorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  calculatorIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  calculatorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  calculatorDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 16,
  },
  disclaimerSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  disclaimerSmallText: {
    flex: 1,
    fontSize: 12,
    color: '#666666',
    marginLeft: 8,
  },
  calculatorButton: {
    flexDirection: 'row',
    backgroundColor: '#1D5F3B',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calculatorButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 8,
  },
  infoCardsContainer: {
    marginBottom: 24,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1D5F3B',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 8,
    marginBottom: 8,
  },
  infoCardDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  tipContainer: {
    backgroundColor: '#FFF9C4',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 32,
    borderRadius: 8,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  tipContent: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});

export default ImpactScreen;