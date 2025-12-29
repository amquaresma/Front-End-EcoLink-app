# EcoLink - Plataforma de Conexão para Impacto Ambiental 🌱🤝

## 📱 Visão Geral

**EcoLink** é uma aplicação mobile desenvolvida em React Native com Expo que conecta doadores, instituições e pessoas interessadas em causar impacto ambiental positivo através de doações sustentáveis. A plataforma facilita a descoberta, conexão e realização de ações ambientais significativas.

---

## 🔄 Fluxo Principal da Aplicação

### **1. Autenticação & Onboarding**
- Registro personalizado para diferentes perfis (Doador, Instituição, Voluntário)
- Login seguro com múltiplos fatores de autenticação
- Recuperação de senha com verificação por e-mail
- Tutorial interativo para novos usuários

### **2. Feed Dinâmico & Descobrimento**
- Timeline personalizada baseada em interesses do usuário
- Algoritmo de recomendação de campanhas relevantes
- Conteúdo em destaque e tendências locais
- Notificações de novas oportunidades próximas

### **3. Sistema de Busca Avançada**
- Filtros multi-critério (tipo, localização, urgência, categoria)
- Busca por palavras-chave e tags
- Histórico de buscas e favoritos
- Sugestões inteligentes baseadas no comportamento

### **4. Criação de Conteúdo**
- Wizard simplificado para criar campanhas
- Upload de múltiplas imagens com otimização
- Formulários inteligentes que se adaptam ao tipo de item
- Pré-visualização em tempo real

### **5. Visualização Detalhada**
- Páginas ricas com galeria de imagens
- Informações completas da instituição
- Mapa de localização integrado
- Histórico de atualizações e transparência

### **6. Sistema de Mapas Interativo**
- Visualização geográfica de oportunidades
- Camadas temáticas (urgência, tipo, distância)
- Navegação integrada com Google Maps/Apple Maps
- Filtros baseados em raio de distância

### **7. Comunicação em Tempo Real**
- Chat seguro entre usuários
- Suporte a imagens e documentos no chat
- Notificações push para novas mensagens
- Histórico completo de conversas

### **8. Gestão de Perfil**
- Dashboard pessoal com métricas de impacto
- Histórico completo de doações e ações
- Sistema de conquistas e reconhecimento
- Configurações de privacidade granular

---

## ✨ Funcionalidades Principais

### **🌐 Sistema de Campanhas**
- Criação e gerenciamento de campanhas de doação
- Status em tempo real (ativa, concluída, urgente)
- Metas visuais e progress tracking
- Compartilhamento em redes sociais

### **🔄 Gestão de Itens**
- Catálogo organizado por categorias ambientais
- Condição e estado de conservação detalhados
- Disponibilidade e agenda para coleta
- Histórico de transações

### **🏢 Perfil de Instituições**
- Verificação e credenciamento
- Transparência de ações e impactos
- Avaliações e feedback da comunidade
- Certificações e selos de confiança

### **🗺️ Integração com Mapas**
- Geolocalização precisa de oportunidades
- Roteamento para pontos de entrega
- Camadas informativas sobre impacto ambiental
- Heatmaps de áreas com maior necessidade

### **💬 Sistema de Comunicação**
- Chat seguro com criptografia ponto-a-ponto
- Templates de mensagens para agilizar
- Lembretes automáticos para follow-up
- Arquivos anexados com segurança

### **🔔 Sistema de Notificações**
- Alertas personalizados por interesse
- Lembretes de compromissos agendados
- Atualizações sobre campanhas seguidas
- Insights semanais de impacto

### **📊 Analytics & Impacto**
- Dashboard pessoal de contribuições
- Métricas ambientais (CO2 evitado, água economizada)
- Certificados de participação
- Relatórios de impacto gerados automaticamente

---

## 🎨 Design System & Experiência do Usuário

### **Princípios de Design**
- **Ecocêntrico**: Cores e elementos que remetem à sustentabilidade
- **Inclusivo**: Acessibilidade como requisito fundamental
- **Intuitivo**: Navegação que não exige aprendizado
- **Transparente**: Clareza em todos os processos

