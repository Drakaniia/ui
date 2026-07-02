import type { Source } from "fumadocs-core/source";
import { loader } from "fumadocs-core/source";

type FumadocsCollection<TSource extends Source = Source> = {
  readonly toFumadocsSource: () => TSource;
};

export function createContentSource<TSource extends Source>(
  baseUrl: string,
  collection: FumadocsCollection<TSource>,
) {
  return loader({
    baseUrl,
    source: collection.toFumadocsSource(),
  });
}
