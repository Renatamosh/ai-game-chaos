// Stands in for the real js-yaml, which often has security advisories.
// Only TanStack Start's sitemap writer (through xmlbuilder2) asks for it, to read YAML files.
// This site never does that and writes its own sitemap, so the real package is not installed.
exports.load = () => {
  throw new Error("js-yaml is not installed: see stubs/js-yaml/index.js");
};
