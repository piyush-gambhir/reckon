import { FloatingHeader } from '@/components/floating-header';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <div className="marketing-shell flex min-h-screen flex-col">
      <FloatingHeader />
      {children}
    </div>
  );
}
