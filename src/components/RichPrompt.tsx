import React from 'react';

interface RichPromptProps {
  text: string;
  className?: string;
}

/** Renders lightweight **bold** and *italic* emphasis inside Kickoff prompts & notes */
export const RichPrompt: React.FC<RichPromptProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');

  const renderInline = (line: string) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return tokens.map((token, i) => {
      if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
        return (
          <strong key={i} className="font-semibold text-[#141A10]">
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
        return (
          <em key={i} className="italic text-[#3D4B34]">
            {token.slice(1, -1)}
          </em>
        );
      }
      return <React.Fragment key={i}>{token}</React.Fragment>;
    });
  };

  return (
    <span className={className}>
      {lines.map((line, idx) => (
        <React.Fragment key={idx}>
          {renderInline(line)}
          {idx < lines.length - 1 && <br />}
        </React.Fragment>
      ))}
    </span>
  );
};
