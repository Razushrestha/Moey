import Image from "next/image";
import { getOfficialPage, type OfficialBlock } from "@/lib/content/wordpress";
import assets from "@/lib/content/wordpress-assets.json";

type Inline = { text: string; href?: string };
const unavailableDocuments = new Set(assets.unavailable.filter(({ type }) => type === "pdf").map(({ url }) => url));

function InlineContent({ runs }: { runs: Inline[] }) {
  return runs.map(({ text, href }, index) => {
    if (href && unavailableDocuments.has(href)) {
      return <span key={index}>{text} <span className="text-sm text-ink-500">(unavailable from the source)</span></span>;
    }
    const safeHref = href && /^(?:\/(?!\/)|https:\/\/|mailto:|tel:)/i.test(href);
    return safeHref ? (
      <a key={index} href={href} className="font-medium text-forest-700 underline underline-offset-4">
        {text}
      </a>
    ) : text;
  });
}

export function OfficialContent({
  blocks,
  omitImage,
}: {
  blocks: OfficialBlock[];
  omitImage?: string;
}) {
  return (
    <div className="space-y-4 leading-relaxed wrap-anywhere text-ink-700">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return <p key={index} className="whitespace-pre-line"><InlineContent runs={block.content} /></p>;
          case "heading":
            return <h3 key={index} className="pt-2 font-serif text-xl text-forest-900"><InlineContent runs={block.content} /></h3>;
          case "quote":
            return <blockquote key={index} className="border-l-2 border-forest-200 pl-4 whitespace-pre-line"><InlineContent runs={block.content} /></blockquote>;
          case "list": {
            const List = block.ordered ? "ol" : "ul";
            return (
              <List key={index} className={`space-y-1 pl-6 ${block.ordered ? "list-decimal" : "list-disc"}`}>
                {block.items.map((item, row) => <li key={row}><InlineContent runs={item} /></li>)}
              </List>
            );
          }
          case "table":
            return (
              <div key={index} className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="border border-sand-200 p-3 align-top"><InlineContent runs={cell} /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "image":
            if (block.src === omitImage && !block.caption) return null;
            return (
              <figure key={index}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-sand-50">
                  <Image src={block.src} fill alt={block.alt} sizes="(min-width: 48rem) 44rem, 100vw" className="object-contain" />
                </div>
                {block.caption && <figcaption className="mt-2 text-center text-sm text-ink-500">{block.caption}</figcaption>}
              </figure>
            );
        }
      })}
    </div>
  );
}

/** Present longer reference material without displacing the redesigned page. */
export function OfficialSections({
  id,
  title,
  pages,
  omitImage,
}: {
  id: string;
  title: string;
  pages: string[];
  omitImage?: string;
}) {
  const sections = pages.flatMap((path) => {
    const page = getOfficialPage(path);
    return page?.blocks.length ? [page] : [];
  });
  if (!sections.length) return null;
  return (
    <section aria-labelledby={id} className="bg-white px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <h2 id={id} className="text-center font-serif text-3xl text-forest-900">{title}</h2>
        <div className="mt-5 divide-y divide-sand-200 border-y border-sand-200">
          {sections.map((page) => (
            <details key={page.path} className="group">
              <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-3 font-semibold text-forest-900">
                {page.title}
                <span aria-hidden="true" className="group-open:hidden">+</span>
                <span aria-hidden="true" className="hidden group-open:inline">−</span>
              </summary>
              <div className="pb-5">
                <OfficialContent blocks={page.blocks} omitImage={omitImage} />
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
