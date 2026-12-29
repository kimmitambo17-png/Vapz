import React from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import QRCodeLib from 'qrcode';

type Props = { value: string; size?: number };

export function QRCode({ value, size = 180 }: Props) {
  const [xml, setXml] = React.useState<string>('');
  React.useEffect(() => {
    let active = true;
    QRCodeLib.toString(value, { type: 'svg', margin: 1, width: size })
      .then((svg) => { if (active) setXml(svg); })
      .catch(() => { if (active) setXml(''); });
    return () => { active = false; };
  }, [value, size]);
  if (!xml) return <View style={{ width: size, height: size }} />;
  return <SvgXml xml={xml} width={size} height={size} />;
}