'use client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from '@fumadocs/base-ui/components/dialog/search';
import type { SharedProps } from '@fumadocs/base-ui/contexts/search';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { useI18n } from '@fumadocs/base-ui/contexts/i18n';

export default function DefaultSearchDialog(props: SharedProps) {
  const { locale } = useI18n(); // (optional) for i18n
  const search = useStaticSearch({
    // Fumadocs defaults to /api/search, which misses Next's basePath.
    from: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/api/search`,
    locale,
  });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent data-lenis-prevent="">
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}
