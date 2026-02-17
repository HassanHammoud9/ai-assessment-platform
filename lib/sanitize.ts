import { JSDOM } from "jsdom";
import createDOMPurify from "dompurify";

const window = new JSDOM("").window;
type WindowLike = Parameters<typeof createDOMPurify>[0];
const purifier = createDOMPurify(window as unknown as WindowLike);

export const sanitizeText = (value?: string | null) => {
  if (!value) {
    return null;
  }
  return purifier.sanitize(value, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
};
