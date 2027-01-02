# davidserret.github.io

My portfolio: **https://davidserret.github.io**

Plain HTML, CSS and JavaScript, served by GitHub Pages without a build step or dependencies.

## The black hole

The background of the home page is a ray-traced black hole that runs on the visitor's GPU with WebGL2 ([`hero.js`](hero.js)). It is a port of the [Gargantua shader](https://www.shadertoy.com/view/lstSRS) from Shadertoy. Each frame goes through five passes, the first four rendered to floating point textures so that bright areas keep their range:

1. The black hole and its disk, blended with the previous frame to reduce noise (temporal anti-aliasing).
2. Smaller copies of the image, in one texture, for the glow.
3. A horizontal blur of those copies.
4. A vertical blur.
5. The final image: the scene plus the glow, with tone mapping.

## Content

| File | What it holds |
|---|---|
| [`projects.js`](projects.js) | All the projects. `featured: true` puts one at the top of the home page |
| [`posts.js`](posts.js) | The writing page |
| [`site.js`](site.js) | Builds the cards and the project pages from those two files |
| [`motion.js`](motion.js) | Animations. Main projects follow the scroll, and the rest moves once when it enters the screen |
| `projects/` | One small page per project, which only says which one to show |
| `shots/` | Screenshots |
| `logos/` | Logos of the companies some projects were made with |

To add a project, copy a block in `projects.js`, save its images in `shots/`, and copy any file of `projects/` with the new slug as its name and as its `data-project`.

To see the site locally, run `python -m http.server` in this folder.