### **Sistema de Componentes**
```javascript
// Tema centralizado com tokens de design
const ecoTheme = {
  colors: {
    primary: '#2E7D32',      // Verde sustentável
    secondary: '#0288D1',    // Azul confiança
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#D32F2F',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#212121'
  },
  spacing: {
    base: 8,
    sm: base * 1,
    md: base * 2,
    lg: base * 3,
    xl: base * 4
  }
};
```

### **Padrões de Interface**
- **Cards Informativos**: Layout consistente para campanhas e itens
- **Forms Inteligentes**: Validação em tempo real com feedback visual
- **Empty States**: Telas informativas quando não há conteúdo
- **Loading States**: Indicadores de carregamento com personalidade

### **Acessibilidade**
- Contraste mínimo de 4.5:1 para texto
- Suporte a VoiceOver e TalkBack
- Tamanhos de fonte escaláveis
- Áreas de toque mínimas de 44x44px

---

## 🏗️ Arquitetura do Projeto

### **Estrutura de Diretórios**
```
src/
├── App.js                 # Configuração principal
├── index.js              # Ponto de entrada
│
├── components/           # Biblioteca de componentes
│   ├── ui/              # Elementos básicos de interface
│   ├── cards/           # Cards especializados
│   ├── forms/           # Componentes de formulário
│   └── maps/            # Componentes de mapa
│
├── screens/             # Telas da aplicação
│   ├── auth/           # Autenticação
│   ├── home/           # Feed e dashboard
│   ├── explore/        # Busca e descoberta
│   ├── create/         # Criação de conteúdo
│   ├── chat/           # Sistema de mensagens
│   ├── profile/        # Gestão de perfil
│   └── maps/           # Visualização de mapas
│
├── hooks/              # Custom hooks
│   ├── useAuth.js      # Gerenciamento de autenticação
│   ├── useCampaigns.js # Lógica de campanhas
│   ├── useChat.js      # Gerenciamento de chat
│   └── useLocation.js  # Geolocalização
│
├── utils/              # Utilitários e helpers
│   ├── api/           # Clientes e configurações de API
│   ├── formatters/    # Formatadores de dados
│   ├── validators/    # Validações
│   └── constants.js   # Constantes da aplicação
│
├── assets/             # Recursos estáticos
│   ├── images/        # Imagens e ilustrações
│   ├── icons/         # Ícones vetoriais
│   └── fonts/         # Fontes tipográficas
│
└── navigation/        # Configuração de navegação
    ├── AppNavigator.js
    ├── AuthNavigator.js
    └── BottomTabNavigator.js
```

### **Gestão de Estado e Dados**
```javascript
// Configuração do React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      cacheTime: 10 * 60 * 1000, // 10 minutos
      retry: 2,
      refetchOnWindowFocus: false
    }
  }
});
```

---

## 🛠️ Stack Tecnológica

### **Core Framework**
- **Expo SDK 48+** - Desenvolvimento multiplataforma
- **React Native 0.71+** - Framework mobile
- **JavaScript ES2022** - Linguagem principal
- **TypeScript** - Tipagem opcional para escalabilidade

### **Bibliotecas Principais**
```json
{
  "dependencies": {
    "@react-navigation/native": "^6.1.7",
    "@react-navigation/bottom-tabs": "^6.5.8",
    "@react-navigation/stack": "^6.3.17",
    
    "react-native-paper": "^5.10.6",
    "@expo/vector-icons": "^13.0.0",
    
    "@tanstack/react-query": "^4.29.12",
    "@react-native-async-storage/async-storage": "^1.18.2",
    
    "react-native-maps": "^1.7.1",
    "expo-image-picker": "^14.3.2",
    
    "react-native-gesture-handler": "^2.12.0",
    "react-native-reanimated": "^3.3.0"
  }
}
```

### **Integrações Específicas**
- **Mapas**: React Native Maps com clustering
- **Imagens**: Expo Image Picker com compressão
- **Notificações**: Expo Notifications com scheduling
- **Storage**: AsyncStorage com encriptação

---

## 🚀 Configuração do Ambiente

### **Pré-requisitos**
```bash
# Verifique as versões necessárias
node --version  # >= 18.0.0
npm --version   # >= 8.0.0
expo --version  # >= 6.0.0
```

