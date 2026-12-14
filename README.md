# The Amazing Decision Maker

A browser tool that helps you make a decision by organizing what you already know.
It walks you through five steps:

1. **The Decision**: what are you trying to decide?
2. **The Choices**: what options do you have?
3. **The Factors**: what considerations influence the choice?
4. **Rate the Factors**: how important is each factor?
5. **Rate the Choices**: how well does each choice satisfy each factor, one factor at a time?

It then weighs each choice's ratings by the importance of each factor and shows which choice
comes out ahead. You can return to any step and adjust.

**Try it:** [modes.io/the-amazing-decision-maker](https://modes.io/the-amazing-decision-maker/)
or [wmodes.github.io/decision-maker](https://wmodes.github.io/decision-maker/).

## How it is built

A single static page: `index.html` with `js/decision-maker.js`, `css/dm.css`, and HTML
templates in `templates/`. It uses jQuery, Bootstrap 4, Material Design for Bootstrap and
Font Awesome from public CDNs, plus local copies of `jquery.validate.js` and `mdb.min.css` in
`library/`. There is no build step: open `index.html` or serve the folder.

When loaded directly on modes.io (not inside a frame), the page sends visitors to its
portfolio post, which shows it in a frame.

## Where it is published

This repo is a piece on the [modes.io interactive shelf](https://github.com/wmodes/interactive),
served at `https://modes.io/interactive/decision/`. The shelf pins a release tag of this repo;
to publish a change, tag a new release here and move the shelf to it.

## Experiments

`experiments/python-version/` holds a 2017 console prototype of the same tool in Python.
Nothing depends on it.

## License

[MIT](LICENSE). The bundled libraries in `library/` keep their own licenses.
