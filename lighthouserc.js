module.exports = {
  ci: {
    collect: {
      staticDistDir: "./public",   // lhci spins up its own server on this dir
    },
    assert: {
      preset: "lighthouse:recommended",
    },
    upload: { target: "temporary-public-storage" },
  },
};
