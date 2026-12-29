import React, { type ReactNode } from "react";

interface ContentSectionProps {
  children: ReactNode;
}

export const ContentSection: React.FC<ContentSectionProps> = ({
  children,
}) => {
  return (
    <section
      data-ui="content-section"
      style={{
        display: "block",
        padding: "2rem",
        backgroundColor: "#0b0b0d",
        border: "1px solid rgba(255,255,255,0.05)",
        borderRadius: "12px",
        marginBottom: "2rem",
      }}
    >
      {children}
    </section>
  );
};
