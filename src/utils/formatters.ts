export function digits(value: string) {
  return value.replace(/\D/g, '');
}

export function formatCpfCnpj(value: string) {
  const v = digits(value);
  if (v.length <= 11) {
    return v
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1-$2')
      .slice(0, 14);
  }
  return v
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
    .slice(0, 18);
}

export function formatCep(value: string) {
  return digits(value).replace(/^(\d{5})(\d)/, '$1-$2').slice(0, 9);
}

export function formatCurrencyBRL(value: string) {
  const numeric = digits(value);
  const cents = numeric.padStart(3, '0');
  const intPart = cents.slice(0, -2);
  const decimal = cents.slice(-2);
  const withSeparator = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${withSeparator},${decimal}`;
}
