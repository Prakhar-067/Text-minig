export interface WordFrequency {
  word: string;
  count: number;
}

export interface CoOccurrence {
  source: string;
  target: string;
  value: number;
}

export interface TextAnalysis {
  wordCount: number;
  topWords: WordFrequency[];
  sentiment: {
    label: "Positive" | "Negative" | "Neutral";
    score: number;
  };
  coOccurrences: CoOccurrence[];
}

const POSITIVE_WORDS = [
  "good", "great", "excellent", "amazing", "wonderful", "fantastic", "love", "best",
  "beautiful", "perfect", "happy", "joy", "success", "brilliant", "awesome", "positive"
];

const NEGATIVE_WORDS = [
  "bad", "terrible", "horrible", "awful", "worst", "hate", "poor", "negative",
  "sad", "disappointed", "fail", "failure", "difficult", "problem", "issues"
];

const STOP_WORDS = new Set([
  "the", "is", "at", "which", "on", "a", "an", "and", "or", "but", "in", "with",
  "to", "for", "of", "as", "by", "that", "this", "it", "from", "be", "are", "was",
  "were", "been", "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "can", "i", "you", "he", "she", "we", "they", "them", "their"
]);

export function analyzeText(text: string): TextAnalysis {
  // Clean and tokenize
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(word => word.length > 2 && !STOP_WORDS.has(word));

  const wordCount = words.length;

  // Calculate word frequencies
  const frequencyMap = new Map<string, number>();
  words.forEach(word => {
    frequencyMap.set(word, (frequencyMap.get(word) || 0) + 1);
  });

  const topWords = Array.from(frequencyMap.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Sentiment analysis
  let positiveCount = 0;
  let negativeCount = 0;
  
  words.forEach(word => {
    if (POSITIVE_WORDS.includes(word)) positiveCount++;
    if (NEGATIVE_WORDS.includes(word)) negativeCount++;
  });

  const totalSentimentWords = positiveCount + negativeCount;
  let sentiment: TextAnalysis["sentiment"];
  
  if (totalSentimentWords === 0) {
    sentiment = { label: "Neutral", score: 0 };
  } else {
    const score = (positiveCount - negativeCount) / totalSentimentWords;
    if (score > 0.1) {
      sentiment = { label: "Positive", score: Math.min(score * 100, 100) };
    } else if (score < -0.1) {
      sentiment = { label: "Negative", score: Math.abs(score * 100) };
    } else {
      sentiment = { label: "Neutral", score: 0 };
    }
  }

  // Calculate co-occurrences (word pairs within a window of 3 words)
  const coOccurrenceMap = new Map<string, number>();
  const windowSize = 3;

  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < Math.min(i + windowSize, words.length); j++) {
      const pair = [words[i], words[j]].sort().join("-");
      coOccurrenceMap.set(pair, (coOccurrenceMap.get(pair) || 0) + 1);
    }
  }

  // Get top co-occurrences involving top words
  const topWordSet = new Set(topWords.slice(0, 8).map(w => w.word));
  const coOccurrences = Array.from(coOccurrenceMap.entries())
    .filter(([pair]) => {
      const [w1, w2] = pair.split("-");
      return topWordSet.has(w1) || topWordSet.has(w2);
    })
    .map(([pair, value]) => {
      const [source, target] = pair.split("-");
      return { source, target, value };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 15);

  return {
    wordCount,
    topWords,
    sentiment,
    coOccurrences,
  };
}
