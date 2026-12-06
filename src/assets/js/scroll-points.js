// Set points for the melody while scrolling. A set point lies every STEP_PX pixels down the page,
// wherever the headings and tables of that page happen to be. Nothing here touches the page,
// so it is tested without a browser.

export const STEP_PX = 120; // about one turn of a mouse wheel; change this to hear notes more or less often

// The number of the last set point at or above a scroll position: 0 at the top of the page.
export const pointAt = (scrollY) => Math.max(0, Math.floor(scrollY / STEP_PX));

// Remembers the deepest set point reached, starting from where the page opened.
// The function it gives back answers for each new scroll position: was a new set point reached?
// Each point counts once, and a jump over several points is one arrival, so notes do not pile up.
export function scrollTracker(startY) {
  let deepest = pointAt(startY);
  return (scrollY) => {
    const point = pointAt(scrollY);
    if (point <= deepest) return false;
    deepest = point;
    return true;
  };
}