### **Instalação Completa**
```bash
# 1. Clone o projeto
git clone <repository-url>
cd ecolink-mobile

# 2. Instale dependências
npm install
# ou
yarn install

# 3. Configure variáveis de ambiente
cp .env.example .env
# Edite o .env com suas chaves de API

# 4. Inicie o servidor de desenvolvimento
npm run start
# ou
expo start

# 5. Execute em seu dispositivo
# Pressione 'a' para Android
# Pressione 'i' para iOS
# Pressione 'w' para Web
```

### **Configurações Específicas por Plataforma**

#### **iOS**
```bash
# Instale pods se necessário
cd ios && pod install && cd ..

# Execute no simulador
npm run ios
```

#### **Android**
```bash
# Certifique-se de ter um emulador rodando
# ou dispositivo conectado via USB

npm run android
```

#### **Web**
```bash
npm run web
```

---

## 🔧 Configurações Avançadas

### **Variáveis de Ambiente Necessárias**
```env
# API Configuration
EXPO_PUBLIC_API_URL=https://api.ecolink.com
EXPO_PUBLIC_API_KEY=your_api_key_here

# Map Services
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_token

# Analytics & Monitoring
EXPO_PUBLIC_SENTRY_DSN=your_sentry_dsn
EXPO_PUBLIC_AMPLITUDE_API_KEY=your_amplitude_key
```

### **Configuração do Metro Bundler**
```javascript
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push(
  'db', 'sqlite', 'mp3', 'ttf', 'otf', 'cjs'
);

module.exports = config;
```

---

## 📱 Fluxos de Usuário Implementados

### **Para Doadores Individuais**
1. **Descobrir** → Explorar campanhas locais
2. **Conectar** → Entrar em contato com instituições
3. **Agendar** → Marcar coleta ou entrega
4. **Acompanhar** → Ver impacto da doação

### **Para Instituições**
1. **Cadastrar** → Criar perfil verificado
2. **Divulgar** → Publicar necessidades
3. **Gerenciar** → Acompanhar doações recebidas
4. **Reportar** → Mostrar transparência

### **Para Voluntários**
1. **Encontrar** → Buscar oportunidades próximas
2. **Engajar** Participar de ações coletivas
3. **Contribuir** → Oferecer tempo e habilidades
4. **Inspirar** → Compartilhar experiências

---

## 🛡️ Segurança e Privacidade

### **Proteção de Dados**
- Criptografia de dados sensíveis em repouso
- Tokens JWT com expiration curta
- Sanitização de todos os inputs do usuário
- Política de retenção de dados definida

### **Permissões do Dispositivo**
```javascript
// Solicitação granular de permissões
const requiredPermissions = {
  camera: 'Para upload de fotos dos itens',
  location: 'Para mostrar oportunidades próximas',
  notifications: 'Para alertas importantes',
  photos: 'Para selecionar imagens da galeria'
};
```

### **Conformidade**
- LGPD/GDPR compliant por design
- Consentimento explícito para coleta de dados
- Opção de deletar conta e todos os dados
- Transparência no uso das informações

---

## 📊 Métricas e Analytics

### **Métricas de Engajamento**
- Taxa de conversão de visualização para doação
- Tempo médio na aplicação por sessão
- Retenção de usuários em 7, 30 e 90 dias
- NPS (Net Promoter Score) da plataforma

### **Impacto Ambiental**
- Itens redirecionados do aterro sanitário
- Estimativa de CO2 economizado
- Litros de água preservados
- Energia economizada com reutilização

### **Performance Técnica**
- Tempo de carregamento inicial: < 3s
- FPS médio durante uso: > 55
- Taxa de erro em produção: < 0.5%
- Disponibilidade do serviço: > 99%

---

## 🧪 Testes e Qualidade

### **Estratégia de Testes**
```javascript
// Testes unitários para lógica de negócio
describe('Campaign Logic', () => {
  it('should calculate impact metrics correctly', () => {
    // Implementação dos testes
  });
});

// Testes de integração para APIs
// Testes E2E para fluxos críticos
```



## 👨‍💻 Desenvolvedor

**Matheus Rodrigues Quaresma**  
*"Tecnologia com propósito - conectando pessoas para um futuro mais sustentável."*

---

