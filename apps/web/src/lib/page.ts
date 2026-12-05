import { useEffect } from 'react'

const SITE = 'TBC Index'

/** Sets the browser tab title for a page. */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} · Steph Curry To Be Continued cards`
  }, [title])
}

/**
 * The card list's last search and filters, so "← All cards" on a card page goes back to the same results.
 * Lives in memory only: a fresh visit starts from the full list.
 */
export let lastListSearch: Record<string, unknown> = {}
export function rememberListSearch(search: Record<string, unknown>) {
  lastListSearch = search
}
