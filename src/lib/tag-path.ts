export function getTagSlug(tag: string) {
  // Escape the delimiter too so literal escape sequences cannot collide with encoded characters.
  return tag.trim().replace(/[^a-z0-9-]/gu, (character) => `_${character.codePointAt(0)!.toString(16)}_`);
}

export function getTagHref(tag: string) {
  return `/tags/${getTagSlug(tag)}/page/1`;
}
