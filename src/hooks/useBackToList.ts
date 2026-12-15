import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { RouteConstants } from '@/shared/constants/routes';
import { stepsBackToList } from '@/utils/page-trail';

/**
 * For a details page's "Back to …": returns to the list it was opened from as
 * it was left (page, search, scroll), or to the plain list when it wasn't
 * opened from one.
 */
export function useBackToList(listPath: string) {
  const navigate = useNavigate();
  return useCallback(() => {
    const steps = stepsBackToList(
      listPath,
      RouteConstants.organizations.base.path
    );
    if (steps) navigate(-steps);
    else navigate(listPath);
  }, [navigate, listPath]);
}
