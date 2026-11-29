import { Fragment } from 'react';
import { Link } from 'react-router-dom';

const LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const linkClass = 'text-accent font-medium hover:underline';

const isSafeExternal = (url: string) => /^(https?:|mailto:)/i.test(url);

export const FaqRichText = ({ text }: { text: string }) => {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(LINK_PATTERN)) {
    const [full, label, url] = match;
    const index = match.index ?? 0;
    if (index > lastIndex) parts.push(text.slice(lastIndex, index));

    if (url.startsWith('/') && !url.startsWith('//')) {
      parts.push(
        <Link key={index} to={url} className={linkClass}>
          {label}
        </Link>,
      );
    } else if (isSafeExternal(url)) {
      parts.push(
        <a key={index} href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {label}
        </a>,
      );
    } else {
      parts.push(full);
    }
    lastIndex = index + full.length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));

  return (
    <span>
      {parts.map((part, i) => (
        <Fragment key={i}>{part}</Fragment>
      ))}
    </span>
  );
};
