import type { AudioItem } from '../../../foundation/types/index.ts';

const XENO_CANTO_BASE = 'https://xeno-canto.org/api/3/recordings';

interface XenoCantoRecording {
  id: string;
  gen: string;
  sp: string;
  en: string;
  rec: string;
  cnt: string;
  loc: string;
  lat: string;
  lon: string;
  type: string;
  url: string;
  file: string;
  lic: string;
  q: string;
  length: string;
  date: string;
  rmk: string;
  smp: string;
}

interface XenoCantoResponse {
  numRecordings: string;
  numSpecies: string;
  page: number;
  numPages: number;
  recordings: XenoCantoRecording[];
  error?: { code: string; message: string };
}

function parseLengthToSeconds(length: string): number | undefined {
  // Format: "m:ss" e.g. "4:08"
  const match = length.match(/^(\d+):(\d{2})$/);
  if (!match) return undefined;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

export async function searchXenoCantoRecordings(
  scientificName: string,
  apiKey: string,
): Promise<AudioItem[]> {
  if (!apiKey) return [];

  // Parse scientific name into genus and species for tag-based search
  const parts = scientificName.trim().split(/\s+/);
  let query: string;
  if (parts.length >= 2) {
    query = `gen:${parts[0]} sp:${parts[1]} grp:birds`;
  } else {
    query = `sp:"${scientificName}" grp:birds`;
  }

  try {
    const response = await fetch(
      `${XENO_CANTO_BASE}?query=${encodeURIComponent(query)}&key=${encodeURIComponent(apiKey)}&per_page=1`,
    );

    if (!response.ok) {
      console.warn('[XenoCanto] API request failed:', response.status);
      return [];
    }

    const data = (await response.json()) as XenoCantoResponse;

    if (data.error) {
      console.warn('[XenoCanto] API error:', data.error.message);
      return [];
    }

    return (data.recordings ?? []).map((r) => ({
      url: r.file.startsWith('//') ? `https:${r.file}` : r.file,
      title: `${r.type} - ${r.en || r.gen} ${r.sp}`,
      recorder: r.rec,
      duration: parseLengthToSeconds(r.length),
    }));
  } catch (err) {
    console.warn('[XenoCanto] Failed to fetch recordings:', err);
    return [];
  }
}
