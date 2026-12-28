import type { BaseLayoutProps } from '@fumadocs/base-ui/layouts/shared';
import { ReckonMark } from '@/components/reckon-mark';
import { ThemeToggle } from '@/components/theme-toggle';
import { site } from './site';

export function baseOptions(): BaseLayoutProps {
  return {
    slots: { themeSwitch: ThemeToggle },
    nav: {
      title: (
        <span className="flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.01em]">
          <ReckonMark />
          {site.name}
        </span>
      ),
    },
    githubUrl: `https://github.com/${site.repo}`,
  };
}
