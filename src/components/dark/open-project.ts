/** The room registers a way to fly into a screen; links use it when it exists. */
type Enter = (slug: string, done: () => void) => boolean;
let enter: Enter | null = null;
export const setEnter = (f: Enter | null) => {
  enter = f;
};
export const flyTo = (slug: string, done: () => void) => (enter ? enter(slug, done) : false);
