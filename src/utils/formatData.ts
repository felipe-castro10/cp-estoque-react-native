export function formatDate(isoString: string | undefined) {
    if (!isoString) return '---';
    
    const date = new Date(isoString);

    // Formata apenas a data (ex: 10/02/2026)
    const datePart = date.toLocaleDateString('pt-BR');
    
    // Formata apenas a hora e o minuto (ex: 16:00)
    const timePart = date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    return `${datePart} ${timePart}h`;
  }