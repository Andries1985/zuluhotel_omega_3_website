# zuluhotel_omega_3_website
The website for Zuluhotel Omega 3

## The Record Book

`records/index.html` shows who got there first, the best ever and who leads right now. It is one plain file without a build step: copy its
`<style>`, `<main id="records">` and `<script>` into the site's own layout, or serve the folder as it is.

The page reads `records.json` from the branch `records-data`. The game server replaces that whole branch every few minutes, so never merge it and
never work in it.
