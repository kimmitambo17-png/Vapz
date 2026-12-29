import { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function Host() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/create');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
