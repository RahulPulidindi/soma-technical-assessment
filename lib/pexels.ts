const PEXELS_API = "https://api.pexels.com/v1/search";

export async function searchImage(query: string): Promise<string | null> {
  try {
    const key = process.env.PEXELS_API_KEY;
    if (!key) return null;

    const url = `${PEXELS_API}?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`;
    const res = await fetch(url, {
      headers: { Authorization: key },
      next: { revalidate: 86400 },
    });

    if (!res.ok) return null;

    const data = await res.json();
    const photo = data?.photos?.[0];
    return photo?.src?.large ?? photo?.src?.medium ?? null;
  } catch {
    return null;
  }
}
