import axios from 'axios'

/**
 * Converts a raw API/network error into a human-readable French message.
 */
export function humanizeError(err: unknown): string {
  if (!navigator.onLine) {
    return 'Pas de connexion internet'
  }

  if (axios.isAxiosError(err)) {
    const status = err.response?.status

    if (!err.response) {
      // Network error — server unreachable
      return 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.'
    }

    switch (status) {
      case 400:
        return 'Données invalides. Vérifiez les champs du formulaire.'
      case 401:
        return 'Session expirée. Veuillez vous reconnecter.'
      case 403:
        return "Vous n'avez pas les droits pour effectuer cette action."
      case 404:
        return 'Ressource introuvable.'
      case 409:
        return 'Conflit : cette ressource existe déjà.'
      case 422:
        return 'Données incorrectes envoyées au serveur.'
      case 500:
        return 'Erreur interne du serveur. Réessayez dans quelques instants.'
      case 502:
      case 503:
      case 504:
        return 'Serveur temporairement indisponible. Réessayez plus tard.'
      default:
        return `Erreur serveur (${status ?? 'inconnue'})`
    }
  }

  if (err instanceof Error) {
    return err.message
  }

  return "Une erreur inattendue s'est produite."
}
