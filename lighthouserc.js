module.exports = {
  ci: {
    collect: {
      staticDistDir: "./public",   // lhci spins up its own server on this dir
    },
    assert: {
      preset: "lighthouse:recommended",
      /* lhci only exits non-zero on error-level failures, so promote every
         warn-level assertion of the recommended preset (as of @lhci/cli
         0.18.0) to error to fail the build on any warning. The parameters
         mirror the preset so thresholds are unchanged. */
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
