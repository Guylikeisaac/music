// Mood definitions shared by the whole app.
// bg = the flat page colour for the mood, ink = text on it, cam = bracket colour over the camera feed.
export const MOODS = {
  happy: { label: "Happy", bg: "#FFC83D", ink: "#161412", cam: "#FFC83D", jp: "ワクワク", line: "Something to move to." },
  neutral: { label: "Calm", bg: "#CEC4F2", ink: "#161412", cam: "#D9D0FF", jp: "スッ", line: "Nothing too loud." },
  sad: { label: "Low", bg: "#2140C9", ink: "#F3EFE6", cam: "#9DB0FF", jp: "シュン", line: "Slower, softer songs." },
  angry: { label: "Fired up", bg: "#E23A22", ink: "#FFF2EA", cam: "#FF7A62", jp: "ゴゴゴ", line: "Loud enough to match." },
};

export function applyMood(mood) {
  const m = MOODS[mood];
  if (!m) return;
  const s = document.documentElement.style;
  s.setProperty("--bg", m.bg);
  s.setProperty("--ink", m.ink);
}

export const MOOD_KEYS = Object.keys(MOODS);

// face-api's 7 expressions -> our 4 moods. null = keep the current song.
export const MOOD_FOR_EXPRESSION = {
  happy: "happy",
  neutral: "neutral",
  sad: "sad",
  fearful: "sad",
  angry: "angry",
  disgusted: "angry",
  surprised: null,
};

// Apple (iTunes Search API) search terms for each style and mood.
// Artist searches give far more relevant results than keyword searches.
export const STYLES = {
  bollywood: {
    label: "Bollywood",
    country: "IN",
    artist: true,
    terms: {
      happy: ["Badshah", "Vishal-Shekhar", "Pritam", "Neha Kakkar"],
      neutral: ["Prateek Kuhad", "Lata Mangeshkar", "Mohit Chauhan", "Shreya Ghoshal"],
      sad: ["Arijit Singh", "Atif Aslam", "Jubin Nautiyal"],
      angry: ["Divine", "Raftaar", "KR$NA", "Amit Trivedi"],
    },
  },
  punjabi: {
    label: "Punjabi",
    country: "IN",
    artist: true,
    terms: {
      happy: ["Diljit Dosanjh", "Guru Randhawa", "Yo Yo Honey Singh"],
      neutral: ["AP Dhillon", "Karan Aujla", "Shubh"],
      sad: ["B Praak", "Jaani", "Satinder Sartaaj"],
      angry: ["Sidhu Moose Wala", "Bohemia"],
    },
  },
  english: {
    label: "English Pop",
    country: "US",
    artist: true,
    terms: {
      happy: ["Bruno Mars", "Dua Lipa", "Pharrell Williams", "Harry Styles"],
      neutral: ["Coldplay", "Ed Sheeran", "Norah Jones", "John Mayer"],
      sad: ["Adele", "Lewis Capaldi", "Billie Eilish", "Sam Smith"],
      angry: ["Linkin Park", "Eminem", "Imagine Dragons", "Rage Against the Machine"],
    },
  },
  chill: {
    label: "Lo-fi & Instrumental",
    country: "US",
    artist: false,
    terms: {
      happy: ["upbeat lofi", "chillhop"],
      neutral: ["lofi hip hop", "ambient piano"],
      sad: ["sad piano", "rainy lofi"],
      angry: ["epic orchestral", "trailer music"],
    },
  },
};

export async function searchSongs(styleKey, mood) {
  const style = STYLES[styleKey];
  const terms = [...style.terms[mood]].sort(() => Math.random() - 0.5).slice(0, 2);
  const lists = await Promise.all(
    terms.map(async (term) => {
      const params = new URLSearchParams({
        term,
        media: "music",
        entity: "song",
        limit: "15",
        country: style.country,
      });
      if (style.artist) params.set("attribute", "artistTerm");
      const res = await fetch(`https://itunes.apple.com/search?${params}`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.results || [];
    })
  );
  const seen = new Set();
  return lists
    .flat()
    .filter((t) => t.previewUrl && !seen.has(t.trackId) && seen.add(t.trackId))
    .map((t) => ({
      id: t.trackId,
      title: t.trackName,
      artist: t.artistName,
      album: t.collectionName,
      art: (t.artworkUrl100 || "").replace("100x100bb", "600x600bb"),
      preview: t.previewUrl,
      link: t.trackViewUrl,
    }))
    .sort(() => Math.random() - 0.5);
}
