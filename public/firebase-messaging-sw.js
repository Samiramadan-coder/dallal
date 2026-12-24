// Web push from FCM. No Firebase code here: the page gets the token, this
// worker only shows the push and opens its page.
//
// FCM delivers { notification: { title, body, image }, data: { … } }. data
// values are strings; the deep link may come as data.link (JSON or
// "dallal://<screen>/<id>"), data.url, or data.screen + data.id

const OPEN_PATH = "/account/notifications/open";

function readPayload(event) {
  try {
    return event.data ? event.data.json() : {};
  } catch {
    return { notification: { body: event.data ? event.data.text() : "" } };
  }
}

function parseDeepLink(value) {
  const match = /^dallal:\/\/([^/?#]+)(?:\/([^/?#]+))?/.exec(String(value || ""));
  return match ? { screen: match[1], id: match[2] || "" } : null;
}

// { screen, id } from whatever shape the backend sent
function linkOf(data) {
  if (data.screen) return { screen: data.screen, id: data.link_id || data.target_id || "" };
  let link = data.link;
  if (typeof link === "string") {
    try {
      link = JSON.parse(link);
    } catch {
      return parseDeepLink(link);
    }
  }
  if (link && typeof link === "object") {
    const parsed = link.screen ? { screen: link.screen, id: link.id || "" } : parseDeepLink(link.url);
    return parsed && { ...parsed, store: link.store_id || "", sellRequest: link.sell_request_id || "" };
  }
  return parseDeepLink(data.url || data.deep_link);
}

// The site page that resolves the link and marks the notification read
function openUrl(data) {
  const params = new URLSearchParams();
  const link = linkOf(data || {});
  if (link) {
    params.set("screen", link.screen);
    if (link.id) params.set("id", String(link.id));
    if (link.store) params.set("store", String(link.store));
    if (link.sellRequest) params.set("sell_request", String(link.sellRequest));
  }
  if (data && data.type) params.set("type", String(data.type));
  const id = data && (data.notification_id || data.id);
  if (id && /^\d+$/.test(String(id))) params.set("n", String(id));
  return `${OPEN_PATH}?${params}`;
}

self.addEventListener("push", (event) => {
  const payload = readPayload(event);
  const notification = payload.notification || {};
  const data = payload.data || {};

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      // A tab is open and in view: it shows the push itself and refreshes
      const visible = clients.filter((client) => client.visibilityState === "visible");
      if (visible.length > 0) {
        const message = {
          type: "push",
          title: notification.title || data.title || "",
          body: notification.body || data.body || "",
          url: openUrl(data),
        };
        visible.forEach((client) => client.postMessage(message));
        return;
      }
      return self.registration.showNotification(notification.title || data.title || "Dallal Hoolee", {
        body: notification.body || data.body || "",
        icon: notification.icon || "/logo.png",
        image: notification.image,
        tag: data.notification_id || data.id || undefined,
        data: { url: openUrl(data) },
      });
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || OPEN_PATH, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const tab = clients.find((client) => new URL(client.url).origin === self.location.origin);
      // navigate() only works on tabs this worker controls
      if (tab) {
        return tab
          .focus()
          .then(() => tab.navigate(url))
          .catch(() => self.clients.openWindow(url));
      }
      return self.clients.openWindow(url);
    }),
  );
});
