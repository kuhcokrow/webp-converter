import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type ParagraphChild,
} from "docx";
import { marked, type MarkedToken, type Token, type Tokens } from "marked";

interface RunFormat {
  bold?: boolean;
  italics?: boolean;
  strike?: boolean;
  style?: string;
}

interface BlockContext {
  quote?: boolean;
}

const MONO_FONT = "Consolas";
const ORDERED_REF = "ordered-list";

const HEADINGS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
];

function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function inline(tokens: Token[] | undefined, fmt: RunFormat = {}): ParagraphChild[] {
  if (!tokens) return [];

  return (tokens as MarkedToken[]).flatMap((token): ParagraphChild[] => {
    switch (token.type) {
      case "strong":
        return inline(token.tokens, { ...fmt, bold: true });
      case "em":
        return inline(token.tokens, { ...fmt, italics: true });
      case "del":
        return inline(token.tokens, { ...fmt, strike: true });
      case "codespan":
        return [new TextRun({ ...fmt, text: decodeEntities(token.text), font: MONO_FONT })];
      case "link":
        return [
          new ExternalHyperlink({
            link: token.href,
            children: inline(token.tokens, { ...fmt, style: "Hyperlink" }),
          }),
        ];
      case "br":
        return [new TextRun({ text: "", break: 1 })];
      case "text":
        return token.tokens
          ? inline(token.tokens, fmt)
          : [new TextRun({ ...fmt, text: decodeEntities(token.text) })];
      case "image":
        return [new TextRun({ ...fmt, text: token.text, italics: true })];
      case "escape":
      case "html":
        return [new TextRun({ ...fmt, text: decodeEntities(token.text) })];
      default:
        return [];
    }
  });
}

function quoteStyle(ctx: BlockContext) {
  if (!ctx.quote) return {};
  return {
    indent: { left: 720 },
    border: { left: { style: BorderStyle.SINGLE, size: 12, color: "BFBFBF", space: 12 } },
  };
}

let orderedInstance = 0;

function list(token: Tokens.List, level: number, ctx: BlockContext): (Paragraph | Table)[] {
  const instance = ++orderedInstance;

  return token.items.flatMap((item) =>
    (item.tokens as MarkedToken[]).flatMap((child) => {
      if (child.type === "list") return list(child, level + 1, ctx);
      if (child.type === "text" || child.type === "paragraph") {
        const prefix = item.task ? [new TextRun({ text: item.checked ? "☑ " : "☐ " })] : [];
        return [
          new Paragraph({
            ...quoteStyle(ctx),
            children: [...prefix, ...inline(child.tokens ?? [child])],
            ...(token.ordered
              ? { numbering: { reference: ORDERED_REF, level, instance } }
              : { bullet: { level } }),
          }),
        ];
      }
      return blocks([child], ctx);
    })
  );
}

function table(token: Tokens.Table): Table {
  const row = (cells: Tokens.TableCell[], header: boolean) =>
    new TableRow({
      tableHeader: header,
      children: cells.map(
        (cell) =>
          new TableCell({
            children: [new Paragraph({ children: inline(cell.tokens, { bold: header }) })],
          })
      ),
    });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [row(token.header, true), ...token.rows.map((cells) => row(cells, false))],
  });
}

function blocks(tokens: Token[], ctx: BlockContext = {}): (Paragraph | Table)[] {
  return (tokens as MarkedToken[]).flatMap((token): (Paragraph | Table)[] => {
    switch (token.type) {
      case "heading":
        return [
          new Paragraph({
            heading: HEADINGS[token.depth - 1],
            children: inline(token.tokens),
          }),
        ];
      case "paragraph":
        return [new Paragraph({ ...quoteStyle(ctx), children: inline(token.tokens) })];
      case "text":
        return [new Paragraph({ ...quoteStyle(ctx), children: inline(token.tokens ?? [token]) })];
      case "list":
        return list(token, 0, ctx);
      case "code":
        return [
          new Paragraph({
            shading: { type: ShadingType.CLEAR, fill: "F3F4F6", color: "auto" },
            children: token.text.split("\n").map(
              (line, i) => new TextRun({ text: line, font: MONO_FONT, break: i > 0 ? 1 : 0 })
            ),
          }),
        ];
      case "blockquote":
        return blocks(token.tokens, { ...ctx, quote: true });
      case "table":
        return [table(token)];
      case "hr":
        return [
          new Paragraph({
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "BFBFBF", space: 1 } },
          }),
        ];
      case "html":
        return [new Paragraph({ children: [new TextRun(token.text)] })];
      default:
        return [];
    }
  });
}

export async function markdownToDocx(markdown: string): Promise<Buffer> {
  orderedInstance = 0;

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: ORDERED_REF,
          levels: Array.from({ length: 9 }, (_, level) => ({
            level,
            format: LevelFormat.DECIMAL,
            text: `%${level + 1}.`,
            alignment: AlignmentType.START,
            style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } },
          })),
        },
      ],
    },
    sections: [{ children: blocks(marked.lexer(markdown)) }],
  });

  return Packer.toBuffer(doc);
}
