import { ConversationEpisode } from '../types';

/**
 * Extracts a YouTube Video ID from standard watch, short, embed, or youtu.be URLs.
 * Returns null if the URL points to a channel or non-video page.
 */
export function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = url.match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

/**
 * Resolves the best thumbnail image for a LAMPAYA Conversations episode.
 * Priority: explicit custom thumbnailUrl -> YouTube auto HD thumbnail -> verified local fallback image.
 */
export function getConversationThumbnail(episode: ConversationEpisode): string {
  if (episode.thumbnailUrl) return episode.thumbnailUrl;
  const videoId = extractYouTubeVideoId(episode.youtubeUrl);
  if (videoId) {
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }
  return episode.fallbackImage;
}

/**
 * ============================================================================
 * LAMPAYA CONVERSATIONS (YouTube Video Podcasts & Interviews)
 * ----------------------------------------------------------------------------
 * Whenever you publish a new YouTube interview, you may optionally add entries
 * here with: youtubeUrl, thumbnailUrl (optional), guestName, guestDesignation,
 * shortDescription, fallbackImage, and highlights.
 * ============================================================================
 */
export const LAMPAYA_CONVERSATIONS: ConversationEpisode[] = [];
