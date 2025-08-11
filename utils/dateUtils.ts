// Função para formatar data no formato brasileiro DD/MM/AAAA
export const formatDateBR = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString; // Retorna a string original se não for uma data válida
    }
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Erro ao formatar data:', error);
    return dateString;
  }
};

// Função para converter data brasileira para formato ISO
export const parseDateBR = (dateBR: string): string => {
  try {
    const [day, month, year] = dateBR.split('/');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    
    if (isNaN(date.getTime())) {
      return dateBR; // Retorna a string original se não for uma data válida
    }
    
    return date.toISOString().split('T')[0]; // Retorna YYYY-MM-DD
  } catch (error) {
    console.error('Erro ao converter data brasileira:', error);
    return dateBR;
  }
};

// Função para validar se uma string é uma data brasileira válida
export const isValidDateBR = (dateBR: string): boolean => {
  try {
    // Verificar formato básico DD/MM/AAAA
    const dateRegex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
    const match = dateBR.match(dateRegex);
    
    if (!match) {
      return false;
    }
    
    const [, dayStr, monthStr, yearStr] = match;
    const day = parseInt(dayStr);
    const month = parseInt(monthStr);
    const year = parseInt(yearStr);
    
    // Validar ranges
    if (month < 1 || month > 12) {
      return false;
    }
    
    if (year < 1900 || year > 2100) {
      return false;
    }
    
    // Validar dia baseado no mês
    const daysInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > daysInMonth) {
      return false;
    }
    
    // Criar data e verificar se é válida
    const date = new Date(year, month - 1, day);
    return !isNaN(date.getTime()) && 
           date.getDate() === day && 
           date.getMonth() === month - 1 && 
           date.getFullYear() === year;
  } catch (error) {
    return false;
  }
};

// Função para obter data atual no formato brasileiro
export const getCurrentDateBR = (): string => {
  const today = new Date();
  const day = today.getDate().toString().padStart(2, '0');
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const year = today.getFullYear();
  
  return `${day}/${month}/${year}`;
};

// Função para verificar se uma data é futura
export const isFutureDateBR = (dateBR: string): boolean => {
  try {
    const [day, month, year] = dateBR.split('/');
    const eventDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const today = new Date();
    
    // Resetar horas para comparar apenas as datas
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    
    return eventDate > today;
  } catch (error) {
    return false;
  }
};

// Função para obter dias até uma data
export const getDaysUntilDateBR = (dateBR: string): number => {
  try {
    const [day, month, year] = dateBR.split('/');
    const eventDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const today = new Date();
    
    // Resetar horas para comparar apenas as datas
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    
    const diffTime = eventDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  } catch (error) {
    return 0;
  }
}; 