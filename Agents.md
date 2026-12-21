# Context

The Figma design file
<https://www.figma.com/design/zVIdFhiCz7MZgMTEF5o3d7/Trantorian-s-Abode?node-id=0-1&p=f&t=eUjHpSJfbkDdy1Z5-0>
which you have access to contains the reference design for this website. It is
separated into two main pages.

## site-layout

This is where the various pages of the website are defined. This includes both
light and dark variants, as well as variants for small (phone) and large
(desktop) screens. Light variant screens are prefixed by `light-page*`. Dark
variant screens are prefixed by `dark-page*`. Small screen variants are prefixed
by `*-page-phone*`. Large screen variants are prefixed by `*-page-large*`. Small
screen variants are prefixed by `*-page-phone`.

## components

This is where the various reusable components which are used throughout the
screen in the `site-layout` page are defined. This includes both light and dark
variants, as well as small and large screen variants for components which are
shared between different screen sizes.

## Content

The current site is split into three main sections:

### Articles

Articles are written under `contents/articles/*.md`. Article previews are
displayed under the `*page-posts` page using the `article-preview` component.
Clicking an article preview in the `*page-posts` page navigates the user to the
full article contents. Full article contents are displayed under the
`*page-article` page. The `*page-article` page is intentionally quite minimal:
it only contains the article contents, as well as small sticky `article-banner`
on top in large screen layouts only. This `article-banner` allows users to
navigate back to the `*page-posts` page and toggle between light and dark mode
by clicking its "half-moon" icon in light mode, and its "sun-light" icon in dark
mode.

### Projects

Projects are written under `contents/projects/*.md`. Projects are displayed
under the `*page-projects` page using the `project` component. Unlike articles,
clicking a project does not lead to another page on this website. Instead, users
can click the "open-new-window" icon of the `project` component to navigate to
the `website` url specified in that project's markdown file frontmatter.

### About

The about page is written under `contents/about.md`. It contains a brief
overview of the site owner.

In addition to these main pages, the top `banner` component also contains a
`categories` button, which list articles and projects by their category
taxonomy, also specified in an article or a project's frontmatter. The `contact`
button is a simple mailto link to the `mail` param which can be found in
`hugo.toml`.

## Environment

You are running inside of a NixOs virtual machine. Feel free to install any
extra packages you might need from nixpkgs. Avoid searching the nix store for a
specific package, as that is a slow operation. Instead, try and guess the name
of the package you are trying to install. Only resort to manually searching the
nix store if you cannot guess the name of the package you are trying to install.
You must not spawn any other Opencode instance from within your environment.
