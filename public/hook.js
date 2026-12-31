(function () {
  const originalFetch = window.fetch;
  let intrapyToken = null;

  // The stored cursus id is only valid for the page load that fetched it;
  // clearing it on load prevents a previous selection from outliving a reload.
  try {
    sessionStorage.removeItem("ft_active_cursus_id");
  } catch (e) {}

  var getUrl = function (arg) {
    return arg instanceof Request ? arg.url : String(arg);
  };

  var getAuthHeader = function (args) {
    if (args[1]) {
      var h = args[1].headers;
      if (h) {
        if (typeof h.get === "function") {
          var v = h.get("authorization");
          if (v) return v;
        } else {
          if (h.Authorization) return h.Authorization;
          if (h.authorization) return h.authorization;
        }
      }
    }
    if (args[0] instanceof Request) {
      var v = args[0].headers.get("authorization");
      if (v) return v;
    }
    return null;
  };

  // Keep the last logtime payload so that the extension can ask for it if
  // its listener was attached after the page already fetched the stats.
  var lastLogtimeStats = null;
  var dispatchLogtime = function (stats) {
    lastLogtimeStats = stats;
    document.dispatchEvent(
      new CustomEvent("42_LOGTIME_DATA", { detail: stats }),
    );
  };
  document.addEventListener("42_LOGTIME_REQUEST", function () {
    if (lastLogtimeStats) dispatchLogtime(lastLogtimeStats);
  });

  // Keep the last groups payload so the extension can ask for it when its
  // listener was attached after the page already fetched the profile.
  var lastGroups = null;
  var dispatchGroups = function (payload) {
    lastGroups = payload;
    document.dispatchEvent(
      new CustomEvent("42_GROUPS_DATA", { detail: payload }),
    );
  };
  document.addEventListener("42_GROUPS_REQUEST", function () {
    if (lastGroups) dispatchGroups(lastGroups);
  });

  // Keep the last event list payload (id + name) so the extension can resolve
  // the event opened in the calendar dialog, whose markup carries no id.
  var lastEvents = null;
  var dispatchEvents = function (events) {
    lastEvents = events;
    document.dispatchEvent(
      new CustomEvent("42_EVENTS_DATA", { detail: events }),
    );
  };
  document.addEventListener("42_EVENTS_REQUEST", function () {
    if (lastEvents) dispatchEvents(lastEvents);
  });

  // Keep the Holy Graph project payload so the projects feature can read it
  // even when its chunk loads after the page already fetched the data.
  var graphPayloads = {};
  var graphKeyFromUrl = function (url) {
    try {
      var u = new URL(url, location.href);
      return (
        (u.searchParams.get("cursus_id") || "") +
        ":" +
        (u.searchParams.get("campus_id") || "")
      );
    } catch (e) {
      return "";
    }
  };
  var dispatchGraphData = function (url, data) {
    try {
      var key = graphKeyFromUrl(url);
      graphPayloads[key] = data;
      document.dispatchEvent(
        new CustomEvent("42_GRAPH_PROJECT_DATA", {
          detail: JSON.stringify({ key: key, data: data }),
        }),
      );
    } catch (e) {}
  };
  document.addEventListener("42_GRAPH_PROJECT_DATA_REQUEST", function () {
    for (var key in graphPayloads) {
      if (!Object.prototype.hasOwnProperty.call(graphPayloads, key)) continue;
      try {
        document.dispatchEvent(
          new CustomEvent("42_GRAPH_PROJECT_DATA", {
            detail: JSON.stringify({ key: key, data: graphPayloads[key] }),
          }),
        );
      } catch (e) {}
    }
  });

  var dispatchToken = function (token) {
    document.dispatchEvent(
      new CustomEvent("42_INTRAPY_TOKEN", { detail: token }),
    );
  };

  try {
    var stored = sessionStorage.getItem("ft_intrapy_token");
    if (stored) {
      intrapyToken = stored;
      dispatchToken(stored);
    }
  } catch (e) {}

  window.fetch = async function () {
    var args = arguments;
    var response = await originalFetch.apply(window, args);
    var url = getUrl(args[0]);

    if (
      url.indexOf("intrapy.intra.42.fr") === -1 &&
      url.indexOf("/projects/") !== -1 &&
      url.indexOf("cursus_id=") !== -1
    ) {
      var match = url.match(/cursus_id=(\d+)/);
      if (match) {
        var cursusId = match[1];
        try {
          sessionStorage.setItem("ft_active_cursus_id", cursusId);
        } catch (e) {}
        document.dispatchEvent(
          new CustomEvent("42_CURSUS_ID", { detail: cursusId }),
        );
      }
    }

    if (url.indexOf("/locations_stats") !== -1 && response.ok) {
      response
        .clone()
        .json()
        .then(function (json) {
          var stats =
            json && json.locations_stats
              ? json.locations_stats
              : json && json.data && json.data.locations_stats
                ? json.data.locations_stats
                : json && typeof json === "object" && !Array.isArray(json)
                  ? json
                  : null;
          if (stats) {
            dispatchLogtime(stats);
          }
        })
        .catch(function () {});
    }

    if (url.indexOf("/project_data.json") !== -1 && response.ok) {
      response
        .clone()
        .json()
        .then(function (data) {
          dispatchGraphData(url, data);
        })
        .catch(function () {});
    }

    if (url.indexOf("/users/") !== -1 && url.indexOf("/campus") !== -1) {
      response
        .clone()
        .json()
        .then(function (data) {
          var primary = Array.isArray(data)
            ? data.find(function (c) {
                return c.is_primary;
              }) || data[0]
            : null;
          if (primary && primary.id) {
            document.dispatchEvent(
              new CustomEvent("42_CAMPUS_DETECTED", {
                detail: String(primary.id),
              }),
            );
          }
        })
        .catch(function () {});
    }

    if (url.indexOf("intra.42.fr") !== -1) {
      var auth = getAuthHeader(args);
      if (auth && auth !== intrapyToken) {
        intrapyToken = auth;
        try {
          sessionStorage.setItem("ft_intrapy_token", auth);
        } catch (e) {}
        dispatchToken(auth);
      }
    }

    // intrapy/profile-v3's API carries the user's groups with their 42 colours
    // (the public API v2 does not), so capture them for the PWA.
    if (
      url.indexOf("intra.42.fr") !== -1 &&
      url.indexOf("/api/") !== -1 &&
      response.ok
    ) {
      response
        .clone()
        .json()
        .then(function (data) {
          // Events: anything shaped like { id, name, begin_at } (Intra uses
          // begin_at, v3 camelCase endpoints use beginAt).
          var collectEvents = function (node, depth, out) {
            if (
              !node ||
              typeof node !== "object" ||
              depth > 5 ||
              out.length >= 500
            )
              return;
            if (Array.isArray(node)) {
              for (var i = 0; i < node.length; i++) {
                collectEvents(node[i], depth + 1, out);
              }
              return;
            }
            var hasStart =
              node.begin_at ||
              node.beginAt ||
              node.start_at ||
              node.startAt ||
              node.start;
            if (node.id != null && typeof node.name === "string" && hasStart) {
              out.push({
                id: Number(node.id),
                name: node.name,
                kind: typeof node.kind === "string" ? node.kind : "",
              });
              return;
            }
            for (var key in node) collectEvents(node[key], depth + 1, out);
          };
          var events = [];
          collectEvents(data, 0, events);
          if (events.length) dispatchEvents(events);

          var findGroups = function (node, depth) {
            if (!node || typeof node !== "object" || depth > 4) return null;
            if (Array.isArray(node.groups)) return node.groups;
            for (var key in node) {
              var found = findGroups(node[key], depth + 1);
              if (found) return found;
            }
            return null;
          };
          var groups = findGroups(data, 0);
          if (!groups) return;
          var colored = groups
            .filter(function (g) {
              return (
                g &&
                typeof g.name === "string" &&
                typeof g.color === "string" &&
                /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(g.color.trim())
              );
            })
            .map(function (g) {
              return { name: g.name.trim(), color: g.color.trim() };
            });
          var login =
            (data && typeof data.login === "string" && data.login) ||
            (data.user &&
              typeof data.user.login === "string" &&
              data.user.login) ||
            null;
          if (!colored.length) return;
          dispatchGroups({ login: login, groups: colored });
        })
        .catch(function () {});
    }

    return response;
  };

  // The Holy Graph may load project_data.json over XHR instead of fetch.
  try {
    var originalXhrOpen = XMLHttpRequest.prototype.open;
    var originalXhrSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, url) {
      this.__ftUrl = String(url);
      return originalXhrOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function () {
      var xhr = this;
      if (xhr.__ftUrl && xhr.__ftUrl.indexOf("/project_data.json") !== -1) {
        xhr.addEventListener("load", function () {
          try {
            var data =
              xhr.responseType === "json"
                ? xhr.response
                : JSON.parse(xhr.responseText);
            if (data) dispatchGraphData(xhr.__ftUrl, data);
          } catch (e) {}
        });
      }
      return originalXhrSend.apply(this, arguments);
    };
  } catch (e) {}

  setTimeout(function () {
    if (intrapyToken) return;
    var kc = window.keycloak || window._keycloak;
    if (kc && kc.token) {
      var t = "Bearer " + kc.token;
      intrapyToken = t;
      try {
        sessionStorage.setItem("ft_intrapy_token", t);
      } catch (e) {}
      dispatchToken(t);
    }
  }, 2000);
})();
