import { config } from '../config';

export async function fetchImageOrFallback(url: string): Promise<{
  imageArrayBuffer: ArrayBuffer;
  isFallback: boolean;
}> {
  const abortController = new AbortController();
  const abortAndThrow = (message: string) => {
    abortController.abort();
    throw new Error(message);
  };
  const { signal } = abortController;

  let timeoutId;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      abortController.abort();
      reject();
    }, config.FETCH_TIMEOUT_MS);
  });

  try {
    const responce = await Promise.race([fetch(url, { signal }), timeout]);
    clearTimeout(timeoutId);

    if (!responce.ok) abortAndThrow('Image fetching failed');

    const contentType = (
      responce.headers.get('Content-Type') || ''
    ).toLowerCase();
    const isMimeTypeAllowed = config.ALLOWED_MIME_TYPES.some((mimeType) =>
      mimeType.toLowerCase().startsWith(contentType),
    );

    if (!isMimeTypeAllowed) abortAndThrow('Mime type not supported');

    const contentLength = Number.parseInt(
      responce.headers.get('Content-Length') || '',
      10,
    );
    const isContentLengthOk =
      Number.isNaN(contentLength) ||
      contentLength > config.FETCH_MAX_CONTENT_LENGTH;

    if (!isContentLengthOk)
      abortAndThrow('Content-Length exceeds FETCH_MAX_CONTENT_LENGTH');

    const imageArrayBuffer = await responce.arrayBuffer();
    const isArrayBufferLengthOk =
      imageArrayBuffer.byteLength > config.FETCH_MAX_CONTENT_LENGTH;

    if (!isArrayBufferLengthOk)
      abortAndThrow('Array buffer length exceeds FETCH_MAX_CONTENT_LENGTH');

    return {
      imageArrayBuffer,
      isFallback: false,
    };
  } catch {
    return {
      imageArrayBuffer: new ArrayBuffer(),
      isFallback: true,
    };
  }
}
