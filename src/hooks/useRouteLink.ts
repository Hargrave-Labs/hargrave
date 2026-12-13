import { useCallback, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { isPlainClick } from '../lib/utils';

/**
 * Click handler for a plain <a href="/work/..."> (TextLink, Action) that moves to another page
 * of the site without reloading it. A modified click (new tab, new window) is left alone.
 */
export function useRouteLink() {
  const navigate = useNavigate();
  return useCallback(
    (href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.defaultPrevented || !isPlainClick(e)) return;
      e.preventDefault();
      navigate(href);
    },
    [navigate]
  );
}
