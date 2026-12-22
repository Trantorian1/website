---
title: "Reproducible Dev Shells with Nix Flakes"
description: "Setting up reproducible development shells with Nix flakes."
date: 2026-12-01T09:00:00Z
categories: ["nix"]
---

Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem placerat. In id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus fringilla lacus nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere.

## Pinning The Toolchain

A flake pins every dependency of the development environment, so the compiler, the linter and the formatter are identical on every machine. Ut hendrerit semper vel class aptent taciti sociosqu.

```nix {filename="flake.nix"}
{
  inputs.nixpkgs.url = "github:nixos/nixpkgs?ref=nixos-unstable";

  outputs = { self, nixpkgs }: {
    devShells.x86_64-linux.default = nixpkgs.legacyPackages.x86_64-linux.mkShell {
      packages = [ nixpkgs.legacyPackages.x86_64-linux.hugo ];
    };
  };
}
```

Ad litora torquent per conubia nostra inceptos himenaeos. Pulvinar vivamus fringilla lacus nec metus bibendum egestas, <mark>iactulis massa nisl malesuada</mark> lacinia integer nunc posuere.
