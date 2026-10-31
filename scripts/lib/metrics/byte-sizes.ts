import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'node:zlib';
import { transform } from 'lightningcss';

export interface ByteMetrics {
  readonly rawBytes: number;
  readonly minifiedBytes: number;
  readonly gzipBytes: number;
  readonly brotliBytes: number;
}

export function measureByteSizes(
  rawCss: string,
  filename = 'style.css',
): {
  readonly sizes: ByteMetrics;
  readonly minifiedCss: string;
} {
  if (!rawCss.trim()) {
    return {
      sizes: {
        rawBytes: 0,
        minifiedBytes: 0,
        gzipBytes: 0,
        brotliBytes: 0,
      },
      minifiedCss: '',
    };
  }

  const rawBuffer = Buffer.from(rawCss, 'utf8');
  const minifiedResult = transform({
    filename,
    code: rawBuffer,
    minify: true,
  });
  const minBuffer = Buffer.from(minifiedResult.code);
  const gzipBuffer = gzipSync(minBuffer, { level: 9 });
  const brotliBuffer = brotliCompressSync(minBuffer, {
    params: {
      [zlibConstants.BROTLI_PARAM_QUALITY]: 11,
    },
  });

  return {
    sizes: {
      rawBytes: rawBuffer.byteLength,
      minifiedBytes: minBuffer.byteLength,
      gzipBytes: gzipBuffer.byteLength,
      brotliBytes: brotliBuffer.byteLength,
    },
    minifiedCss: minBuffer.toString('utf8'),
  };
}
