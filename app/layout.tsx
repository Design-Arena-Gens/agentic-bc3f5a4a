export const metadata = {
  title: "Auto YouTube Publisher",
  description: "Agentic system that researches trends and posts videos daily"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'Inter, ui-sans-serif, system-ui', background: '#0B1020', color: '#E6E8F0' }}>
        <div style={{ maxWidth: 920, margin: '40px auto', padding: 24 }}>
          {children}
        </div>
      </body>
    </html>
  );
}
