---
idx: 2
title: "Arena_static"
description: "A formally verified fixed-size arena allocator"
website: "https://crates.io/crates/arena_static"
categories: ["rust", "kani", "alloc"]
---

"The disadvantage of bump allocation is that there is no general way to
deallocate individual objects or reclaim the memory region for a
no-longer-in-use object." <sup>[1]</sup>
<br/><br/>
`arena_static` is a custom arena allocator which implements in-place growth and
_can_ reclaim memory on deallocation. This makes it an excellent fit for
long-lived workflows which are concerned with memory usage.

[1]: https://crates.io/crates/bumpalo
