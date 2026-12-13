import { useEffect, useState } from 'react';
import api from '../services/api.js';

export default function useList(url, version = 0) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let current = true;
    setItems([]);
    if (url) api.get(url).then(({ data }) => current && setItems(data)).catch(() => {});
    return () => { current = false; };
  }, [url, version]);
  return items;
}
