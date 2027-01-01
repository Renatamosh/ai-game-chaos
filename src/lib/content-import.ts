// Turns uploaded files and formatted text pasted from Word or Google Docs into
// the markdown the CMS stores. The converters are only downloaded when used.

export const IMPORT_ACCEPT = ".docx,.md,.markdown,.txt,.html,.htm";

export interface ImportedText {
  /** The document's own title (its first H1), if it had one. */
  title: string;
  body: string;
}

/** Tidies HTML copied from Word, Google Docs or a web page. */
export function cleanHtml(html: string): Document {
  const doc = new DOMParser().parseFromString(html, "text/html");
  // Google Docs wraps everything in <b style="font-weight:normal">, and marks bold with styles instead of tags.
  doc.querySelectorAll<HTMLElement>("b, strong").forEach((el) => {
    if (/^(normal|[1-4]00)$/.test(el.style.fontWeight)) el.replaceWith(...el.childNodes);
  });
  doc.querySelectorAll<HTMLElement>("span").forEach((el) => {
    const bold =
      /^(bold|[6-9]00)$/.test(el.style.fontWeight) && !el.closest("h1,h2,h3,h4,h5,h6,b,strong");
    if (!bold || !el.textContent?.trim()) return;
    const strong = doc.createElement("strong");
    strong.append(...el.childNodes);
    el.replaceWith(strong);
  });
  // Pictures inside documents arrive as huge data: addresses; those belong in the media library.
  doc.querySelectorAll("img").forEach((img) => {
    if (!/^https?:\/\//.test(img.getAttribute("src") ?? "")) img.remove();
  });
  return doc;
}

/** Loads the converter once; what it returns can then be called on every keystroke. */
export async function markdownWriter(): Promise<(source: string | Document) => string> {
  const [{ default: Turndown }, { gfm }] = await Promise.all([
    import("turndown"),
    import("turndown-plugin-gfm"),
  ]);
  const service = new Turndown({
    headingStyle: "atx",
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
    emDelimiter: "_",
  });
  service.use(gfm);
  service.remove(["script", "style", "title", "noscript"]);
  service.addRule("highlight", {
    filter: "mark",
    replacement: (text) => (text.trim() ? `==${text.trim()}==` : text),
  });
  const escape = service.escape.bind(service);
  service.escape = (text) =>
    escape(text)
      .replace(/(?<!\\)==/g, "\\=\\=")
      .replace(/\|/g, "\\|");
  return (source) => {
    const doc =
      typeof source === "string" ? new DOMParser().parseFromString(source, "text/html") : source;
    // Editors and Word put paragraphs inside list items and cells, which markdown can't hold.
    doc.querySelectorAll("li").forEach((li) => {
      const paragraphs = [...li.children].filter((el) => el.nodeName === "P");
      if (paragraphs.length === 1) paragraphs[0].replaceWith(...paragraphs[0].childNodes);
    });
    doc.querySelectorAll("td, th").forEach((cell) => {
      cell.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
      cell.querySelectorAll("p").forEach((p) => p.replaceWith(...p.childNodes, " "));
    });
    return service
      .turndown(doc.body)
      .replace(/\u00a0/g, " ")
      .replace(/^(\s*)([-*]|\d+\.) {2,}/gm, "$1$2 ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };
}

async function htmlToMarkdown(html: string): Promise<string> {
  return (await markdownWriter())(cleanHtml(html));
}

/** Lift a leading "# Title" out of the text, because the page shows its title separately. */
export function splitTitle(markdown: string): ImportedText {
  const match = markdown.match(/^\s*#\s+(.+?)\s*#*\s*(?:\n|$)/);
  if (!match) return { title: "", body: markdown.trim() };
  return {
    title: match[1].replace(/[*_`]/g, "").trim(),
    body: markdown.slice(match[0].length).trim(),
  };
}

export async function importFile(file: File): Promise<ImportedText> {
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  if (ext === "docx") {
    const { default: mammoth } = await import("mammoth/mammoth.browser.js");
    const { value } = await mammoth.convertToHtml(
      { arrayBuffer: await file.arrayBuffer() },
      { styleMap: ["p[style-name='Title'] => h1:fresh", "p[style-name='Subtitle'] => p:fresh"] },
    );
    return splitTitle(await htmlToMarkdown(value));
  }
  if (ext === "html" || ext === "htm") return splitTitle(await htmlToMarkdown(await file.text()));
  if (["md", "markdown", "txt"].includes(ext))
    return splitTitle(
      (await file.text())
        .replace(/^\uFEFF/, "")
        .replace(/\r\n?/g, "\n")
        .replace(/^---\n[\s\S]*?\n---\n/, ""),
    );
  throw new Error("Use a Word (.docx), Markdown, text or HTML file.");
}
