import { jwtDecode } from 'jwt-decode';

export function isAuthenticated() {
  const token = localStorage.getItem('@CPEstoque:token');
  if (!token) return false;

  try {
    const { exp } = jwtDecode(token) as { exp: number };
    // Se a data de expiração for menor que o tempo atual (em segundos)
    if (Date.now() >= exp * 1000) {
      localStorage.removeItem('@CPEstoque:token'); // Remove o token vencido
      return false;
    }
    return true;
  } catch {
    return false;
  }
}