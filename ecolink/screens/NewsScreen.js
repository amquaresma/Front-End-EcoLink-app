import React, { useState, useEffect } from 'react';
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

// Dados simulados de notícias (em produção viriam da API)
const MOCK_NEWS = [
  {
    id: 1,
    title: 'Novo programa de reciclagem reduz 30% do lixo em aterros sanitários',
    summary: 'Iniciativa promovida em parceria com cooperativas locais ajuda a diminuir impacto ambiental e gera renda para catadores',
    date: '10/04/2023',
    imageUrl: null,
    category: 'sustentabilidade',
    content: 'Um novo programa de reciclagem implementado em diversas cidades brasileiras conseguiu reduzir em 30% a quantidade de lixo enviado para aterros sanitários nos últimos seis meses. A iniciativa, desenvolvida em parceria entre prefeituras e cooperativas de catadores, não apenas contribui para a preservação ambiental, mas também gerou um aumento de 25% na renda dos trabalhadores envolvidos no processo de coleta e separação de materiais recicláveis.\n\nO programa utiliza tecnologia para mapear rotas mais eficientes e identificar pontos de maior geração de resíduos, otimizando o trabalho das cooperativas. Além disso, campanhas educativas em escolas e comunidades têm incentivado a separação correta do lixo doméstico, facilitando o trabalho posterior de triagem.'
  },
  {
    id: 2,
    title: 'Doações de móveis usados transformam vida de famílias em situação de vulnerabilidade',
    summary: 'Projeto social que conecta doadores e famílias necessitadas já beneficiou mais de 500 lares em 2023',
    date: '03/03/2023',
    imageUrl: null,
    category: 'impacto social',
    content: 'Um projeto inovador que conecta pessoas que desejam doar móveis usados em bom estado com famílias em situação de vulnerabilidade social já transformou a realidade de mais de 500 lares neste ano. A iniciativa utiliza uma plataforma digital para fazer o mapeamento das necessidades e coordenar a logística das doações, garantindo que os itens cheguem a quem realmente precisa.\n\nSegundo os organizadores, o projeto não apenas promove a reutilização de móveis que iriam para o lixo, mas também restaura a dignidade de famílias que vivem em condições precárias. "Muitas dessas famílias não tinham sequer uma cama para dormir. Ver a alegria delas ao receber um móvel que para outros seria descartado é transformador", conta Maria Silva, coordenadora do projeto.'
  },
  {
    id: 3,
    title: 'Estudo revela: cada item reutilizado economiza até 80% de energia comparado à produção de um novo',
    summary: 'Pesquisa demonstra benefícios ambientais significativos da economia circular e do reaproveitamento de bens',
    date: '25/02/2023',
    imageUrl: null,
    category: 'pesquisa',
    content: 'Uma pesquisa recente realizada por universidades brasileiras e internacionais revelou que a reutilização de itens usados pode economizar até 80% da energia que seria necessária para produzir um item novo equivalente. O estudo analisou o ciclo de vida de diversos produtos, desde móveis e eletrodomésticos até roupas e equipamentos eletrônicos.\n\nOs pesquisadores calcularam não apenas a economia de energia, mas também a redução na emissão de gases de efeito estufa e no consumo de água. Os resultados impressionam: para cada sofá reutilizado, por exemplo, economiza-se cerca de 100kg de CO2 que seriam lançados na atmosfera durante a produção de um novo.\n\n"Estes números mostram como pequenas mudanças de comportamento, como doar ou comprar itens usados em vez de sempre adquirir novos produtos, podem ter um impacto ambiental significativo quando adotadas em larga escala", explica o Dr. Carlos Mendes, um dos coordenadores da pesquisa.'
  },
  {
    id: 4,
    title: 'Empresas adotam modelo de logística reversa e reduzem custos em 20%',
    summary: 'Organizações descobrem que sustentabilidade também pode significar economia financeira',
    date: '15/01/2023',
    imageUrl: null,
    category: 'negócios',
    content: 'Empresas que implementaram programas de logística reversa, recuperando e reaproveitando materiais que seriam descartados, registraram uma redução média de 20% em seus custos operacionais. A informação faz parte de um levantamento realizado com 50 companhias de diferentes setores que adotaram práticas de economia circular nos últimos dois anos.\n\nAlém da economia financeira, as empresas relataram melhora na imagem corporativa e maior engajamento dos funcionários. "Percebemos que nossos colaboradores se sentem muito mais motivados ao trabalhar em uma empresa que se preocupa com questões ambientais", afirma João Carvalho, diretor de sustentabilidade de uma das empresas participantes do estudo.\n\nA adoção de práticas sustentáveis tem sido impulsionada não apenas pela consciência ambiental, mas também pela percepção de que pode representar uma vantagem competitiva no mercado atual, onde consumidores estão cada vez mais atentos às práticas corporativas.'
  }
];

