module.exports = {
  ci: {
    collect: {
      // lhci spins up its own server on this dir
      staticDistDir: "./public",
      // audit every discovered page: the default cap of five silently
      // skips most of the site, and 0 removes the limit so new pages are
      // covered without having to be listed explicitly
      maxAutodiscoverUrls: 0,
    },
    assert: {
      preset: "lighthouse:recommended",

      // Causes all assertions to warn assertions to fail instead
      assertions: {
        "bootup-time": ["error", {}],
        "cache-insight": ["error", { maxLength: 0 }],
        "cumulative-layout-shift": ["error", {}],
        "document-latency-insight": ["error", {}],
        "duplicated-javascript-insight": ["error", { maxLength: 0 }],
        "first-contentful-paint": ["error", {}],
        "font-display-insight": ["error", {}],
        "image-delivery-insight": ["error", { maxLength: 0 }],
        "is-on-https": ["error", {}],
        "largest-contentful-paint": ["error", {}],
        "lcp-discovery-insight": ["error", {}],
        "legacy-javascript-insight": ["error", { maxLength: 0 }],
        "mainthread-work-breakdown": ["error", {}],
        "max-potential-fid": ["error", {}],
        "render-blocking-insight": ["error", { maxLength: 0 }],
        "server-response-time": ["error", {}],
        "speed-index": ["error", {}],
        "interactive": ["error", {}],
      },
    },
    upload: { target: "temporary-public-storage" },
  },
};
