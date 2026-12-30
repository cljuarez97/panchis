import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import type { ImageStyle, StyleProp } from 'react-native';

import { photoUri } from '@/state/photos';

/** Never crops: a face cut in half is hard to recognise. */
export function Photo({ id, alt, style }: { id: string; alt: string; style: StyleProp<ImageStyle> }) {
  const [found, setFound] = useState<{ id: string; uri: string } | null>(null);
  useEffect(() => {
    let current = true;
    photoUri(id).then(uri => { if (current && uri) setFound({ id, uri }); }).catch(() => {});
    return () => { current = false; };
  }, [id]);
  return found?.id === id ? <Image source={{ uri: found.uri }} accessible accessibilityLabel={alt} style={style} contentFit="contain" /> : null;
}
