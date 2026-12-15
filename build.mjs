import { readFileSync, writeFileSync } from "node:fs";
const get = (f) => readFileSync("dist/" + f, "utf8");
const html = get("index.html")
  .replace(
    /<link[^>]+href="\.\/([^"]+\.css)"[^>]*>/,
    (_, p) => "<style>" + get(p) + "</style>",
  )
  .replace(
    /<script[^>]+src="\.\/([^"]+\.js)"[^>]*><\/script>/,
    (_, p) =>
      '<script type="module">' +
      get(p).replaceAll("</script", "<\\/script") +
      "</script>",
  );
if (/src="\.\/assets|href="\.\/assets/.test(html))
  throw Error("Bundle not self-contained");
writeFileSync("dist/ShortUs.html", html);
