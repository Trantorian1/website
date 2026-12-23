---
idx: 1
title: "Http"
description: "A statically allocated implementation of the HTTP/1.1 spec"
website: "https://github.com/Trantorian1/http"
categories: ["rust", "alloc"]
---

_Currently in the works_. The goal of this project is to explore static
allocation in programs and see how it can improve determinism and reduce
cross-thread contention. Runtime OOMs are impossible in this context: all memory
is allocated upfront and is local to a single thread. This allows servers to
scale gracefully across multiple cores by simply spawning in new instances
instead of relying on shared resource locking.
