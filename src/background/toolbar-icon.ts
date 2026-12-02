const documentPath = "toolbar-theme.html";

export function startToolbarThemeWatcher(): void {
  void ensureThemeDocument().catch((error: unknown) =>
    console.warn("Ready could not watch the toolbar color scheme.", error)
  );
}

let creatingDocument: Promise<void> | undefined;

async function ensureThemeDocument(): Promise<void> {
  if (!chrome.offscreen || !chrome.runtime.getContexts) return;

  const contexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
    documentUrls: [chrome.runtime.getURL(documentPath)]
  });
  if (contexts.length) return;

  creatingDocument ??= chrome.offscreen.createDocument({
    url: documentPath,
    reasons: [chrome.offscreen.Reason.MATCH_MEDIA],
    justification: "Match the toolbar icon to the browser’s light or dark color scheme."
  }).finally(() => { creatingDocument = undefined; });
  await creatingDocument;
}

export function updateToolbarIcon(message: unknown, sender: chrome.runtime.MessageSender): boolean {
  if (sender.url !== chrome.runtime.getURL(documentPath)) return false;
  if (typeof message !== "object" || message === null ||
      !("darkToolbarIcon" in message) || typeof message.darkToolbarIcon !== "boolean") return false;

  const suffix = message.darkToolbarIcon ? "-dark" : "";
  void chrome.action.setIcon({
    path: {
      16: `icons/ready-toolbar${suffix}-16.png`,
      32: `icons/ready-toolbar${suffix}-32.png`
    }
  }).catch((error: unknown) => console.warn("Ready could not update the toolbar icon.", error));
  return true;
}
