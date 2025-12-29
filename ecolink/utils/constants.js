// Categorias de itens
export const ITEM_CATEGORIES = [
  { value: 'moveis', label: 'Móveis' },
  { value: 'eletronicos', label: 'Eletrônicos' },
  { value: 'roupas', label: 'Roupas' },
  { value: 'brinquedos', label: 'Brinquedos' },
  { value: 'livros', label: 'Livros' },
  { value: 'outros', label: 'Outros' }
];

// Condições dos itens
export const ITEM_CONDITIONS = [
  { value: 'novo', label: 'Novo' },
  { value: 'usado_bom', label: 'Usado em bom estado' },
  { value: 'usado_reparo', label: 'Usado, precisa de reparo' }
];

// Status das transações
export const TRANSACTION_STATUSES = [
  { value: 'pendente', label: 'Pendente' },
  { value: 'agendado', label: 'Agendado' },
  { value: 'concluido', label: 'Concluído' },
  { value: 'cancelado', label: 'Cancelado' }
];

// Status das campanhas
export const CAMPAIGN_STATUSES = [
  { value: 'ativa', label: 'Ativa' },
  { value: 'urgente', label: 'Urgente' },
  { value: 'concluida', label: 'Concluída' },
  { value: 'cancelada', label: 'Cancelada' }
];

// Tipos de usuários
export const USER_TYPES = [
  { value: 'doador', label: 'Doador' },
  { value: 'instituicao', label: 'Instituição' },
  { value: 'admin', label: 'Administrador' }
];

// Opções de avaliação
export const RATING_OPTIONS = [
  { value: 1, label: 'Ruim' },
  { value: 2, label: 'Regular' },
  { value: 3, label: 'Bom' },
  { value: 4, label: 'Muito Bom' },
  { value: 5, label: 'Excelente' }
];

// Multiplicadores de impacto ecológico (valor por kg)
export const IMPACT_MULTIPLIERS = {
  co2: 2.5, // kg de CO2 economizado por kg de item
  water: 20, // litros de água economizados por kg de item
  resources: 3, // kg de recursos naturais economizados por kg de item
  energy: 10 // kWh de energia economizada por kg de item
};

// Níveis de eco-impacto baseados em eco-moedas
export const ECO_LEVELS = [
  { level: 'Iniciante', min: 0, max: 99 },
  { level: 'Consciente', min: 100, max: 299 },
  { level: 'Protetora', min: 300, max: 699 },
  { level: 'Guardiã', min: 700, max: 1499 },
  { level: 'Sábia', min: 1500, max: Infinity }
];

// Função para obter o nível atual com base nas eco-moedas
export function getCurrentLevel(ecoCoins) {
  return ECO_LEVELS.find(level => ecoCoins >= level.min && ecoCoins <= level.max)?.level || 'Iniciante';
}