import { jwtDecode } from 'jwt-decode';
import type { AppJwtPayload } from './jwt';

export const isAdmin = async (token: string | null): Promise<boolean> => {
  if (!token) return false;
  try {
    const decoded = jwtDecode<AppJwtPayload>(token);
    return decoded.role === 'admin';
  } catch {
    return false;
  }
};

export const getUserIdFromToken = (token: string | null): string | null => {
  if (!token) return null;
  try {
    const decoded = jwtDecode<AppJwtPayload>(token);
    return decoded.userId;
  } catch {
    return null;
  }
};

export const getEmailFromToken = (token: string | null): string | null => {
  if (!token) return null;
  try {
    const decoded = jwtDecode<AppJwtPayload>(token);
    return decoded.email || null;
  } catch {
    return null;
  }
};
