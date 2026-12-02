const colorScheme = matchMedia("(prefers-color-scheme: dark)");

function syncToolbarIcon() {
  void chrome.runtime.sendMessage({ darkToolbarIcon: colorScheme.matches }).catch((error) =>
    console.warn("Ready could not send the toolbar color scheme.", error)
  );
}

colorScheme.addEventListener("change", syncToolbarIcon);
syncToolbarIcon();
