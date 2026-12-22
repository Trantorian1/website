---
title: "Owning Without Borrowing in Rust"
description: "Ownership patterns in Rust that sidestep borrowing altogether."
date: 2026-11-12T09:00:00Z
categories: ["rust"]
---

Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex
sapien vitae pellentesque sem placerat. In id cursus mi pretium tellus duis
convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus fringilla
lacus nec metus bibendum egestas. [Rust blog].

## The Borrow Checker As A Teacher

The borrow checker is not a gate, it is a teacher. Iaculis massa nisl malesuada
lacinia integer nunc posuere. Ut hendrerit semper vel class aptent taciti
sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.

```rust {filename="ownership.rs"}
fn main() {
    let slogan = String::from("no garbage collector");
    let shout = slogan.to_uppercase();
    println!("{slogan} -> {shout}");
}
```

Pulvinar vivamus fringilla lacus nec metus bibendum egestas.

[Rust blog]: https://blog.rust-lang.org/
