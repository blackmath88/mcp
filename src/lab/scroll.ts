// NOTE: Moving to another step or screen should start at its top. On a phone
// the route navigation sits below the content, and on desktop the workbench
// scrolls on its own, so without this the next page opens part-way down.
const NAVIGATING =
  '.nav-row, .route-step, .landing-actions button, .lib-station-head button, .story-nav button, .atlas-doors button, .brand, .crit-links .pop-btn'

const SCROLLERS = '.workbench, .atlas-main, .library, .intro'

export const scrollToTopOnNavigation = (root: Document): void => {
  root.addEventListener('click', event => {
    if (
      !(event.target instanceof Element) ||
      event.target.closest(NAVIGATING) === null
    ) {
      return
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 })
      root.querySelectorAll(SCROLLERS).forEach(scroller => {
        scroller.scrollTop = 0
      })
    })
  })
}

// NOTE: Picking a server draws it in the canvas, which is above whatever you
// clicked. On the library page the canvas is the sticky .lib-canvas-col; on a
// bench it is .tb-mapcol, with the colour tiles above it and the full cards
// below. Without this the drawing redraws off-screen and the click looks like
// it did nothing.
//
// One rule: scroll only when the top of the drawing is not usefully on
// screen — off the top, or so near the bottom edge (within HEADROOM) that
// almost none of it would be visible.
//
// That covers all three cases without a breakpoint. On the library page the
// canvas is sticky beside the rail on a wide screen, so it is already in
// view and nothing moves — scrolling a stuck element to 'start' would throw
// away the reader's place in the rail. On a bench the cards sit below the
// drawing, so picking from one scrolls back up to it. The tiles sit just
// above the drawing, so picking from one normally moves nothing, which
// keeps the tiles you are comparing on screen.
//
// 'nearest' is no help here: the canvas is taller than the window, so it
// aligns to the top either way.
const PICKERS = '.lib-mini, .ex-tile'

const HEADROOM = 160

const isTopInView = (canvas: Element): boolean => {
  const { top } = canvas.getBoundingClientRect()
  return top >= 0 && top <= window.innerHeight - HEADROOM
}

export const scrollToCanvasOnPick = (root: Document): void => {
  root.addEventListener('click', event => {
    if (!(event.target instanceof Element)) {
      return
    }
    const picker = event.target.closest(PICKERS)
    if (picker === null) {
      return
    }
    const canvas = root.querySelector('.lib-canvas-col, .tb-mapcol')
    if (canvas === null) {
      return
    }
    if (!isTopInView(canvas)) {
      requestAnimationFrame(() => {
        canvas.scrollIntoView({ block: 'start' })
      })
    }
  })
}

// NOTE: no flash on the card that matches the tile. Picking rewrites that
// card's class string, so a class added imperatively here is stripped by the
// next render and can reappear later when the removal timer fires against a
// node the renderer has replaced — measured, not guessed. It is not needed
// either: picking puts 'picked' on both the tile and its card, so the two
// are already tied together by the state the renderer owns.

// NOTE: A slot's note is pinned to the slot, inside the canvas, and the
// canvas is wider than a phone. Without this the note opens off to the
// right of what you can see. Two frames: the first is before Foldkit has
// rendered the card.
export const scrollToNoteOnOpen = (root: Document): void => {
  root.addEventListener('click', event => {
    if (
      !(event.target instanceof Element) ||
      event.target.closest('.ws-slot') === null
    ) {
      return
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root
          .querySelector('.ws-note-card')
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      })
    })
  })
}
