/** Where the chosen text size is remembered between visits. */
export const FONT_SIZE_STORAGE_KEY = 'athena-font-size';

export const FONT_SIZE_CLASSES = ['font-small', 'font-medium', 'font-large', 'font-extra-large'];

/**
 * Runs in <head> before first paint: restores the reader's text size from the
 * last visit, so pages open at their final scale instead of resizing once the
 * saved settings arrive.
 */
export const FONT_SIZE_SCRIPT = `try{var f=localStorage.getItem('${FONT_SIZE_STORAGE_KEY}');if(f&&/^(small|medium|large|extra-large)$/.test(f))document.documentElement.classList.add('font-'+f)}catch(e){}`;