const NewsScreen = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('todos');
  
  const categories = [
    { id: 'todos', label: 'Todos' },
    { id: 'sustentabilidade', label: 'Sustentabilidade' },
    { id: 'impacto social', label: 'Impacto Social' },
    { id: 'pesquisa', label: 'Pesquisas' },
    { id: 'negócios', label: 'Negócios' }
  ];
  
  // Simular carregamento de notícias da API
  useEffect(() => {
    const loadNews = async () => {
      // Em produção, isso seria uma chamada à API
      setTimeout(() => {
        setNews(MOCK_NEWS);
        setLoading(false);
      }, 1000);
    };
    
    loadNews();
  }, []);
  
  // Filtrar notícias por categoria
  const filteredNews = selectedCategory === 'todos' 
    ? news 
    : news.filter(item => item.category === selectedCategory);
  
  const renderNewsItem = (item) => (
    <TouchableOpacity 
      key={item.id} 
      style={styles.newsCard}
      onPress={() => alert(`Conteúdo completo da notícia: ${item.title}\n\n${item.content}`)}
    >
      <View style={styles.newsHeader}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>
            {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
          </Text>
        </View>
        <Text style={styles.newsDate}>{item.date}</Text>
      </View>
      
      {item.imageUrl ? (
        <Image 
          source={{ uri: item.imageUrl }} 
          style={styles.newsImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholderImage}>
          <Ionicons name="newspaper-outline" size={40} color="#CCCCCC" />
        </View>
      )}
      
      <Text style={styles.newsTitle}>{item.title}</Text>
      <Text style={styles.newsSummary} numberOfLines={3}>{item.summary}</Text>
      
      <View style={styles.readMoreContainer}>
        <Text style={styles.readMoreText}>Ler mais</Text>
        <Ionicons name="arrow-forward" size={16} color="#1D5F3B" />
      </View>
    </TouchableOpacity>
  );
  
  return (
    <View style={styles.container}>
      <Header title="Notícias" showBack={false} />
      
      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>
          Fique por dentro das últimas novidades sobre sustentabilidade, economia circular e impacto ambiental.
        </Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(category => (
          <TouchableOpacity 
            key={category.id}
            style={[
              styles.categoryButton,
              selectedCategory === category.id && styles.selectedCategory
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text 
              style={[
                styles.categoryButtonText,
                selectedCategory === category.id && styles.selectedCategoryText
              ]}
            >
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D5F3B" />
          <Text style={styles.loadingText}>Carregando notícias...</Text>
        </View>
      ) : (
        <ScrollView 
          style={styles.newsContainer}
          contentContainerStyle={styles.newsContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredNews.length > 0 ? (
            filteredNews.map(renderNewsItem)
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={64} color="#CCCCCC" />
              <Text style={styles.emptyTitle}>Nenhuma notícia encontrada</Text>
              <Text style={styles.emptySubtitle}>
                Não encontramos notícias na categoria selecionada
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  disclaimer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  disclaimerText: {
    fontSize: 16,
    color: '#666666',
    lineHeight: 22,
  },
  categoriesContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
  },
  categoriesContent: {
    paddingHorizontal: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 6,
  },
  selectedCategory: {
    backgroundColor: '#1D5F3B',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  selectedCategoryText: {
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
  newsContainer: {
    flex: 1,
  },
  newsContent: {
    padding: 16,
  },
  newsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  newsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    color: '#1D5F3B',
    fontWeight: '500',
  },
  newsDate: {
    fontSize: 12,
    color: '#999999',
  },
  placeholderImage: {
    width: '100%',
    height: 160,
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  newsImage: {
    width: '100%',
    height: 160,
    borderRadius: 6,
    marginBottom: 12,
  },
  newsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
    lineHeight: 24,
  },
  newsSummary: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 12,
  },
  readMoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readMoreText: {
    fontSize: 14,
    color: '#1D5F3B',
    fontWeight: '500',
    marginRight: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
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
});

export default NewsScreen;