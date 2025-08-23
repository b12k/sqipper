import type { Handler } from 'elysia';

import { fetchImageOrFallback, restoreUrlWithQuery } from '../actions';

type MainHandlerFactory = (useCache?: boolean) => Handler;
export const createMainHandler: MainHandlerFactory =
  (useCache = true) =>
  async ({ params, query, set }) => {
    const imageUrl = restoreUrlWithQuery(params['*'], query);
    let imageArrayBuffer: ArrayBuffer | undefined = useCache
      ? await getImageFromCache(imageUrl)
      : undefined;

    if (!imageArrayBuffer) {
      const fetchResult = await fetchImageOrFallback(imageUrl);
      imageArrayBuffer = fetchResult.imageArrayBuffer;
      if (!fetchResult.isFallback) cacheImage(imageUrl, imageArrayBuffer);
    }

    set.headers['Content-Type'] = 'image/svg+xml';
    set.headers['Content-Length'] = String(imageArrayBuffer.byteLength);
    console.log('Content-Length', imageArrayBuffer.byteLength);

    return imageArrayBuffer;
  };
