---
idx: 1
title: "Http"
description: "A statically allocated implementation of the HTTP/1.1 spec"
website: "https://github.com/Trantorian1/http"
categories: ["rust"]
---

_Currently in the works_. The goal of this project is to explore static
allocation in programs and see how it can improve determinism and reduce
cross-thread contention. Runtime OOM are impossible in this context: a
fixed amount of memory is reserved at startup, after which requests can only
fail but not lead to resource exhaustion. All memory is local to a single thread
and non-contentious: this allows the server to scale gracefully across multiple
cores by simply spawning new instances instead of relying on shared resource
locking.
