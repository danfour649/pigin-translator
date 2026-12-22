type CopyPage = Pick<Window, "navigator" | "document">;

/**
 * Copies text, including inside a frame such as the /embed page on another
 * site. Chrome refuses the clipboard API there unless the site around the
 * frame allows it, but the older copy command still works after a click.
 */
export async function copyText(
  text: string,
  page: CopyPage = window,
): Promise<boolean> {
  try {
    await page.navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyFromField(text, page.document);
  }
}

function copyFromField(text: string, document: Document): boolean {
  const focused = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  // Read-only keeps a phone's keyboard closed. Fixed keeps the page still.
  field.readOnly = true;
  field.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  document.body.append(field);
  field.select();
  // Older iPhones ignore select() on a read-only field.
  field.setSelectionRange(0, text.length);
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    focused?.focus({ preventScroll: true });
  }
}
