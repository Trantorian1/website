---
idx: 2
title: "Arena_static"
description: "A formally verified fixed-size arena allocator"
website: "https://crates.io/crates/arena_static"
categories: ["rust", "kani"]
---

An exploration into manual memory management in Rust. Unlike other arena
allocators in the ecosystem, arena_static can reclaim memory as long as it is
freed at the head of the arena, combining the flexibility of general-purpose
allocators with the bulk heap management of arenas. This makes it an excellent
fit for long-lived workflows which are concerned about memory usage.
