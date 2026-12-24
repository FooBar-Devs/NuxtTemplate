// Motion that code runs itself (smooth scrolling, measured animations) follows the same choice as CSS: the system's
// "reduce motion", or html.no-motion (for an app that adds an Animations setting, as Educoder does)

// Whether motion should be left out now
export function motionReduced(): boolean {
    if (typeof window === 'undefined') return false;
    return document.documentElement.classList.contains('no-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// How a scroll started from code moves: a jump when motion is left out, smooth otherwise
export function motionScrollBehavior(): ScrollBehavior {
    return motionReduced() ? 'auto' : 'smooth';
}
