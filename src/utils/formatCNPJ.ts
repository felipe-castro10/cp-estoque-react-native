export function formatCNPJ(value: string): string {
  // 1. Remove tudo o que não for dígito numérico
  let numericValue = value.replace(/\D/g, "");

  // 2. Limita a exatos 14 números para não passar do tamanho do CNPJ
  numericValue = numericValue.slice(0, 14);

  // 3. Aplica a máscara usando regex
  return numericValue
    .replace(/(\d{2})(\d)/, "$1.$2") // Coloca o primeiro ponto: 00.0
    .replace(/(\d{3})(\d)/, "$1.$2") // Coloca o segundo ponto: 00.000.0
    .replace(/(\d{3})(\d)/, "$1/$2") // Coloca a barra: 00.000.000/0
    .replace(/(\d{4})(\d{2})$/, "$1-$2"); // Coloca o traço final: 00.000.000/0000-00
}
