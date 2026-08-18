export function formatCPF(value: string): string {
  // 1. Remove tudo o que não for dígito numérico (letras, espaços, símbolos)
  let numericValue = value.replace(/\D/g, "");

  // 2. Limita a exatos 11 números para não passar do tamanho do CPF
  numericValue = numericValue.slice(0, 11);

  // 3. Aplica a máscara usando regex
  return numericValue
    .replace(/(\d{3})(\d)/, "$1.$2") // Coloca o primeiro ponto: 000.0
    .replace(/(\d{3})(\d)/, "$1.$2") // Coloca o segundo ponto: 000.000.0
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2"); // Coloca o traço: 000.000.000-00
}
