export interface InputParams {
  topic: string;
  affiliateLink: string;
  adsterraLink: string;
  niche: string;
  targetAudience: string;
  extraPrompt: string;
  tone: string;
}

export interface AffiliatePlacementSummary {
  paragraphNumber: number;
  anchorText: string;
  contextSentence: string;
}

export interface ImagePrompt {
  style: string;
  subject: string;
  mood: string;
  colors: string[];
  composition: string;
  lighting: string;
  resolutionHint: string;
  negative: string;
}

export interface SeoChecklist {
  keywordInTitle: boolean;
  keywordInFirst100Words: boolean;
  metaDescriptionWithin160Chars: boolean;
  affiliateLinkPlacedNaturally: boolean;
  adsterraLinkPlacedMidPost: boolean;
  noAiSoundingPhrases: boolean;
  readingLevelConversational: boolean;
  imagePromptReady: boolean;
}

export interface GeneratedPackage {
  titles: string[];
  strongestTitleIndex: number;
  metaDescription: string;
  blogPostBody: string;
  affiliatePlacementSummary: AffiliatePlacementSummary;
  imagePrompt: ImagePrompt;
  seoChecklist: SeoChecklist;
  thumbnailBase64?: string;
}

export interface SavedPackage {
  id: string;
  date: string;
  inputs: InputParams;
  outputs: GeneratedPackage;
}
