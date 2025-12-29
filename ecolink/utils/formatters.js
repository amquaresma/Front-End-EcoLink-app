// Formata a distância em quilômetros
export function formatDistance(distance) {
  if (distance < 1) {
    return `${(distance * 1000).toFixed(0)} m`;
  }
  return `${distance.toFixed(1).replace('.', ',')} km`;
}

// Converte a data para "há X tempo" (exemplo: "há 5 minutos")
export function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  
  let interval = seconds / 31536000;
  if (interval > 1) {
    return `há ${Math.floor(interval)} ${Math.floor(interval) === 1 ? 'ano' : 'anos'}`;
  }
  
  interval = seconds / 2592000;
  if (interval > 1) {
    return `há ${Math.floor(interval)} ${Math.floor(interval) === 1 ? 'mês' : 'meses'}`;
  }
  
  interval = seconds / 86400;
  if (interval > 1) {
    return `há ${Math.floor(interval)} ${Math.floor(interval) === 1 ? 'dia' : 'dias'}`;
  }
  
  interval = seconds / 3600;
  if (interval > 1) {
    return `há ${Math.floor(interval)} ${Math.floor(interval) === 1 ? 'hora' : 'horas'}`;
  }
  
  interval = seconds / 60;
  if (interval > 1) {
    return `há ${Math.floor(interval)} ${Math.floor(interval) === 1 ? 'minuto' : 'minutos'}`;
  }
  
  return 'agora mesmo';
}

// Calcula dias restantes até uma data
export function remainingDays(date) {
  const now = new Date();
  const targetDate = new Date(date);
  const timeDiff = targetDate.getTime() - now.getTime();
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
}

// Formata valores monetários em reais
export function formatCurrency(value) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

// Formata números com separadores de milhar
export function formatNumber(value) {
  return value.toLocaleString('pt-BR');
}

// Formata peso em kg
export function formatWeight(weight) {
  if (weight < 1) {
    return `${(weight * 1000).toFixed(0)} g`;
  }
  return `${weight.toFixed(1).replace('.', ',')} kg`;
}

// Formata iniciais de um nome
export function getInitials(name) {
  if (!name) return "?";
  const parts = name.split(' ');
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}