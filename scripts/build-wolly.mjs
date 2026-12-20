import { build } from "esbuild";
import { readFile, writeFile, cp, mkdir } from "node:fs/promises";
const out = "dist/pet-wolly";
await mkdir(out, { recursive: true });
await build({
  entryPoints: ["src/wolly.ts"],
  outfile: out + "/app.js",
  bundle: true,
  minify: true,
  external: ["/wolly/*"],
});
for (const [name, from, to] of [
  ["app.js", "/audio/", "./audio/"],
  ["app.css", "/wolly/", "./wolly/"],
]) {
  const file = out + "/" + name;
  await writeFile(file, (await readFile(file, "utf8")).replaceAll(from, to));
}
await cp("public/wolly", out + "/wolly", { recursive: true });
await mkdir(out + "/audio", { recursive: true });
await cp("public/audio/sheep", out + "/audio/sheep", { recursive: true });
for (const track of ["winter", "joy", "king", "wassail", "hark"]) {
  await cp("public/audio/" + track + ".mp3", out + "/audio/" + track + ".mp3");
}
await writeFile(
  out + "/index.html",
  (await readFile("wolly.html", "utf8"))
    .replace("</head>", '<link rel="stylesheet" href="./app.css"></head>')
    .replace("/src/wolly.ts", "./app.js"),
);

// Pages may cache scripts and HTML for different lengths of time.
const {createHash} = await import('node:crypto')
const index = out+'/index.html'
let html = await readFile(index,'utf8')
for (const name of ['app.js','app.css']) {
  const version = createHash('sha256').update(await readFile(out+'/'+name)).digest('hex').slice(0,12)
  html = html.replace('./'+name,'./'+name+'?v='+version)
}
await writeFile(index,html)
