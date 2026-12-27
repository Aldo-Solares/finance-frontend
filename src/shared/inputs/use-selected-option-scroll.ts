'use client'

import { useLayoutEffect, useRef } from 'react'

/** Desplaza únicamente la lista para mostrar la opción seleccionada al abrir. */
export function useSelectedOptionScroll(open: boolean, value: string | undefined, search = '') {
  const listRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!open || !value || search) return
    const list = listRef.current
    const selected = list?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!list || !selected) return

    const listBounds = list.getBoundingClientRect()
    const optionBounds = selected.getBoundingClientRect()
    if (optionBounds.top < listBounds.top || optionBounds.bottom > listBounds.bottom) {
      list.scrollTop += optionBounds.top - listBounds.top - (list.clientHeight - optionBounds.height) / 2
    }
  }, [open, value, search])

  return listRef
}
