"use client";

import * as React from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Link2Off,
  Undo2,
  Redo2,
} from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ordexe/ui/components/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@ordexe/ui/components/tooltip";
import { cn } from "@ordexe/ui/lib/utils";
import { isRichTextEmpty, toRichTextHtml } from "@ordexe/shared/lib/rich-text";

interface RichTextEditorProps {
  id?: string;
  /** Stored HTML (or legacy plain text, which is converted on load). */
  value?: string;
  /** Receives sanitized-by-construction HTML, or an empty string when the editor is empty. */
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  /** Minimum height of the editable area. */
  minHeightClassName?: string;
}

export function RichTextEditor({
  id,
  value = "",
  onChange,
  placeholder = "Start writing...",
  className,
  minHeightClassName = "min-h-40",
}: RichTextEditorProps) {
  const editor = useEditor({
    // Required for Next.js: avoid hydration mismatches by rendering on the client only.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        code: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" },
        },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: toRichTextHtml(value),
    editorProps: {
      attributes: {
        id: id ?? "",
        class: cn(
          "tiptap prose prose-sm max-w-none px-4 py-3 outline-none focus:outline-none text-foreground",
          minHeightClassName,
        ),
      },
    },
    onUpdate: ({ editor: instance }) => {
      const html = instance.getHTML();
      onChange(isRichTextEmpty(html) ? "" : html);
    },
  });

  // Keep the editor in sync when the form value is replaced from outside
  // (e.g. `reset()` once the product loads on the edit page).
  React.useEffect(() => {
    if (!editor) return;
    const next = toRichTextHtml(value);
    const current = editor.getHTML();
    const bothEmpty = isRichTextEmpty(next) && isRichTextEmpty(current);
    if (next === current || bothEmpty) return;
    editor.commands.setContent(next, { emitUpdate: false });
  }, [editor, value]);

  return (
    <div
      className={cn(
        "rounded-xl border border-input bg-background shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
        className,
      )}
    >
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Toolbar                                  */
/* -------------------------------------------------------------------------- */

interface EditorToolbarProps {
  editor: Editor | null;
}

function EditorToolbar({ editor }: EditorToolbarProps) {
  const state = useEditorState({
    editor,
    selector: ({ editor: instance }) => ({
      bold: instance?.isActive("bold") ?? false,
      italic: instance?.isActive("italic") ?? false,
      underline: instance?.isActive("underline") ?? false,
      strike: instance?.isActive("strike") ?? false,
      heading2: instance?.isActive("heading", { level: 2 }) ?? false,
      heading3: instance?.isActive("heading", { level: 3 }) ?? false,
      bulletList: instance?.isActive("bulletList") ?? false,
      orderedList: instance?.isActive("orderedList") ?? false,
      blockquote: instance?.isActive("blockquote") ?? false,
      link: instance?.isActive("link") ?? false,
      canUndo: instance?.can().undo() ?? false,
      canRedo: instance?.can().redo() ?? false,
    }),
  });

  if (!editor || !state) {
    return <div className="h-11 border-b border-border/60" />;
  }

  const chain = () => editor.chain().focus();

  return (
    <TooltipProvider delayDuration={300}>
      <div
        role="toolbar"
        aria-label="Text formatting"
        className="flex flex-wrap items-center gap-0.5 border-b border-border/60 px-2 py-1.5"
      >
        <ToolbarButton
          label="Bold"
          icon={Bold}
          isActive={state.bold}
          onClick={() => chain().toggleBold().run()}
        />
        <ToolbarButton
          label="Italic"
          icon={Italic}
          isActive={state.italic}
          onClick={() => chain().toggleItalic().run()}
        />
        <ToolbarButton
          label="Underline"
          icon={Underline}
          isActive={state.underline}
          onClick={() => chain().toggleUnderline().run()}
        />
        <ToolbarButton
          label="Strikethrough"
          icon={Strikethrough}
          isActive={state.strike}
          onClick={() => chain().toggleStrike().run()}
        />

        <ToolbarSeparator />

        <ToolbarButton
          label="Heading"
          icon={Heading2}
          isActive={state.heading2}
          onClick={() => chain().toggleHeading({ level: 2 }).run()}
        />
        <ToolbarButton
          label="Subheading"
          icon={Heading3}
          isActive={state.heading3}
          onClick={() => chain().toggleHeading({ level: 3 }).run()}
        />

        <ToolbarSeparator />

        <ToolbarButton
          label="Bullet list"
          icon={List}
          isActive={state.bulletList}
          onClick={() => chain().toggleBulletList().run()}
        />
        <ToolbarButton
          label="Numbered list"
          icon={ListOrdered}
          isActive={state.orderedList}
          onClick={() => chain().toggleOrderedList().run()}
        />
        <ToolbarButton
          label="Quote"
          icon={Quote}
          isActive={state.blockquote}
          onClick={() => chain().toggleBlockquote().run()}
        />

        <ToolbarSeparator />

        <LinkButton editor={editor} isActive={state.link} />

        <div className="ml-auto flex items-center gap-0.5">
          <ToolbarButton
            label="Undo"
            icon={Undo2}
            disabled={!state.canUndo}
            onClick={() => chain().undo().run()}
          />
          <ToolbarButton
            label="Redo"
            icon={Redo2}
            disabled={!state.canRedo}
            onClick={() => chain().redo().run()}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}

interface ToolbarButtonProps {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
}

function ToolbarButton({
  label,
  icon: Icon,
  onClick,
  isActive = false,
  disabled = false,
}: ToolbarButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          aria-pressed={isActive}
          disabled={disabled}
          // Prevent the editor from losing selection when the button is pressed.
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
          className={cn(
            "rounded-md text-muted-foreground hover:text-foreground",
            isActive && "bg-muted text-foreground",
          )}
        >
          <Icon className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function ToolbarSeparator() {
  return <div aria-hidden className="mx-1 h-5 w-px bg-border/70" />;
}

/* -------------------------------------------------------------------------- */
/*                                    Link                                    */
/* -------------------------------------------------------------------------- */

interface LinkButtonProps {
  editor: Editor;
  isActive: boolean;
}

function LinkButton({ editor, isActive }: LinkButtonProps) {
  const [open, setOpen] = React.useState(false);
  const [url, setUrl] = React.useState("");

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setUrl((editor.getAttributes("link").href as string | undefined) ?? "");
    }
    setOpen(nextOpen);
  };

  const applyLink = () => {
    const href = url.trim();
    const chain = editor.chain().focus().extendMarkRange("link");

    if (!href) {
      chain.unsetLink().run();
    } else {
      chain.setLink({ href }).run();
    }
    setOpen(false);
  };

  const removeLink = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Link"
              aria-pressed={isActive}
              onMouseDown={(event) => event.preventDefault()}
              className={cn(
                "rounded-md text-muted-foreground hover:text-foreground",
                isActive && "bg-muted text-foreground",
              )}
            >
              <Link2 className="size-4" />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">
          Link
        </TooltipContent>
      </Tooltip>

      <PopoverContent align="start" className="w-80 p-3">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            applyLink();
          }}
          className="space-y-2"
        >
          <label
            htmlFor="rich-text-link-url"
            className="text-xs font-medium text-foreground"
          >
            Link URL
          </label>
          <div className="flex items-center gap-2">
            <Input
              id="rich-text-link-url"
              type="url"
              inputMode="url"
              autoFocus
              placeholder="https://example.com"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              className="h-9 text-sm"
            />
            <Button type="submit" size="sm">
              Apply
            </Button>
            {isActive && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Remove link"
                onClick={removeLink}
              >
                <Link2Off className="size-4" />
              </Button>
            )}
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
