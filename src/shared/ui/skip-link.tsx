type SkipLinkProps = {
  /** Unique across pages: Next keeps the previous one in the document. */
  mainId: string;
};

export function SkipLink({ mainId }: SkipLinkProps) {
  return (
    <a
      href={`#${mainId}`}
      className="sr-only rounded-lg bg-primary font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:px-4 focus:py-3"
    >
      До вмісту
    </a>
  );
}
