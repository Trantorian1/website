---
idx: 3
title: "Opencode Sandbox"
description: "A simple QEMU-based sandbox for running your opencode agents"
website: "https://github.com/OpencodeSandbox/opencode-sandbox"
categories: ["rust"]
draft: true
---

A nix-based declarative sandbox I use to run opencode locally without exposing
my host machine. The sandbox can be reconfigured with any runtime packages
necessary to a given project. Inference is performed locally via a personal
[Unsloth] server, so all data remains private.

[Unsloth]: https://unsloth.ai/
