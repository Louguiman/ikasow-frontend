import { toast } from '@/hooks/use-toast';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { SerializedError } from '@reduxjs/toolkit';

/**
 * Error types for better categorization
 */
export enum ErrorType {
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NETWORK = 'NETWORK',
  SERVER = 'SERVER',
  VALIDATION = 'VALIDATION',
  UNKNOWN = 'UNKNOWN',
}

/**
 * Categorize error based on status code or error type
 */
export const categorizeError = (
  error: FetchBaseQueryError | SerializedError | undefined
): ErrorType => {
  if (!error) return ErrorType.UNKNOWN;

  if ('status' in error) {
    switch (error.status) {
      case 401:
        return ErrorType.UNAUTHORIZED;
      case 403:
        return ErrorType.FORBIDDEN;
      case 400:
      case 422:
        return ErrorType.VALIDATION;
      case 500:
      case 502:
      case 503:
      case 504:
        return ErrorType.SERVER;
      case 'FETCH_ERROR':
      case 'TIMEOUT_ERROR':
        return ErrorType.NETWORK;
      default:
        return ErrorType.UNKNOWN;
    }
  }

  return ErrorType.UNKNOWN;
};

/**
 * Get user-friendly error message based on error type and context
 */
export const getErrorMessage = (
  errorType: ErrorType,
  context?: string
): string => {
  const contextPrefix = context ? `${context}: ` : '';

  switch (errorType) {
    case ErrorType.UNAUTHORIZED:
      return `${contextPrefix}Votre session a expiré. Veuillez vous reconnecter.`;
    case ErrorType.FORBIDDEN:
      return `${contextPrefix}Vous n'avez pas les permissions nécessaires pour effectuer cette action.`;
    case ErrorType.NETWORK:
      return `${contextPrefix}Impossible de se connecter au serveur. Vérifiez votre connexion internet.`;
    case ErrorType.SERVER:
      return `${contextPrefix}Une erreur serveur est survenue. Veuillez réessayer ultérieurement.`;
    case ErrorType.VALIDATION:
      return `${contextPrefix}Les données fournies sont invalides. Veuillez vérifier votre saisie.`;
    default:
      return `${contextPrefix}Une erreur inattendue est survenue. Veuillez réessayer.`;
  }
};

/**
 * Extract error message from API error response
 */
export const extractErrorMessage = (
  error: FetchBaseQueryError | SerializedError
): string | undefined => {
  if ('data' in error && error.data) {
    const data = error.data as any;
    if (typeof data === 'string') return data;
    if (data.message) return data.message;
    if (data.error) return data.error;
  }
  if ('message' in error) return error.message;
  return undefined;
};

/**
 * Show error toast notification
 */
export const showErrorToast = (
  error: FetchBaseQueryError | SerializedError | undefined,
  context?: string
) => {
  const errorType = categorizeError(error);
  const customMessage = error ? extractErrorMessage(error) : undefined;
  const message = customMessage || getErrorMessage(errorType, context);

  toast({
    variant: 'destructive',
    title: 'Erreur',
    description: message,
  });
};

/**
 * Show success toast notification
 */
export const showSuccessToast = (message: string, title: string = 'Succès') => {
  toast({
    title,
    description: message,
  });
};

/**
 * Show 403 Forbidden error toast with specific message
 */
export const show403Toast = (action?: string) => {
  const actionText = action || 'effectuer cette action';
  toast({
    variant: 'destructive',
    title: 'Accès refusé',
    description: `Vous n'avez pas les permissions nécessaires pour ${actionText}.`,
  });
};

/**
 * Show 401 Unauthorized error toast
 */
export const show401Toast = () => {
  toast({
    variant: 'destructive',
    title: 'Session expirée',
    description: 'Votre session a expiré. Vous allez être redirigé vers la page de connexion.',
  });
};

/**
 * Show network error toast with retry option
 */
export const showNetworkErrorToast = (onRetry?: () => void) => {
  toast({
    variant: 'destructive',
    title: 'Erreur de connexion',
    description: 'Impossible de se connecter au serveur. Vérifiez votre connexion internet.',
    action: onRetry
      ? {
          altText: 'Réessayer',
          onClick: onRetry,
        } as any
      : undefined,
  });
};
