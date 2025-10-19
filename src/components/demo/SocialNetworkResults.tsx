import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SocialNetworkAnalysis } from "@/lib/socialNetworkAnalysis";
import { Users, MessageSquare, TrendingUp, Award } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface SocialNetworkResultsProps {
  analysis: SocialNetworkAnalysis;
}

export const SocialNetworkResults = ({ analysis }: SocialNetworkResultsProps) => {
  const getSentimentLabel = (score: number) => {
    if (score > 0.1) return "Positive";
    if (score < -0.1) return "Negative";
    return "Neutral";
  };

  const getSentimentColor = (score: number) => {
    if (score > 0.1) return "text-green-600";
    if (score < -0.1) return "text-red-600";
    return "text-muted-foreground";
  };

  const sentimentData = analysis.posts.map(post => ({
    user: post.user,
    sentiment: (post.sentiment * 100).toFixed(0),
    sentimentValue: post.sentiment
  }));

  return (
    <div className="grid gap-6 animate-fade-in">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{analysis.nodes.length}</p>
              </div>
              <Users className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Posts</p>
                <p className="text-2xl font-bold">{analysis.posts.length}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Connections</p>
                <p className="text-2xl font-bold">{analysis.edges.length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Sentiment</p>
                <p className={`text-2xl font-bold ${getSentimentColor(analysis.avgSentiment)}`}>
                  {getSentimentLabel(analysis.avgSentiment)}
                </p>
              </div>
              <Award className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Central Users */}
        <Card>
          <CardHeader>
            <CardTitle>Central Users (by Degree)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analysis.centralUsers.slice(0, 5).map((user, index) => (
                <div key={user.user} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">#{index + 1}</span>
                    <span className="font-mono">{user.user}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">Degree: {user.degree}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Sentiment by User */}
        <Card>
          <CardHeader>
            <CardTitle>Sentiment Distribution by User</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sentimentData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="user" 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  domain={[-100, 100]}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
                <Bar 
                  dataKey="sentiment" 
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Posts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Processed Posts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.posts.map((post, index) => (
              <div key={index} className="p-3 rounded-lg border bg-card">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="font-mono font-semibold text-primary">{post.user}</span>
                  <span className={`text-sm font-medium ${getSentimentColor(post.sentiment)}`}>
                    {getSentimentLabel(post.sentiment)} ({(post.sentiment * 100).toFixed(0)})
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-1">{post.post}</p>
                {post.mentions.length > 0 && (
                  <div className="flex gap-1 flex-wrap mt-2">
                    {post.mentions.map((mention, i) => (
                      <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        @{mention}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
