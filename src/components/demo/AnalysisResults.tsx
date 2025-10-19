import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TextAnalysis } from "@/lib/textAnalysis";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { FileText, TrendingUp, Heart } from "lucide-react";

interface AnalysisResultsProps {
  analysis: TextAnalysis;
}

const CHART_COLORS = [
  "hsl(215, 85%, 55%)",
  "hsl(180, 75%, 50%)",
  "hsl(270, 70%, 60%)",
  "hsl(150, 65%, 55%)",
  "hsl(30, 80%, 60%)",
  "hsl(340, 75%, 60%)",
  "hsl(200, 80%, 55%)",
  "hsl(280, 65%, 60%)",
  "hsl(100, 70%, 50%)",
  "hsl(50, 85%, 55%)",
];

export const AnalysisResults = ({ analysis }: AnalysisResultsProps) => {
  const getSentimentColor = () => {
    switch (analysis.sentiment.label) {
      case "Positive":
        return "text-green-600";
      case "Negative":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const getSentimentBgColor = () => {
    switch (analysis.sentiment.label) {
      case "Positive":
        return "bg-green-50 border-green-200";
      case "Negative":
        return "bg-red-50 border-red-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 animate-scale-in">
      {/* Stats Cards */}
      <div className="space-y-4">
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Text Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-lg bg-muted">
                <span className="text-sm font-medium">Total Words</span>
                <span className="text-2xl font-bold text-primary">{analysis.wordCount}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-lg bg-muted">
                <span className="text-sm font-medium">Unique Words</span>
                <span className="text-2xl font-bold text-accent">{analysis.topWords.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`shadow-card border-2 ${getSentimentBgColor()}`}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Heart className="h-5 w-5 text-current" />
              Sentiment Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-2">
              <div className={`text-4xl font-bold ${getSentimentColor()}`}>
                {analysis.sentiment.label}
              </div>
              {analysis.sentiment.score > 0 && (
                <div className="text-sm text-muted-foreground">
                  Confidence: {analysis.sentiment.score.toFixed(1)}%
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Word Frequency Chart */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Most Frequent Words
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analysis.topWords} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="word" 
                tick={{ fontSize: 12, fill: "hsl(var(--foreground))" }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--foreground))" }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--card))", 
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)"
                }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {analysis.topWords.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
