export interface SocialPost {
  user: string;
  post: string;
}

export interface ProcessedPost extends SocialPost {
  cleanText: string;
  sentiment: number;
  mentions: string[];
}

export interface NetworkEdge {
  source: string;
  target: string;
}

export interface NetworkNode {
  id: string;
  sentiment: number;
  degree: number;
}

export interface SocialNetworkAnalysis {
  posts: ProcessedPost[];
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  centralUsers: { user: string; degree: number }[];
  avgSentiment: number;
}

function cleanText(text: string): string {
  let cleaned = text.replace(/@\w+/g, ''); // remove mentions
  cleaned = cleaned.replace(/#\w+/g, ''); // remove hashtags
  cleaned = cleaned.replace(/[^a-zA-Z ]/g, ''); // remove special chars
  return cleaned.toLowerCase().trim();
}

function extractMentions(text: string): string[] {
  const mentions = text.match(/@(\w+)/g);
  return mentions ? mentions.map(m => m.substring(1).toLowerCase()) : [];
}

function calculateSentiment(text: string): number {
  // Simple sentiment calculation based on positive/negative words
  const positiveWords = [
    'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'love', 'best',
    'beautiful', 'perfect', 'happy', 'joy', 'agree', 'key', 'growing', 'future', 'real'
  ];
  
  const negativeWords = [
    'bad', 'terrible', 'horrible', 'awful', 'worst', 'hate', 'poor', 'negative',
    'sad', 'disappointed', 'fail', 'failure', 'difficult', 'problem', 'issues'
  ];
  
  const words = text.toLowerCase().split(/\s+/);
  let score = 0;
  
  words.forEach(word => {
    if (positiveWords.includes(word)) score += 1;
    if (negativeWords.includes(word)) score -= 1;
  });
  
  // Normalize to -1 to 1 range
  const maxScore = words.length;
  return maxScore > 0 ? Math.max(-1, Math.min(1, score / Math.max(1, maxScore / 3))) : 0;
}

export function parseSocialData(input: string): SocialPost[] {
  const posts: SocialPost[] = [];
  
  // Try to parse as CSV-like format
  const lines = input.trim().split('\n').filter(line => line.trim());
  
  // Check if first line looks like headers
  const firstLine = lines[0].toLowerCase();
  const hasHeaders = firstLine.includes('user') && firstLine.includes('post');
  const startIndex = hasHeaders ? 1 : 0;
  
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Try CSV format with quotes
    const csvMatch = line.match(/^"?([^",]+)"?,\s*"([^"]+)"/);
    if (csvMatch) {
      posts.push({
        user: csvMatch[1].trim().toLowerCase(),
        post: csvMatch[2].trim()
      });
      continue;
    }
    
    // Try simple comma-separated
    const commaIndex = line.indexOf(',');
    if (commaIndex > 0) {
      const user = line.substring(0, commaIndex).trim().replace(/"/g, '').toLowerCase();
      const post = line.substring(commaIndex + 1).trim().replace(/^"|"$/g, '');
      posts.push({ user, post });
      continue;
    }
    
    // Try colon-separated
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const user = line.substring(0, colonIndex).trim().toLowerCase();
      const post = line.substring(colonIndex + 1).trim();
      posts.push({ user, post });
    }
  }
  
  return posts;
}

export function analyzeSocialNetwork(input: string): SocialNetworkAnalysis {
  const posts = parseSocialData(input);
  
  if (posts.length === 0) {
    throw new Error('No valid data found. Please use format: user, post (one per line)');
  }
  
  // Process posts
  const processedPosts: ProcessedPost[] = posts.map(post => {
    const cleanedText = cleanText(post.post);
    return {
      ...post,
      cleanText: cleanedText,
      sentiment: calculateSentiment(cleanedText),
      mentions: extractMentions(post.post)
    };
  });
  
  // Build network edges
  const edges: NetworkEdge[] = [];
  processedPosts.forEach(post => {
    post.mentions.forEach(mention => {
      edges.push({
        source: post.user,
        target: mention
      });
    });
  });
  
  // Calculate node metrics
  const nodeMap = new Map<string, { sentiment: number; degree: number }>();
  
  // Initialize all users
  processedPosts.forEach(post => {
    if (!nodeMap.has(post.user)) {
      nodeMap.set(post.user, { sentiment: post.sentiment, degree: 0 });
    }
  });
  
  // Add mentioned users
  edges.forEach(edge => {
    if (!nodeMap.has(edge.target)) {
      nodeMap.set(edge.target, { sentiment: 0, degree: 0 });
    }
  });
  
  // Calculate degrees
  edges.forEach(edge => {
    const source = nodeMap.get(edge.source)!;
    const target = nodeMap.get(edge.target)!;
    source.degree += 1;
    target.degree += 1;
  });
  
  const nodes: NetworkNode[] = Array.from(nodeMap.entries()).map(([id, data]) => ({
    id,
    sentiment: data.sentiment,
    degree: data.degree
  }));
  
  // Find central users
  const centralUsers = nodes
    .map(node => ({ user: node.id, degree: node.degree }))
    .sort((a, b) => b.degree - a.degree);
  
  // Calculate average sentiment
  const sentiments = processedPosts.map(p => p.sentiment);
  const avgSentiment = sentiments.length > 0 
    ? sentiments.reduce((a, b) => a + b, 0) / sentiments.length 
    : 0;
  
  return {
    posts: processedPosts,
    nodes,
    edges,
    centralUsers,
    avgSentiment
  };
}
