import { createElement, type ReactNode } from "react";
import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";

const elements = new Set([
  "p", "strong", "b", "em", "i", "s", "u", "mark", "blockquote",
  "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "pre", "code",
  "table", "thead", "tbody", "tr", "th", "td", "sub", "sup",
]);

// The original editor stored HTML. Rebuild only reading elements and safe
// links, leaving script, style and arbitrary element attributes behind.
function renderNode(node: DefaultTreeAdapterTypes.ChildNode, key: number): ReactNode {
  if (node.nodeName === "#text" && "value" in node) return node.value;
  if (!("tagName" in node)) return null;
  const tag = node.tagName === "h1" ? "h2" : node.tagName;
  if (tag === "br" || tag === "hr") return createElement(tag, { key });
  if (["script", "style", "iframe", "object", "svg", "template"].includes(tag)) return null;

  const children = node.childNodes.map(renderNode);
  if (tag === "a") {
    const href = node.attrs.find(attr => attr.name === "href")?.value;
    if (href && /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href)) {
      return <a key={key} href={href}>{children}</a>;
    }
  }
  return elements.has(tag) ? createElement(tag, { key }, children) : children;
}

export function ArticleBody({ html }: { html: string }) {
  return (
    <div className="prose min-w-0 [overflow-wrap:anywhere] [&_p]:text-base [&_p]:leading-8 [&_li]:text-base [&_li]:leading-7 [&_pre]:overflow-x-auto">
      {parseFragment(html).childNodes.map(renderNode)}
    </div>
  );
}
